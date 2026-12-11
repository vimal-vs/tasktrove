import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Adapter } from "next-auth/adapters";
import prisma from "./prisma";
import { sendWelcomeEmail } from "./email";
import { storeGoogleTokens } from "./integrations/google";

export const authOptions = {
    adapter: PrismaAdapter(prisma) as Adapter,
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            // Plain sign-in asks only for identity. include_granted_scopes keeps any extra access the
            // user already granted (e.g. Google Tasks) on the new token. The Connect flow on
            // /integrations asks for more with signIn()'s authorization params.
            authorization: { params: { scope: "openid email profile", include_granted_scopes: "true" } },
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
        // Fires once, when the adapter creates the user on first sign-in.
        async createUser({ user }) {
            if (user.email) await sendWelcomeEmail(user.email, user.name ?? null);
        },
        async signIn({ user, account }) {
            if (!account) return;
            try {
                await storeGoogleTokens(user.email, account);
            } catch (e) {
                console.error("Couldn't store Google tokens", e);
            }
        },
    },
} satisfies NextAuthOptions;
