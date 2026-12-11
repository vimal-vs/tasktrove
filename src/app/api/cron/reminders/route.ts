import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { addDays, startOfToday } from "@/src/lib/dates";
import { sendReminderEmail } from "@/src/lib/email";
import type { ReminderItem } from "@/src/emails/ReminderEmail";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Daily reminder digest (scheduled in vercel.json). One email per user who has opted in,
 * listing open tasks due today in *their* timezone, plus anything overdue from the past week.
 */
export async function GET(request: NextRequest) {
    if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
        return new Response("Unauthorized", { status: 401 });
    }

    const users = await prisma.user.findMany({
        where: { emailReminders: true, email: { not: null } },
        select: { email: true, name: true, timezone: true },
    });

    const results = await Promise.allSettled(
        users.map(async (user) => {
            const email = user.email!;
            const today = startOfToday(user.timezone);
            const tomorrow = addDays(today, 1);
            const tasks = await prisma.task.findMany({
                where: {
                    userId: email,
                    done: false,
                    parentTaskId: null,
                    expiresAt: { gte: addDays(today, -7), lt: tomorrow },
                },
                select: { content: true, priority: true, expiresAt: true, Collection: { select: { name: true } } },
                orderBy: [{ expiresAt: "asc" }, { priority: "asc" }],
                take: 50,
            });
            if (!tasks.some((t) => t.expiresAt! >= today)) return { email, sent: false };

            const items: ReminderItem[] = tasks.map((t) => ({
                content: t.content,
                collection: t.Collection.name,
                priority: t.priority,
                overdue: t.expiresAt! < today,
            }));
            await sendReminderEmail(email, user.name, items);
            return { email, sent: true };
        })
    );

    const sent = results.filter((r) => r.status === "fulfilled" && r.value.sent).length;
    const failed = results.filter((r) => r.status === "rejected");
    failed.forEach((r) => console.error("Reminder failed", (r as PromiseRejectedResult).reason));

    return Response.json({ success: failed.length === 0, users: users.length, sent, failed: failed.length });
}
