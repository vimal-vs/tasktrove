import { z } from "zod";

export const priorities = ["HIGH", "MEDIUM", "LOW"] as const;
export type PriorityValue = (typeof priorities)[number];

export const createTaskSchema = z.object({
    collectionId: z.number().int().nonnegative(),
    content: z.string().trim().min(2, { message: "Title must contain at least 2 characters" }).max(200),
    description: z.string().max(5000).optional(),
    priority: z.enum(priorities),
    expiresAt: z.date().optional(),
    tags: z.array(z.string().trim().min(1).max(32)).max(10).optional(),
});

export type createTaskSchemaType = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z.object({
    id: z.number().int().positive(),
    content: z.string().trim().min(2).max(200).optional(),
    description: z.string().max(5000).nullable().optional(),
    priority: z.enum(priorities).optional(),
    expiresAt: z.date().nullable().optional(),
    collectionId: z.number().int().positive().optional(),
});

export type updateTaskSchemaType = z.infer<typeof updateTaskSchema>;

export const attachmentSchema = z.object({
    taskId: z.number().int().positive(),
    url: z.string().trim().url({ message: "Enter a valid URL" }).refine((u) => /^https?:\/\//i.test(u), {
        message: "Only http(s) links are allowed",
    }),
    fileName: z.string().trim().max(120).optional(),
});
