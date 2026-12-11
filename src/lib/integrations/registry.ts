import "server-only";

import type { ProviderKey } from "./providers";
import type { OAuthProvider } from "./oauth";
import { microsoftOAuth } from "./microsoft-todo";
import { notionOAuth } from "./notion";

export const OAUTH_PROVIDERS: Partial<Record<ProviderKey, OAuthProvider>> = {
    microsoft_todo: microsoftOAuth,
    notion: notionOAuth,
};

export function isConfigured(key: ProviderKey): boolean {
    if (key === "google_tasks") return !!process.env.GOOGLE_CLIENT_ID;
    return OAUTH_PROVIDERS[key]?.configured() ?? false;
}
