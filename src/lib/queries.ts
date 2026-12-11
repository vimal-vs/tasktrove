import "server-only";

import { Prisma } from "@prisma/client";
import moment from "moment-timezone";
import prisma from "./prisma";
import { addDays, dayKey, startOfToday } from "./dates";
import { PRIORITY_META } from "./constants";

export const taskInclude = {
    Collection: { select: { id: true, name: true, color: true } },
    tags: { select: { id: true, name: true }, orderBy: { name: "asc" } },
    subtasks: { select: { id: true, content: true, done: true }, orderBy: { id: "asc" } },
    attachments: { select: { id: true, url: true, fileName: true }, orderBy: { id: "asc" } },
} satisfies Prisma.TaskInclude;

export type TaskWithRelations = Prisma.TaskGetPayload<{ include: typeof taskInclude }>;

export type TaskStatusFilter = "open" | "done" | "all" | "overdue" | "today" | "upcoming";
export type TaskSort = "due" | "priority" | "created" | "updated";

export interface TaskFilters {
    q?: string;
    status?: TaskStatusFilter;
    priority?: "HIGH" | "MEDIUM" | "LOW";
    collectionId?: number;
    tag?: string;
    sort?: TaskSort;
    /** "local" for tasks created in TaskTrove, or a provider key such as "google_tasks" */
    source?: string;
}

const topLevel = (email: string): Prisma.TaskWhereInput => ({ userId: email, parentTaskId: null });

