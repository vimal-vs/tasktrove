import "server-only";

import prisma from "../prisma";
import { ReconnectError } from "./google";
import { applyGoogleSnapshot, fetchGoogleTasks, SOURCE as GOOGLE_TASKS, SyncResult } from "./google-tasks";
import type { ProviderKey } from "./providers";

export const STALE_AFTER_MS = 15 * 60_000;

export type SyncOutcome = { ok: true; result: SyncResult } | { ok: false; error: string; reconnect: boolean };

async function syncGoogleTasks(email: string, tz: string, since: Date | null): Promise<SyncResult> {
    const snapshots = await fetchGoogleTasks(email, since);

    // Lists deleted in Google: keep the collection and its tasks, but stop treating them as synced.
    const listIds = snapshots.map((s) => s.list.id);
    const gone = await prisma.collection.findMany({
        where: { userId: email, externalSource: GOOGLE_TASKS, externalId: { notIn: listIds } },
        select: { id: true },
    });
    if (gone.length) {
        const ids = gone.map((c) => c.id);
        await prisma.task.updateMany({
            where: { userId: email, collectionId: { in: ids }, externalSource: GOOGLE_TASKS },
            data: { externalSource: null, externalId: null, externalUpdatedAt: null },
        });
        await prisma.collection.updateMany({ where: { id: { in: ids } }, data: { externalSource: null, externalId: null } });
    }

    return applyGoogleSnapshot(email, tz, snapshots);
}

/** Run one provider's sync for a user and record the outcome on the Integration row. */
export async function runSync(email: string, provider: ProviderKey, opts: { full?: boolean } = {}): Promise<SyncOutcome> {
    const integration = await prisma.integration.findUnique({ where: { userId_provider: { userId: email, provider } } });
    if (!integration) return { ok: false, error: "Not connected", reconnect: true };

    const user = await prisma.user.findUnique({ where: { email }, select: { timezone: true } });
    const tz = user?.timezone ?? "Asia/Kolkata";
    const startedAt = new Date();
    const since = opts.full ? null : integration.lastSyncedAt;

    try {
        let result: SyncResult;
        switch (provider) {
            case "google_tasks":
                result = await syncGoogleTasks(email, tz, since);
                break;
            default:
                throw new Error("This app isn't supported yet");
        }
        const imported = await prisma.task.count({ where: { userId: email, externalSource: provider } });
        await prisma.integration.update({
            where: { id: integration.id },
            data: { status: "ACTIVE", lastSyncedAt: startedAt, lastError: null, imported },
        });
        return { ok: true, result };
    } catch (e) {
        const reconnect = e instanceof ReconnectError;
        const error = e instanceof Error ? e.message : "Sync failed";
        console.error(`Sync ${provider} failed for user`, e);
        await prisma.integration.update({
            where: { id: integration.id },
            data: { status: reconnect ? "NEEDS_RECONNECT" : "ERROR", lastError: error.slice(0, 300) },
        });
        return { ok: false, error, reconnect };
    }
}

/** Sync every active integration for a user that hasn't synced recently. */
export async function syncStale(email: string): Promise<number> {
    const due = await prisma.integration.findMany({
        where: {
            userId: email,
            status: "ACTIVE",
            OR: [{ lastSyncedAt: null }, { lastSyncedAt: { lt: new Date(Date.now() - STALE_AFTER_MS) } }],
        },
        select: { provider: true },
    });
    let changed = 0;
    for (const i of due) {
        const out = await runSync(email, i.provider as ProviderKey);
        if (out.ok) changed += out.result.created + out.result.updated + out.result.deleted;
    }
    return changed;
}
