import "server-only";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "./auth";
import prisma from "./prisma";
import { demoUserExists, isDemoEmail } from "./demo";

export interface CurrentUser {
    email: string;
    name: string | null;
    image: string | null;
    timezone: string;
    emailReminders: boolean;
}

export async function getUserEmail(): Promise<string | null> {
    const session = await getServerSession(authOptions);
    return session?.user?.email ?? null;
}

export async function requireUserEmail(): Promise<string> {
    const email = await getUserEmail();
    if (!email) throw new Error("Not signed in");
    if (isDemoEmail(email) && !(await demoUserExists(email))) throw new Error("This demo has ended. Start a new one from the sign-in page.");
    return email;
}

export async function requireUser(): Promise<CurrentUser> {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) redirect("/auth/sign-in");

    const user = await prisma.user.findUnique({
        where: { email },
        select: { name: true, image: true, timezone: true, emailReminders: true },
    });
    if (!user && isDemoEmail(email)) redirect("/auth/sign-in?demo=ended");

    return {
        email,
        name: user?.name ?? session.user?.name ?? null,
        image: user?.image ?? session.user?.image ?? null,
        timezone: user?.timezone ?? "Asia/Kolkata",
        emailReminders: user?.emailReminders ?? true,
    };
}