export async function getTasks(email: string, tz: string, filters: TaskFilters): Promise<TaskWithRelations[]> {
    const today = startOfToday(tz);
    const tomorrow = addDays(today, 1);
    const where: Prisma.TaskWhereInput = { ...topLevel(email) };
    const and: Prisma.TaskWhereInput[] = [];

    switch (filters.status ?? "open") {
        case "open":
            where.done = false;
            break;
        case "done":
            where.done = true;
            break;
        case "overdue":
            where.done = false;
            where.expiresAt = { lt: today };
            break;
        case "today":
            where.done = false;
            where.expiresAt = { gte: today, lt: tomorrow };
            break;
        case "upcoming":
            where.done = false;
            where.expiresAt = { gte: today, lt: addDays(today, 8) };
            break;
    }
    if (filters.priority) where.priority = filters.priority;
    if (filters.collectionId) where.collectionId = filters.collectionId;
    if (filters.tag) where.tags = { some: { name: filters.tag } };
    if (filters.source) where.externalSource = filters.source === "local" ? null : filters.source;
    if (filters.q?.trim()) {
        const q = filters.q.trim();
        and.push({
            OR: [
                { content: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { tags: { some: { name: { contains: q, mode: "insensitive" } } } },
            ],
        });
    }
    if (and.length) where.AND = and;

    const orderBy: Prisma.TaskOrderByWithRelationInput[] = (() => {
        switch (filters.sort ?? "due") {
            case "created":
                return [{ createdAt: "desc" }];
            case "updated":
                return [{ updatedAt: "desc" }];
            case "priority":
                return [{ priority: "asc" }, { expiresAt: { sort: "asc", nulls: "last" } }];
            default:
                return [{ expiresAt: { sort: "asc", nulls: "last" } }, { priority: "asc" }, { createdAt: "desc" }];
        }
    })();

    return prisma.task.findMany({ where, include: taskInclude, orderBy, take: 500 });
}

export async function getTaskOptions(email: string) {
    const [collections, tags] = await Promise.all([
        prisma.collection.findMany({
            where: { userId: email },
            select: { id: true, name: true, color: true },
            orderBy: { name: "asc" },
        }),
        prisma.tag.findMany({ where: { userId: email }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    ]);
    return { collections, tags };
}

export type CollectionOption = Awaited<ReturnType<typeof getTaskOptions>>["collections"][number];

export async function getCollectionsWithStats(email: string, tz: string) {
    const today = startOfToday(tz);
    const collections = await prisma.collection.findMany({
        where: { userId: email },
        orderBy: { createdAt: "asc" },
        include: {
            tasks: {
                where: { parentTaskId: null },
                select: { id: true, done: true, expiresAt: true },
            },
        },
    });
    return collections.map(({ tasks, ...c }) => {
        const done = tasks.filter((t) => t.done).length;
        const overdue = tasks.filter((t) => !t.done && t.expiresAt && t.expiresAt < today).length;
        return {
            ...c,
            total: tasks.length,
            done,
            open: tasks.length - done,
            overdue,
            progress: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
        };
    });
}

export type CollectionWithStats = Awaited<ReturnType<typeof getCollectionsWithStats>>[number];

/** Consecutive days (ending today, or yesterday if nothing yet today) with at least one completion. */
function completionStreak(completedDays: Set<string>, tz: string): number {
    let cursor = moment().tz(tz).startOf("day");
    if (!completedDays.has(cursor.format("YYYY-MM-DD"))) cursor = cursor.subtract(1, "day");
    let streak = 0;
    while (completedDays.has(cursor.format("YYYY-MM-DD"))) {
        streak++;
        cursor = cursor.subtract(1, "day");
    }
    return streak;
}

export async function getDashboardData(email: string, tz: string) {
    const today = startOfToday(tz);
    const tomorrow = addDays(today, 1);
    const weekAgo = addDays(today, -6);
    const base = topLevel(email);

    const [open, dueToday, overdue, completedWeek, total, done, upcoming, overdueList, recent, completedDates, collections] =
        await Promise.all([
            prisma.task.count({ where: { ...base, done: false } }),
            prisma.task.count({ where: { ...base, done: false, expiresAt: { gte: today, lt: tomorrow } } }),
            prisma.task.count({ where: { ...base, done: false, expiresAt: { lt: today } } }),
            prisma.task.count({ where: { ...base, done: true, completedAt: { gte: weekAgo } } }),
            prisma.task.count({ where: base }),
            prisma.task.count({ where: { ...base, done: true } }),
            prisma.task.findMany({
                where: { ...base, done: false, expiresAt: { gte: today, lt: addDays(today, 8) } },
                include: taskInclude,
                orderBy: [{ expiresAt: "asc" }, { priority: "asc" }],
                take: 8,
            }),
            prisma.task.findMany({
                where: { ...base, done: false, expiresAt: { lt: today } },
                include: taskInclude,
                orderBy: [{ expiresAt: "asc" }],
                take: 5,
            }),
            prisma.task.findMany({
                where: { ...base, done: true },
                include: taskInclude,
                orderBy: { completedAt: { sort: "desc", nulls: "last" } },
                take: 5,
            }),
            prisma.task.findMany({
                where: { ...base, done: true, completedAt: { gte: addDays(today, -365) } },
                select: { completedAt: true },
            }),
            getCollectionsWithStats(email, tz),
        ]);

    const days = new Set(completedDates.map((t) => dayKey(t.completedAt!, tz)));
    const perDay = new Map<string, number>();
    for (const t of completedDates) {
        const k = dayKey(t.completedAt!, tz);
        perDay.set(k, (perDay.get(k) ?? 0) + 1);
    }
    const last14 = Array.from({ length: 14 }, (_, i) => {
        const d = moment().tz(tz).startOf("day").subtract(13 - i, "days");
        const key = d.format("YYYY-MM-DD");
        return { date: key, label: d.format("D MMM"), completed: perDay.get(key) ?? 0 };
    });

    return {
        stats: {
            open,
            dueToday,
            overdue,
            completedWeek,
            total,
            completionRate: total ? Math.round((done / total) * 100) : 0,
            streak: completionStreak(days, tz),
        },
        upcoming,
        overdueList,
        recent,
        collections,
        last14,
    };
}

export async function getAnalytics(email: string, tz: string, rangeDays: number) {
    const rangeStart = addDays(startOfToday(tz), -(rangeDays - 1));
    const today = startOfToday(tz);

    const tasks = await prisma.task.findMany({
        where: topLevel(email),
        select: {
            id: true,
            done: true,
            priority: true,
            createdAt: true,
            completedAt: true,
            expiresAt: true,
            Collection: { select: { id: true, name: true, color: true } },
            tags: { select: { name: true } },
        },
    });

    const createdInRange = tasks.filter((t) => t.createdAt >= rangeStart);
    const completedInRange = tasks.filter((t) => t.done && t.completedAt && t.completedAt >= rangeStart);

    // Daily created vs completed
    const created = new Map<string, number>();
    const completed = new Map<string, number>();
    for (const t of createdInRange) created.set(dayKey(t.createdAt, tz), (created.get(dayKey(t.createdAt, tz)) ?? 0) + 1);
    for (const t of completedInRange) {
        const k = dayKey(t.completedAt!, tz);
        completed.set(k, (completed.get(k) ?? 0) + 1);
    }
    const daily = Array.from({ length: rangeDays }, (_, i) => {
        const d = moment(rangeStart).tz(tz).add(i, "days");
        const key = d.format("YYYY-MM-DD");
        return { date: key, label: d.format("D MMM"), created: created.get(key) ?? 0, completed: completed.get(key) ?? 0 };
    });

    // Average time to complete (hours), for tasks completed in range
    const durations = completedInRange
        .map((t) => (t.completedAt!.getTime() - t.createdAt.getTime()) / 36e5)
        .filter((h) => h >= 0);
    const avgHours = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : null;

    // On-time rate: of completed-in-range tasks with a due date, how many finished by the end of their due day
    const withDue = completedInRange.filter((t) => t.expiresAt);
    const onTime = withDue.filter((t) => {
        const endOfDue = moment(t.expiresAt!).tz(tz).endOf("day").toDate();
        return t.completedAt! <= endOfDue;
    }).length;

    const byPriority = (["HIGH", "MEDIUM", "LOW"] as const).map((p) => {
        const all = tasks.filter((t) => t.priority === p);
        return {
            priority: PRIORITY_META[p].label,
            open: all.filter((t) => !t.done).length,
            done: all.filter((t) => t.done).length,
        };
    });

    const collectionMap = new Map<number, { name: string; color: string; total: number; done: number; overdue: number }>();
    for (const t of tasks) {
        const c = collectionMap.get(t.Collection.id) ?? { name: t.Collection.name, color: t.Collection.color, total: 0, done: 0, overdue: 0 };
        c.total++;
        if (t.done) c.done++;
        else if (t.expiresAt && t.expiresAt < today) c.overdue++;
        collectionMap.set(t.Collection.id, c);
    }
    const byCollection = Array.from(collectionMap.values())
        .map((c) => ({ ...c, rate: c.total ? Math.round((c.done / c.total) * 100) : 0 }))
        .sort((a, b) => b.total - a.total);

    const weekdayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const weekdayCounts = new Array(7).fill(0);
    for (const t of completedInRange) weekdayCounts[moment(t.completedAt!).tz(tz).isoWeekday() - 1]++;
    const byWeekday = weekdayNames.map((day, i) => ({ day, completed: weekdayCounts[i] }));

    const tagCounts = new Map<string, number>();
    for (const t of tasks) for (const tag of t.tags) tagCounts.set(tag.name, (tagCounts.get(tag.name) ?? 0) + 1);
    const topTags = Array.from(tagCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    return {
        rangeDays,
        totals: {
            created: createdInRange.length,
            completed: completedInRange.length,
            openNow: tasks.filter((t) => !t.done).length,
            overdueNow: tasks.filter((t) => !t.done && t.expiresAt && t.expiresAt < today).length,
            avgHours,
            onTimeRate: withDue.length ? Math.round((onTime / withDue.length) * 100) : null,
            onTimeSample: withDue.length,
        },
        daily,
        byPriority,
        byCollection,
        byWeekday,
        topTags,
    };
}

export type AnalyticsData = Awaited<ReturnType<typeof getAnalytics>>;

export async function getCalendarTasks(email: string, tz: string, monthStart: Date, monthEnd: Date) {
    return prisma.task.findMany({
        where: { ...topLevel(email), expiresAt: { gte: monthStart, lt: monthEnd } },
        include: taskInclude,
        orderBy: [{ expiresAt: "asc" }, { priority: "asc" }],
    });
}
