import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getUserEmail } from "@/src/lib/session";
import { OAUTH_PROVIDERS } from "@/src/lib/integrations/registry";
import { baseUrl, redirectUri } from "@/src/lib/integrations/oauth";
import type { ProviderKey } from "@/src/lib/integrations/providers";
import { isDemoEmail } from "@/src/lib/demo";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { provider: string } }) {
    const email = await getUserEmail();
    if (!email) return NextResponse.redirect(`${baseUrl()}/auth/sign-in?callbackUrl=%2Fintegrations`);
    if (isDemoEmail(email)) return NextResponse.redirect(`${baseUrl()}/integrations?error=demo`);

    const provider = OAUTH_PROVIDERS[params.provider as ProviderKey];
    if (!provider) return NextResponse.json({ error: "Unknown provider" }, { status: 404 });
    if (!provider.configured()) {
        return NextResponse.redirect(`${baseUrl()}/integrations?error=${encodeURIComponent("not_configured")}&provider=${provider.key}`);
    }

    const state = randomBytes(24).toString("base64url");
    const res = NextResponse.redirect(provider.authorizeUrl(state, redirectUri(provider.key)));
    res.cookies.set(`tt_oauth_${provider.key}`, state, {
        httpOnly: true,
        sameSite: "lax",
        secure: baseUrl().startsWith("https://"),
        path: `/api/integrations/${provider.key}`,
        maxAge: 600,
    });
    return res;
}
