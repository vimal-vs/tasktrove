"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { createCollectionSchema, createCollectionSchemaType } from "@/schema/createCollection";
import prisma from "../lib/prisma";
import { requireUserEmail } from "../lib/session";

export type ActionResult = { ok: true; id?: number } | { ok: false; error: string };

/** Errors thrown from server actions are redacted in production, so expected failures are returned instead. */
function friendly(error: unknown): ActionResult {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return { ok: false, error: "You already have a collection with that name" };
    }
    throw error;
}

export async function createCollection(form: createCollectionSchemaType): Promise<ActionResult> {
    const email = await requireUserEmail();
    const data = createCollectionSchema.parse(form);
    try {
        const c = await prisma.collection.create({
            data: { userId: email, color: data.color, name: data.name },
            select: { id: true },
        });
        revalidatePath("/", "layout");
        return { ok: true, id: c.id };
    } catch (e) {
        return friendly(e);
    }
}

export async function updateCollection(id: number, form: createCollectionSchemaType): Promise<ActionResult> {
    const email = await requireUserEmail();
    const data = createCollectionSchema.parse(form);
    try {
        await prisma.collection.update({ where: { id, userId: email }, data });
    } catch (e) {
        return friendly(e);
    }
    revalidatePath("/", "layout");
    return { ok: true };
}

export async function deleteCollection(id: number) {
    const email = await requireUserEmail();
    await prisma.collection.delete({ where: { id, userId: email } });
    revalidatePath("/", "layout");
}
