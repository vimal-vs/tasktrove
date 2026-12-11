"use server";

import { revalidatePath } from "next/cache";
import prisma from "../lib/prisma";
import { requireUserEmail } from "../lib/session";
import { runSync, syncStale } from "../lib/integrations/sync";
import { providerInfo, ProviderKey } from "../lib/integrations/providers";

function assertProvider(provider: string): ProviderKey {
    const info = providerInfo(provider);
    if (!info || info.status !== "available") throw new Error("Unknown provider");
    return info.key;
}

export async function syncNow(provider: string, full = false) {
    const email = await requireUserEmail();
    const out = await runSync(email, assertProvider(provider), { full });
    revalidatePath("/", "layout");
    return out;
}

/** Called in the background when the app loads; only syncs integrations that are stale. */
export async function syncIfStale(): Promise<{ changed: number }> {
    const email = await requireUserEmail();
    const changed = await syncStale(email);
    if (changed) revalidatePath("/", "layout");
    return { changed };
}

/**
 * Disconnect a provider. "keep" turns imported tasks into normal TaskTrove tasks;
 * "delete" removes everything that was imported (collections are removed only if nothing local is left in them).
 */
export async function disconnect(provider: string, mode: "keep" | "delete") {
    const email = await requireUserEmail();
    const key = assertProvider(provider);

    if (mode === "delete") {
        await prisma.task.deleteMany({ where: { userId: email, externalSource: key } });
        await prisma.collection.deleteMany({ where: { userId: email, externalSource: key, tasks: { none: {} } } });
    }
    await prisma.task.updateMany({
        where: { userId: email, externalSource: key },
        data: { externalSource: null, externalId: null, externalUpdatedAt: null, externalUrl: null },
    });
    await prisma.collection.updateMany({ where: { userId: email, externalSource: key }, data: { externalSource: null, externalId: null } });
    await prisma.integration.deleteMany({ where: { userId: email, provider: key } });
    revalidatePath("/", "layout");
}
