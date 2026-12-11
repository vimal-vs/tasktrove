"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
    attachmentSchema,
    createTaskSchema,
    createTaskSchemaType,
    updateTaskSchema,
    updateTaskSchemaType,
} from "@/schema/createTask";
import prisma from "../lib/prisma";
import { requireUserEmail } from "../lib/session";
import { deleteTarget, pushTaskCreate, pushTaskDelete, pushTaskUpdate, type PushResult, type TaskFields } from "../lib/integrations/writeback";
import { providerInfo } from "../lib/integrations/providers";

function refresh() {
    revalidatePath("/", "layout");
}

function normalizeTags(tags: string[] | undefined): string[] {
    if (!tags) return [];
    return Array.from(new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))).slice(0, 10);
}

async function assertCollection(email: string, collectionId: number) {
    const c = await prisma.collection.findFirst({ where: { id: collectionId, userId: email }, select: { id: true } });
    if (!c) throw new Error("Collection not found");
}

export async function createTask(input: createTaskSchemaType) {
    const email = await requireUserEmail();
    const data = createTaskSchema.parse(input);
    await assertCollection(email, data.collectionId);
    const tags = normalizeTags(data.tags);

    const task = await prisma.task.create({
        data: {
            userId: email,
            content: data.content,
            description: data.description?.trim() || null,
            priority: data.priority,
            expiresAt: data.expiresAt,
            Collection: { connect: { id: data.collectionId } },
            tags: {
                connectOrCreate: tags.map((name) => ({
                    where: { name_userId: { name, userId: email } },
                    create: { name, userId: email },
                })),
            },
        },
        select: { id: true },
    });
    const pushed = await pushTaskCreate(email, task.id);
    refresh();
    return { id: task.id, ...pushed };
}

export async function updateTask(input: updateTaskSchemaType) {
    const email = await requireUserEmail();
    const { id, ...data } = updateTaskSchema.parse(input);
    if (data.collectionId) {
        await assertCollection(email, data.collectionId);
        const current = await prisma.task.findFirst({ where: { id, userId: email }, select: { collectionId: true, externalSource: true } });
        if (current?.externalSource && current.collectionId !== data.collectionId) {
            return {
                error: `Tasks synced from ${providerInfo(current.externalSource)?.name ?? "another app"} stay in their own list. Create a new task in the other collection instead.`,
            };
        }
    }

    await prisma.task.update({
        where: { id, userId: email },
        data: {
            ...data,
            description: data.description === undefined ? undefined : data.description?.trim() || null,
        },
    });
    const fields: Partial<TaskFields> = {};
    if (data.content !== undefined) fields.title = data.content;
    if (data.description !== undefined) fields.notes = data.description?.trim() || null;
    if (data.expiresAt !== undefined) fields.due = data.expiresAt;
    if (data.priority !== undefined) fields.priority = data.priority;
    const pushed: PushResult & { error?: string } = Object.keys(fields).length ? await pushTaskUpdate(email, id, fields) : {};
    refresh();
    return pushed;
}

export async function setTaskDone(id: number, done: boolean = true) {
    const email = await requireUserEmail();
    z.number().int().positive().parse(id);
    await prisma.task.update({
        where: { id, userId: email },
        data: { done, completedAt: done ? new Date() : null },
    });
    const pushed = await pushTaskUpdate(email, id, { done });
    refresh();
    return pushed;
}

export async function deleteTask(id: number) {
    const email = await requireUserEmail();
    z.number().int().positive().parse(id);
    const target = await deleteTarget(email, id);
    await prisma.task.delete({ where: { id, userId: email } });
    const pushed: PushResult = target ? await pushTaskDelete(email, target) : {};
    refresh();
    return pushed;
}

export async function addSubtask(parentId: number, content: string) {
    const email = await requireUserEmail();
    const title = z.string().trim().min(1).max(200).parse(content);
    const parent = await prisma.task.findFirst({
        where: { id: parentId, userId: email, parentTaskId: null },
        select: { collectionId: true },
    });
    if (!parent) throw new Error("Task not found");

    const sub = await prisma.task.create({
        data: {
            userId: email,
            content: title,
            collectionId: parent.collectionId,
            parentTaskId: parentId,
        },
        select: { id: true },
    });
    const pushed = await pushTaskCreate(email, sub.id);
    refresh();
    return pushed;
}

export async function setTaskTags(id: number, tags: string[]) {
    const email = await requireUserEmail();
    const names = normalizeTags(z.array(z.string().max(32)).max(10).parse(tags));
    await prisma.task.update({
        where: { id, userId: email },
        data: {
            tags: {
                set: [],
                connectOrCreate: names.map((name) => ({
                    where: { name_userId: { name, userId: email } },
                    create: { name, userId: email },
                })),
            },
        },
    });
    await prisma.tag.deleteMany({ where: { userId: email, tasks: { none: {} } } });
    refresh();
}

export async function addAttachment(input: z.input<typeof attachmentSchema>) {
    const email = await requireUserEmail();
    const data = attachmentSchema.parse(input);
    const task = await prisma.task.findFirst({ where: { id: data.taskId, userId: email }, select: { id: true } });
    if (!task) throw new Error("Task not found");

    let fileName = data.fileName?.trim();
    if (!fileName) {
        try {
            const u = new URL(data.url);
            fileName = u.hostname + (u.pathname !== "/" ? u.pathname : "");
        } catch {
            fileName = data.url;
        }
    }
    await prisma.attachment.create({ data: { taskId: data.taskId, url: data.url, fileName: fileName.slice(0, 120) } });
    refresh();
}

export async function removeAttachment(id: number) {
    const email = await requireUserEmail();
    await prisma.attachment.deleteMany({ where: { id, task: { userId: email } } });
    refresh();
}
