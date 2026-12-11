import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { createDemoUser, deleteDemoUser, isDemoEmail } from "./demo";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Adapter } from "next-auth/adapters";
import prisma from "./prisma";
import { sendWelcomeEmail } from "./email";
import { cookies } from "next/headers";
import { storeGoogleTokens } from "./integrations/google";
import { CONNECT_COOKIE } from "./integrations/providers";

function takeConnectIntent(): boolean {
    try {
        const jar = cookies();
        const intent = jar.get(CONNECT_COOKIE)?.value === "google_tasks";
        if (intent) jar.delete(CONNECT_COOKIE);
        return intent;
    } catch {
        return false;
    }
}

export const authOptions = {
    adapter: PrismaAdapter(prisma) as Adapter,
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            authorization: { params: { scope: "openid email profile" } },
        }),
        CredentialsProvider({
            id: "demo",
            name: "Demo",
            credentials: { tz: { label: "Timezone", type: "text" } },
            async authorize(credentials) {
                try {
                    return await createDemoUser(credentials?.tz);
                } catch (e) {
                    console.error("Couldn't start a demo session", e);
                    return null;
                }
            },
        }),
    ],
    secret: process.env.NEXTAUTH_SECRET,
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60,
    },
    pages: {
        signIn: "/auth/sign-in",
    },
    events: {
        async createUser({ user }) {
            if (user.email) await sendWelcomeEmail(user.email, user.name ?? null);
        },
        async signOut({ token }) {
            const email = token?.email;
            if (isDemoEmail(email)) await deleteDemoUser(email!).catch((e) => console.error("Couldn't remove demo user", e));
        },
        async signIn({ user, account }) {
            if (!account || account.provider !== "google") return;
            try {
                await storeGoogleTokens(user.email, account, takeConnectIntent());
            } catch (e) {
                console.error("Couldn't store Google tokens", e);
            }
        },
    },
} satisfies NextAuthOptions;
