import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { getUserEmail } from "@/src/lib/session";
import { OAUTH_PROVIDERS } from "@/src/lib/integrations/registry";
import { baseUrl, redirectUri, saveConnection } from "@/src/lib/integrations/oauth";
import type { ProviderKey } from "@/src/lib/integrations/providers";

export const dynamic = "force-dynamic";

function same(a: string, b: string) {
    const x = Buffer.from(a);
    const y = Buffer.from(b);
    return x.length === y.length && timingSafeEqual(x, y);
}

export async function GET(req: NextRequest, { params }: { params: { provider: string } }) {
    const provider = OAUTH_PROVIDERS[params.provider as ProviderKey];
    if (!provider) return NextResponse.json({ error: "Unknown provider" }, { status: 404 });

    const back = (query: string) => {
        const res = NextResponse.redirect(`${baseUrl()}/integrations?${query}`);
        res.cookies.set(`tt_oauth_${provider.key}`, "", { path: `/api/integrations/${provider.key}`, maxAge: 0 });
        return res;
    };

    const email = await getUserEmail();
    if (!email) return NextResponse.redirect(`${baseUrl()}/auth/sign-in?callbackUrl=%2Fintegrations`);

    const url = req.nextUrl;
    const expected = req.cookies.get(`tt_oauth_${provider.key}`)?.value;
    const state = url.searchParams.get("state");
    if (!expected || !state || !same(expected, state)) return back(`error=state&provider=${provider.key}`);

    const denied = url.searchParams.get("error");
    const code = url.searchParams.get("code");
    if (denied || !code) return back(`error=${denied === "access_denied" ? "denied" : "failed"}&provider=${provider.key}`);

    try {
        const tokens = await provider.exchangeCode(code, redirectUri(provider.key));
        await saveConnection(email, provider.key, tokens);
    } catch (e) {
        console.error(`OAuth callback for ${provider.key} failed`, e);
        return back(`error=failed&provider=${provider.key}`);
    }
    return back(`connected=${provider.key}`);
}
