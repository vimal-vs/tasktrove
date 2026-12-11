import "server-only";

import moment from "moment-timezone";
import prisma from "../prisma";
import { getGoogleAccessToken, googleGet } from "./google";
import { applySnapshots, ExternalTask, SourceMeta, SyncResult } from "./engine";

export type { SyncResult };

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
    due?: string;
    completed?: string;
    parent?: string;
    deleted?: boolean;
    updated: string;
    webViewLink?: string;
}

export interface ListSnapshot {
    list: GTaskList;
    tasks: GTask[];
    complete: boolean;
}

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
            showHidden: "true",
            showDeleted: incremental ? "true" : "false",
        };
        if (incremental) params.updatedMin = new Date(since!.getTime() - 5 * 60_000).toISOString();
        const tasks = await fetchAll<GTask>(token, `${API}/lists/${encodeURIComponent(list.id)}/tasks`, params);
        snapshots.push({ list, tasks, complete: !incremental });
    }
    return snapshots;
}

const META: SourceMeta = { key: SOURCE, label: "Google", color: "snowflake", fallbackTitle: "Google Tasks" };

function toExternal(g: GTask, tz: string): ExternalTask {
    const updatedAt = new Date(g.updated);
    return {
        id: g.id,
        title: g.title ?? "",
        notes: g.notes,
        done: g.status === "completed",
        completedAt: g.completed ? new Date(g.completed) : null,
        due: g.due ? googleDueToLocal(g.due, tz) : null,
        updatedAt,
        parentId: g.parent ?? null,
        url: g.webViewLink ?? null,
        deleted: g.deleted,
    };
}

export async function applyGoogleSnapshot(email: string, tz: string, snapshots: ListSnapshot[]): Promise<SyncResult> {
    return applySnapshots(
        email,
        META,
        snapshots.map(({ list, tasks, complete }) => ({
            list: { id: list.id, title: list.title },
            tasks: tasks.map((t) => toExternal(t, tz)),
            complete,
        }))
    );
}
