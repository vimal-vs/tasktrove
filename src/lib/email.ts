import "server-only";

import { Resend } from "resend";
import prisma from "./prisma";
import SignUpEmailCard from "../emails/SignUpEmailCard";
import ReminderEmail, { ReminderItem } from "../emails/ReminderEmail";

const FROM = process.env.EMAIL_FROM || "TaskTrove <noreply@vimalvs.com>";

let client: Resend | null = null;
function resend(): Resend | null {
    if (!process.env.RESEND_API_KEY) return null;
    client ??= new Resend(process.env.RESEND_API_KEY);
    return client;
}

export function appUrl(): string {
    const url = process.env.NEXTAUTH_URL || process.env.VERCEL_URL || "";
    if (!url) return "";
    return url.startsWith("http") ? url.replace(/\/$/, "") : `https://${url.replace(/\/$/, "")}`;
}

export async function sendWelcomeEmail(email: string, name: string | null) {
    const r = resend();
    if (!r) return;
    try {
        const { error } = await r.emails.send({
            from: FROM,
            to: email,
            subject: "Welcome to TaskTrove",
            react: SignUpEmailCard(email, name),
        });
        if (error) throw error;
        await prisma.user.update({ where: { email }, data: { signUpEmail: true } });
    } catch (error) {
        console.error("Welcome email failed", error);
    }
}

export async function sendReminderEmail(email: string, name: string | null, items: ReminderItem[]) {
    const r = resend();
    if (!r) throw new Error("RESEND_API_KEY is not set");
    const dueToday = items.filter((i) => !i.overdue).length;
    const { error } = await r.emails.send({
        from: FROM,
        to: email,
        subject: dueToday
            ? `You have ${dueToday} task${dueToday === 1 ? "" : "s"} due today`
            : "You have overdue tasks",
        react: ReminderEmail({ name, items, baseUrl: appUrl() }),
    });
    if (error) throw error;
}
