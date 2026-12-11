import "server-only";

import moment from "moment-timezone";
import { Prisma } from "@prisma/client";
import prisma from "../prisma";
import { getGoogleAccessToken, googleGet } from "./google";

export const SOURCE = "google_tasks";
const API = "https://tasks.googleapis.com/tasks/v1";
const MAX_PAGES = 50;

export interface GTaskList {
    id: string;
    title: string;
    updated?: string;
}

export interface GTask {
    id: string;
    title?: string;
    notes?: string;
    status?: "needsAction" | "completed";
    due?: string; // RFC 3339; Google only keeps the date part
    completed?: string;
    parent?: string;
    deleted?: boolean;
    updated: string;
    webViewLink?: string;
}

export interface ListSnapshot {
    list: GTaskList;
    tasks: GTask[];
    /** true when every task in the list was fetched (not an incremental page) */
    complete: boolean;
}

export interface SyncResult {
    lists: number;
    created: number;
    updated: number;
    deleted: number;
}

/** Google stores due dates as midnight UTC of a calendar day; store them as midnight of that day in the user's timezone. */
export function googleDueToLocal(due: string, tz: string): Date {
    const d = new Date(due);
    return moment.tz({ year: d.getUTCFullYear(), month: d.getUTCMonth(), date: d.getUTCDate() }, tz).toDate();
}

async function fetchAll<T>(token: string, base: string, params: Record<string, string>): Promise<T[]> {
    const items: T[] = [];
    let pageToken: string | undefined;
    for (let i = 0; i < MAX_PAGES; i++) {
        const qs = new URLSearchParams({ ...params, ...(pageToken ? { pageToken } : {}) });
        const page = await googleGet<{ items?: T[]; nextPageToken?: string }>(token, `${base}?${qs}`);
        items.push(...(page.items ?? []));
        pageToken = page.nextPageToken;
        if (!pageToken) break;
    }
    return items;
}

/** Pull lists and tasks from Google. Lists TaskTrove hasn't seen yet are always fetched in full. */
export async function fetchGoogleTasks(email: string, since: Date | null): Promise<ListSnapshot[]> {
    const token = await getGoogleAccessToken(email);
    const lists = await fetchAll<GTaskList>(token, `${API}/users/@me/lists`, { maxResults: "100" });
    const known = new Set(
        (
            await prisma.collection.findMany({
                where: { userId: email, externalSource: SOURCE },
                select: { externalId: true },
            })
        ).map((c) => c.externalId)
    );

    const snapshots: ListSnapshot[] = [];
    for (const list of lists) {
        const incremental = !!since && known.has(list.id);
        const params: Record<string, string> = {
            maxResults: "100",
            showCompleted: "true",
            showHidden: "true", // completed-and-cleared tasks still count toward history
            showDeleted: incremental ? "true" : "false",
        };
        if (incremental) params.updatedMin = new Date(since!.getTime() - 5 * 60_000).toISOString();
        const tasks = await fetchAll<GTask>(token, `${API}/lists/${encodeURIComponent(list.id)}/tasks`, params);
        snapshots.push({ list, tasks, complete: !incremental });
    }
    return snapshots;
}

async function collectionFor(email: string, list: GTaskList): Promise<number> {
    const existing = await prisma.collection.findUnique({
        where: { userId_externalSource_externalId: { userId: email, externalSource: SOURCE, externalId: list.id } },
        select: { id: true, name: true },
    });
    const title = list.title.trim() || "Google Tasks";

    if (existing) {
        if (existing.name !== title && !existing.name.startsWith(title)) {
            // Follow renames in Google unless the name is taken by another collection
            await prisma.collection.update({ where: { id: existing.id }, data: { name: title } }).catch(() => undefined);
        }
        return existing.id;
    }

    // Avoid clashing with a collection the user made by hand
    for (let n = 0; n < 20; n++) {
        const name = n === 0 ? title : n === 1 ? `${title} (Google)` : `${title} (Google ${n})`;
        try {
            const c = await prisma.collection.create({
                data: { userId: email, name, color: "snowflake", externalSource: SOURCE, externalId: list.id },
                select: { id: true },
            });
            return c.id;
        } catch (e) {
            if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
        }
    }
    throw new Error(`Couldn't create a collection for "${title}"`);
}

