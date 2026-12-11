import "server-only";

import prisma from "../prisma";
import { seal, unseal } from "./crypto";
import { ReconnectError } from "./google";
import type { ProviderKey } from "./providers";

export interface TokenSet {
    accessToken: string;
    refreshToken?: string | null;
    expiresIn?: number | null;
    scope?: string | null;
}

export interface OAuthProvider {
    key: ProviderKey;
    configured: () => boolean;
    authorizeUrl: (state: string, redirectUri: string) => string;
    exchangeCode: (code: string, redirectUri: string) => Promise<TokenSet & { accountLabel?: string | null }>;
    refresh?: (refreshToken: string, scope: string | null) => Promise<TokenSet>;
}

export function baseUrl(): string {
    return (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function redirectUri(provider: ProviderKey): string {
    return `${baseUrl()}/api/integrations/${provider}/callback`;
}

export async function saveConnection(email: string, provider: ProviderKey, tokens: TokenSet & { accountLabel?: string | null }) {
    const data = {
        status: "ACTIVE" as const,
        lastError: null,
        accountLabel: tokens.accountLabel ?? null,
        accessToken: seal(tokens.accessToken),
        refreshToken: seal(tokens.refreshToken),
        tokenExpiresAt: tokens.expiresIn ? new Date(Date.now() + tokens.expiresIn * 1000) : null,
        scope: tokens.scope ?? null,
    };
    await prisma.integration.upsert({
        where: { userId_provider: { userId: email, provider } },
        create: { userId: email, provider, ...data },
        update: data,
    });
}

export async function getAccessToken(email: string, provider: OAuthProvider): Promise<string> {
    const row = await prisma.integration.findUnique({
        where: { userId_provider: { userId: email, provider: provider.key } },
        select: { id: true, accessToken: true, refreshToken: true, tokenExpiresAt: true, scope: true },
    });
    const access = unseal(row?.accessToken);
    if (!row || !access) throw new ReconnectError("Connect again to continue syncing.");

    const fresh = !row.tokenExpiresAt || row.tokenExpiresAt.getTime() > Date.now() + 60_000;
    if (fresh || !provider.refresh) return access;

    const refresh = unseal(row.refreshToken);
    if (!refresh) throw new ReconnectError("Access expired. Connect again to continue syncing.");
    const next = await provider.refresh(refresh, row.scope);
    await prisma.integration.update({
        where: { id: row.id },
        data: {
            accessToken: seal(next.accessToken),
            refreshToken: next.refreshToken ? seal(next.refreshToken) : row.refreshToken,
            tokenExpiresAt: next.expiresIn ? new Date(Date.now() + next.expiresIn * 1000) : null,
            ...(next.scope ? { scope: next.scope } : {}),
        },
    });
    return next.accessToken;
}

export async function tokenRequest(url: string, init: RequestInit): Promise<Record<string, any>> {
    const res = await fetch(url, { ...init, method: "POST", cache: "no-store" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
        if (body?.error === "invalid_grant" || res.status === 401) throw new ReconnectError("Access was revoked or expired. Connect again.");
        throw new Error(`Token request failed (${res.status}): ${body?.error_description || body?.error || "unknown error"}`.slice(0, 280));
    }
    return body;
}
