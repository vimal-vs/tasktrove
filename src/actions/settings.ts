"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "../lib/prisma";
import { isValidTimezone } from "../lib/dates";
import { requireUserEmail } from "../lib/session";

const settingsSchema = z.object({
    emailReminders: z.boolean(),
    timezone: z.string().refine(isValidTimezone, { message: "Unknown timezone" }),
});

export async function updateSettings(input: z.infer<typeof settingsSchema>) {
    const email = await requireUserEmail();
    const data = settingsSchema.parse(input);
    await prisma.user.update({ where: { email }, data });
    revalidatePath("/", "layout");
}