/** Write a Google snapshot into the database. Google is the source of truth for imported fields. */
export async function applyGoogleSnapshot(email: string, tz: string, snapshots: ListSnapshot[]): Promise<SyncResult> {
    const result: SyncResult = { lists: snapshots.length, created: 0, updated: 0, deleted: 0 };
    const parentLinks: { externalId: string; parent: string }[] = [];
    // Every live task id Google returned, across lists, so a task moved between lists isn't deleted and re-created.
    const seenAnywhere = snapshots.flatMap((s) => s.tasks.filter((t) => !t.deleted).map((t) => t.id));
    const fullyFetched: number[] = [];

    for (const { list, tasks, complete } of snapshots) {
        const collectionId = await collectionFor(email, list);

        const existing = new Map(
            (
                await prisma.task.findMany({
                    where: { userId: email, externalSource: SOURCE, externalId: { in: tasks.map((t) => t.id) } },
                    select: { id: true, externalId: true, externalUpdatedAt: true },
                })
            ).map((t) => [t.externalId!, t])
        );

        for (const g of tasks) {
            if (g.deleted) {
                const r = await prisma.task.deleteMany({ where: { userId: email, externalSource: SOURCE, externalId: g.id } });
                result.deleted += r.count;
                continue;
            }
            const title = (g.title ?? "").trim();
            if (!title && !g.notes?.trim()) continue; // Google keeps blank placeholder rows

            const done = g.status === "completed";
            const updatedAt = new Date(g.updated);
            const data = {
                content: title || "(untitled)",
                description: g.notes?.trim() || null,
                done,
                completedAt: done ? (g.completed ? new Date(g.completed) : updatedAt) : null,
                expiresAt: g.due ? googleDueToLocal(g.due, tz) : null,
                externalUrl: g.webViewLink ?? null,
                externalUpdatedAt: updatedAt,
                collectionId,
            };

            const prev = existing.get(g.id);
            if (!prev) {
                await prisma.task.create({ data: { ...data, userId: email, externalSource: SOURCE, externalId: g.id } });
                result.created++;
            } else if (!prev.externalUpdatedAt || prev.externalUpdatedAt < updatedAt) {
                await prisma.task.update({ where: { id: prev.id }, data });
                result.updated++;
            }
            parentLinks.push({ externalId: g.id, parent: g.parent ?? "" });
        }

        if (complete) fullyFetched.push(collectionId);
    }

    // Second pass: subtasks. Google only nests one level, which matches TaskTrove.
    if (parentLinks.length) {
        const ids = new Map(
            (
                await prisma.task.findMany({
                    where: {
                        userId: email,
                        externalSource: SOURCE,
                        externalId: { in: Array.from(new Set(parentLinks.flatMap((l) => [l.externalId, l.parent].filter(Boolean)))) },
                    },
                    select: { id: true, externalId: true, parentTaskId: true },
                })
            ).map((t) => [t.externalId!, t])
        );
        for (const link of parentLinks) {
            const child = ids.get(link.externalId);
            if (!child) continue;
            const parentId = link.parent ? ids.get(link.parent)?.id ?? null : null;
            if (child.parentTaskId !== parentId) {
                await prisma.task.update({ where: { id: child.id }, data: { parentTaskId: parentId } });
            }
        }
    }

    // Last: a full fetch of a list is authoritative, so drop imported tasks that no longer exist anywhere in Google.
    // This runs after relinking so an un-nested subtask isn't swept away with its old parent (subtasks cascade).
    if (fullyFetched.length) {
        const r = await prisma.task.deleteMany({
            where: { userId: email, externalSource: SOURCE, collectionId: { in: fullyFetched }, externalId: { notIn: seenAnywhere } },
        });
        result.deleted += r.count;
    }

    return result;
}
