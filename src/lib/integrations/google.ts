import "server-only";

import prisma from "../prisma";
import { GOOGLE_TASKS_SCOPE } from "./providers";

/** The user must go through the Connect flow again (no grant, revoked, or no refresh token). */
export class ReconnectError extends Error {}

function hasTasksScope(scope: string | null | undefined): boolean {
    return !!scope && scope.split(/\s+/).includes(GOOGLE_TASKS_SCOPE);
}

/**
 * Called from the NextAuth signIn event. NextAuth v4 never refreshes the stored Account tokens on
 * later sign-ins, so we do it here, but never replace a Tasks-capable grant with a narrower one.
 */
export async function storeGoogleTokens(
    email: string | null | undefined,
    account: {
        provider: string;
        providerAccountId: string;
        access_token?: string;
        refresh_token?: string;
        expires_at?: number;
        scope?: string;
        id_token?: string;
        token_type?: string;
    }
) {
    if (account.provider !== "google") return;
    const existing = await prisma.account.findUnique({
        where: { provider_providerAccountId: { provider: "google", providerAccountId: account.providerAccountId } },
        select: { scope: true },
    });
    if (!existing) return; // first sign-in: the adapter just stored these tokens

    const downgrade = hasTasksScope(existing.scope) && !hasTasksScope(account.scope);
    if (!downgrade) {
        await prisma.account.update({
            where: { provider_providerAccountId: { provider: "google", providerAccountId: account.providerAccountId } },
            data: {
                access_token: account.access_token,
                expires_at: account.expires_at,
                scope: account.scope,
                id_token: account.id_token,
                token_type: account.token_type,
                ...(account.refresh_token ? { refresh_token: account.refresh_token } : {}),
            },
        });
    }

    if (email && hasTasksScope(account.scope)) {
        await prisma.integration.upsert({
            where: { userId_provider: { userId: email, provider: "google_tasks" } },
            create: { userId: email, provider: "google_tasks" },
            update: { status: "ACTIVE", lastError: null },
        });
    }
}

/** A valid access token with Tasks scope for this user, refreshing it if needed. */
export async function getGoogleAccessToken(email: string): Promise<string> {
    const acct = await prisma.account.findFirst({
        where: { provider: "google", user: { email } },
        select: { id: true, access_token: true, refresh_token: true, expires_at: true, scope: true },
    });
    if (!acct || !hasTasksScope(acct.scope)) throw new ReconnectError("Google Tasks access hasn't been granted.");

    if (acct.access_token && acct.expires_at && acct.expires_at * 1000 > Date.now() + 60_000) return acct.access_token;
    if (!acct.refresh_token) throw new ReconnectError("Google didn't provide a refresh token. Reconnect Google Tasks.");

    const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID ?? "",
            client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
            grant_type: "refresh_token",
            refresh_token: acct.refresh_token,
        }),
        cache: "no-store",
    });
    const body = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string };
    if (!res.ok || !body.access_token) {
        if (body.error === "invalid_grant") throw new ReconnectError("Google access was revoked or expired. Reconnect Google Tasks.");
        throw new Error(`Couldn't refresh the Google token (${body.error ?? res.status})`);
    }
    await prisma.account.update({
        where: { id: acct.id },
        data: { access_token: body.access_token, expires_at: Math.floor(Date.now() / 1000) + (body.expires_in ?? 3600) },
    });
    return body.access_token;
}

/** GET a Google API URL, turning common failures into readable messages. */
export async function googleGet<T>(token: string, url: string): Promise<T> {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (res.ok) return (await res.json()) as T;

    const text = await res.text();
    if (res.status === 401) throw new ReconnectError("Google rejected the stored access. Reconnect Google Tasks.");
    if (res.status === 403 && /SERVICE_DISABLED|accessNotConfigured|has not been used/i.test(text)) {
        const link = text.match(/https:\/\/console\.(?:developers|cloud)\.google\.com\/apis\/[^\s"\\]+/)?.[0];
        throw new Error(
            "The Google Tasks API isn't enabled for this app's Google Cloud project." +
                (link ? ` Enable it here, wait a minute, then sync again: ${link}` : " Enable it under APIs & Services, then sync again.")
        );
    }
    if (res.status === 403 && /insufficient/i.test(text)) throw new ReconnectError("Missing Google Tasks permission. Reconnect Google Tasks.");
    throw new Error(`Google Tasks request failed (${res.status})`);
}
