import "server-only";

import { randomBytes } from "crypto";
import type { Priority } from "@prisma/client";
import prisma from "./prisma";
import { addDays, isValidTimezone, startOfToday } from "./dates";

export const DEMO_DOMAIN = "demo.tasktrove.invalid";
export const DEMO_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_NEW_PER_HOUR = 300;

export function isDemoEmail(email: string | null | undefined): boolean {
    return !!email && email.endsWith(`@${DEMO_DOMAIN}`);
}

function createdAtOf(email: string): number | null {
    const m = /^demo-([0-9a-z]+)-/.exec(email);
    if (!m) return null;
    const t = parseInt(m[1], 36);
    return Number.isFinite(t) ? t : null;
}

export async function deleteDemoUser(email: string) {
    if (!isDemoEmail(email)) return;
    await prisma.task.deleteMany({ where: { userId: email } });
    await prisma.collection.deleteMany({ where: { userId: email } });
    await prisma.tag.deleteMany({ where: { userId: email } });
    await prisma.integration.deleteMany({ where: { userId: email } });
    await prisma.user.deleteMany({ where: { email } });
}

export async function cleanupDemoUsers(limit = 200): Promise<number> {
    const users = await prisma.user.findMany({
        where: { email: { endsWith: `@${DEMO_DOMAIN}` } },
        select: { email: true },
        take: 2000,
    });
    const cutoff = Date.now() - DEMO_TTL_MS;
    const expired = users
        .map((u) => u.email!)
        .filter((e) => (createdAtOf(e) ?? 0) < cutoff)
        .slice(0, limit);
    for (const e of expired) await deleteDemoUser(e);
    return expired.length;
}

async function recentDemoCount(): Promise<number> {
    const users = await prisma.user.findMany({ where: { email: { endsWith: `@${DEMO_DOMAIN}` } }, select: { email: true }, take: 5000 });
    const hourAgo = Date.now() - 60 * 60 * 1000;
    return users.filter((u) => (createdAtOf(u.email!) ?? 0) > hourAgo).length;
}

export async function demoUserExists(email: string): Promise<boolean> {
    return (await prisma.user.count({ where: { email } })) > 0;
}

export async function createDemoUser(tzInput: unknown): Promise<{ id: string; email: string; name: string }> {
    await cleanupDemoUsers(50).catch(() => 0);
    if ((await recentDemoCount()) >= MAX_NEW_PER_HOUR) throw new Error("Too many demo sessions right now");

    const tz = typeof tzInput === "string" && isValidTimezone(tzInput) ? tzInput : "Asia/Kolkata";
    const email = `demo-${Date.now().toString(36)}-${randomBytes(4).toString("hex")}@${DEMO_DOMAIN}`;
    const user = await prisma.user.create({
        data: { email, name: "Demo user", timezone: tz, emailReminders: false },
        select: { id: true },
    });
    try {
        await seedDemo(email, tz);
    } catch (e) {
        await deleteDemoUser(email).catch(() => undefined);
        throw e;
    }
    return { id: user.id, email, name: "Demo user" };
}

type Seed = {
    title: string;
    due?: number;
    done?: number;
    created?: number;
    priority?: Priority;
    notes?: string;
    tags?: string[];
    subtasks?: { title: string; done?: boolean }[];
    link?: string;
};

