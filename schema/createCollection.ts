import { CollectionColors } from "@/src/lib/constants";
import { z } from "zod";

export const createCollectionSchema = z.object({
    name: z.string().trim().min(2, {
        message: "Name must contain at least 2 characters",
    }).max(40),
    color: z.string().refine((color) => Object.keys(CollectionColors).includes(color), {
        message: "Pick a color",
    }),
});

export type createCollectionSchemaType = z.infer<typeof createCollectionSchema>;
