import "server-only";

import moment from "moment-timezone";
import { Prisma } from "@prisma/client";
import prisma from "../prisma";

export interface ExternalList {
    id: string;
    title: string;
}

export interface ExternalTask {
    id: string;
    title: string;
    notes?: string | null;
    done: boolean;
    completedAt?: Date | null;
    due?: Date | null;
    updatedAt: Date;
    parentId?: string | null;
    url?: string | null;
    priority?: "HIGH" | "MEDIUM" | "LOW";
    deleted?: boolean;
}

export interface Snapshot {
    list: ExternalList;
    tasks: ExternalTask[];
    complete: boolean;
}

export interface SyncResult {
    lists: number;
    created: number;
    updated: number;
    deleted: number;
}

export interface SourceMeta {
    key: string;
    label: string;
    color: string;
    fallbackTitle: string;
}

export function dateOnlyToLocal(date: string, tz: string): Date | null {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
    if (!m) return null;
    return moment.tz({ year: +m[1], month: +m[2] - 1, date: +m[3] }, tz).toDate();
}

async function collectionFor(email: string, source: SourceMeta, list: ExternalList): Promise<number> {
    const existing = await prisma.collection.findUnique({
        where: { userId_externalSource_externalId: { userId: email, externalSource: source.key, externalId: list.id } },
        select: { id: true, name: true },
    });
    const title = list.title.trim() || source.fallbackTitle;

    if (existing) {
        if (existing.name !== title && !existing.name.startsWith(title)) {
            await prisma.collection.update({ where: { id: existing.id }, data: { name: title } }).catch(() => undefined);
        }
        return existing.id;
    }

    for (let n = 0; n < 20; n++) {
        const name = n === 0 ? title : n === 1 ? `${title} (${source.label})` : `${title} (${source.label} ${n})`;
        try {
            const c = await prisma.collection.create({
                data: { userId: email, name, color: source.color, externalSource: source.key, externalId: list.id },
                select: { id: true },
            });
            return c.id;
        } catch (e) {
            if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
        }
    }
    throw new Error(`Couldn't create a collection for "${title}"`);
}

export async function applySnapshots(email: string, source: SourceMeta, snapshots: Snapshot[]): Promise<SyncResult> {
    const SOURCE = source.key;
    const result: SyncResult = { lists: snapshots.length, created: 0, updated: 0, deleted: 0 };
    const parentLinks: { externalId: string; parent: string }[] = [];
    const seenAnywhere = snapshots.flatMap((s) => s.tasks.filter((t) => !t.deleted).map((t) => t.id));
    const fullyFetched: number[] = [];

    for (const { list, tasks, complete } of snapshots) {
        const collectionId = await collectionFor(email, source, list);

        const existing = new Map(
            (
                await prisma.task.findMany({
                    where: { userId: email, externalSource: SOURCE, externalId: { in: tasks.map((t) => t.id) } },
                    select: { id: true, externalId: true, externalUpdatedAt: true },
                })
            ).map((t) => [t.externalId!, t])
        );

        for (const t of tasks) {
            if (t.deleted) {
                const r = await prisma.task.deleteMany({ where: { userId: email, externalSource: SOURCE, externalId: t.id } });
                result.deleted += r.count;
                continue;
            }
            const title = t.title.trim();
            if (!title && !t.notes?.trim()) continue;

            const data = {
                content: title || "(untitled)",
                description: t.notes?.trim() || null,
                done: t.done,
                completedAt: t.done ? t.completedAt ?? t.updatedAt : null,
                expiresAt: t.due ?? null,
                externalUrl: t.url ?? null,
                externalUpdatedAt: t.updatedAt,
                collectionId,
            };

            const prev = existing.get(t.id);
            if (!prev) {
                await prisma.task.create({
                    data: { ...data, userId: email, externalSource: SOURCE, externalId: t.id, ...(t.priority ? { priority: t.priority } : {}) },
                });
                result.created++;
            } else if (!prev.externalUpdatedAt || prev.externalUpdatedAt < t.updatedAt) {
                await prisma.task.update({ where: { id: prev.id }, data });
                result.updated++;
            }
            parentLinks.push({ externalId: t.id, parent: t.parentId ?? "" });
        }

        if (complete) fullyFetched.push(collectionId);
    }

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

    if (fullyFetched.length) {
        const r = await prisma.task.deleteMany({
            where: { userId: email, externalSource: SOURCE, collectionId: { in: fullyFetched }, externalId: { notIn: seenAnywhere } },
        });
        result.deleted += r.count;
    }

    return result;
}

export async function detachMissingLists(email: string, source: string, liveListIds: string[]) {
    const gone = await prisma.collection.findMany({
        where: { userId: email, externalSource: source, externalId: { notIn: liveListIds } },
        select: { id: true },
    });
    if (!gone.length) return;
    const ids = gone.map((c) => c.id);
    await prisma.task.updateMany({
        where: { userId: email, collectionId: { in: ids }, externalSource: source },
        data: { externalSource: null, externalId: null, externalUpdatedAt: null },
    });
    await prisma.collection.updateMany({ where: { id: { in: ids } }, data: { externalSource: null, externalId: null } });
}

export async function fetchJson(url: string, init: RequestInit, onError: (status: number, body: string) => never): Promise<any> {
    for (let attempt = 0; ; attempt++) {
        const res = await fetch(url, { ...init, cache: "no-store" });
        if (res.ok) return res.status === 204 ? null : res.json();
        if ((res.status === 429 || res.status >= 500) && attempt < 3) {
            const wait = Number(res.headers.get("retry-after")) || 2 ** attempt;
            await new Promise((r) => setTimeout(r, Math.min(wait, 10) * 1000));
            continue;
        }
        onError(res.status, await res.text().catch(() => ""));
    }
}