const LISTS: { name: string; color: string; source?: string; tasks: Seed[] }[] = [
    {
        name: "Work",
        color: "sunset",
        tasks: [
            { title: "Prepare Q4 planning deck", due: 0, priority: "HIGH", tags: ["deep-work"], notes: "Focus on the three bets for next quarter.", subtasks: [{ title: "Pull revenue numbers", done: true }, { title: "Draft the narrative" }, { title: "Review with team" }] },
            { title: "Reply to customer feedback thread", due: -1, priority: "HIGH" },
            { title: "1:1 with design lead", due: 1, tags: ["meeting"] },
            { title: "Write onboarding guide for new hires", due: 4, link: "https://example.com/onboarding-draft" },
            { title: "Clean up the bug backlog", due: 6, priority: "LOW" },
            { title: "Ship pricing page update", done: -1, created: -6 },
            { title: "Interview: frontend candidate", done: -2, created: -5, tags: ["meeting"] },
            { title: "Fix flaky checkout test", done: -3, created: -8 },
            { title: "Review analytics dashboard", done: -5, created: -9 },
            { title: "Send weekly update", done: -7, created: -9 },
        ],
    },
    {
        name: "Personal",
        color: "snowflake",
        tasks: [
            { title: "Book dentist appointment", due: 2, tags: ["errand"] },
            { title: "Plan weekend hike", due: 5, subtasks: [{ title: "Check the weather" }, { title: "Pack snacks" }] },
            { title: "Pay electricity bill", due: -2, priority: "HIGH", tags: ["errand"] },
            { title: "Call mom", done: 0, created: -1 },
            { title: "Renew gym membership", done: -4, created: -10 },
            { title: "Return library books", done: -6, created: -12, tags: ["errand"] },
            { title: "Order a birthday gift", done: -8, created: -14 },
        ],
    },
    {
        name: "My Tasks",
        color: "snowflake",
        source: "google_tasks",
        tasks: [
            { title: "Buy groceries", due: 0, tags: ["errand"] },
            { title: "Renew car insurance", due: 3 },
            { title: "Schedule car service", done: -2, created: -7 },
            { title: "Update passport photo", done: -9, created: -15 },
        ],
    },
    {
        name: "Tasks",
        color: "rosebud",
        source: "microsoft_todo",
        tasks: [
            { title: "Send Q4 report to finance", due: 0, priority: "HIGH" },
            { title: "Approve team expenses", due: 1 },
            { title: "Book flights for offsite", due: 7, subtasks: [{ title: "Confirm dates with team", done: true }, { title: "Compare fares" }] },
            { title: "Prepare board update", done: -1, created: -4 },
            { title: "Submit timesheet", done: -3, created: -6 },
        ],
    },
    {
        name: "Product roadmap",
        color: "metal",
        source: "notion",
        tasks: [
            { title: "Review launch checklist", due: 0 },
            { title: "Write release notes", due: 2 },
            { title: "Collect beta feedback", due: -1 },
            { title: "Finalise onboarding copy", done: -2, created: -6 },
            { title: "Design empty states", done: -4, created: -8 },
            { title: "Plan the next sprint", done: -10, created: -16 },
        ],
    },
];

const NOTE_URL: Record<string, string> = {
    google_tasks: "https://tasks.google.com/",
    microsoft_todo: "https://to-do.office.com/",
    notion: "https://www.notion.so/",
};

export async function seedDemo(email: string, tz: string) {
    const today = startOfToday(tz);
    const noon = (offset: number) => new Date(addDays(today, offset).getTime() + 12 * 60 * 60 * 1000);
    let n = 0;

    for (const list of LISTS) {
        const collection = await prisma.collection.create({
            data: {
                userId: email,
                name: list.name,
                color: list.color,
                ...(list.source ? { externalSource: list.source, externalId: `demo-list-${n++}` } : {}),
            },
            select: { id: true },
        });

        for (const t of list.tasks) {
            const done = t.done !== undefined;
            const external = list.source ? { externalSource: list.source, externalId: `demo-${n++}`, externalUrl: NOTE_URL[list.source] } : {};
            await prisma.task.create({
                data: {
                    userId: email,
                    collectionId: collection.id,
                    content: t.title,
                    description: t.notes ?? null,
                    priority: t.priority ?? "MEDIUM",
                    expiresAt: t.due !== undefined ? addDays(today, t.due) : done ? addDays(today, t.done!) : null,
                    done,
                    completedAt: done ? noon(t.done!) : null,
                    createdAt: noon(t.created ?? (t.due !== undefined ? Math.min(t.due, 0) - 3 : -3)),
                    ...external,
                    tags: t.tags?.length
                        ? { connectOrCreate: t.tags.map((name) => ({ where: { name_userId: { name, userId: email } }, create: { name, userId: email } })) }
                        : undefined,
                    attachments: t.link ? { create: { url: t.link, fileName: "Onboarding draft" } } : undefined,
                    subtasks: t.subtasks?.length
                        ? {
                              create: t.subtasks.map((s) => ({
                                  userId: email,
                                  collectionId: collection.id,
                                  content: s.title,
                                  done: !!s.done,
                                  completedAt: s.done ? noon(-1) : null,
                                  ...(list.source ? { externalSource: list.source, externalId: `demo-${n++}` } : {}),
                              })),
                          }
                        : undefined,
                },
            });
        }
    }
}
