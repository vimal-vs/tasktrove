import "server-only";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "./auth";
import prisma from "./prisma";

export interface CurrentUser {
    email: string;
    name: string | null;
    image: string | null;
    timezone: string;
    emailReminders: boolean;
}

/** Signed-in user's email, or null. Tasks and collections are keyed by email. */
export async function getUserEmail(): Promise<string | null> {
    const session = await getServerSession(authOptions);
    return session?.user?.email ?? null;
}

/** For server actions: throws when there is no session. */
export async function requireUserEmail(): Promise<string> {
    const email = await getUserEmail();
    if (!email) throw new Error("Not signed in");
    return email;
}

/** For pages: redirects to sign-in when there is no session. */
export async function requireUser(): Promise<CurrentUser> {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) redirect("/auth/sign-in");

    const user = await prisma.user.findUnique({
        where: { email },
        select: { name: true, image: true, timezone: true, emailReminders: true },
    });

    return {
        email,
        name: user?.name ?? session.user?.name ?? null,
        image: user?.image ?? session.user?.image ?? null,
        timezone: user?.timezone ?? "Asia/Kolkata",
        emailReminders: user?.emailReminders ?? true,
    };
}
