"use client";

import { useEffect, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { toast } from "../ui/use-toast";
import { syncNotice } from "./syncNotice";
import { play } from "@/src/lib/sounds";
import { createTask } from "@/src/actions/task";
import { priorities } from "@/schema/createTask";
import { PRIORITY_META } from "@/src/lib/constants";
import { fromPickerDate, toPickerDate } from "@/src/lib/dates";
import { TaskDefaults, useApp } from "../app/AppProvider";
import DueDatePicker from "./DueDatePicker";
import TagInput from "./TagInput";
import { CollectionDot } from "./TaskBits";

const formSchema = z.object({
    content: z.string().trim().min(2, "Title must contain at least 2 characters").max(200),
    description: z.string().max(5000),
    collectionId: z.string().min(1, "Pick a collection"),
    priority: z.enum(priorities),
    due: z.date().optional(),
    tags: z.array(z.string()),
});
type FormValues = z.infer<typeof formSchema>;

export default function TaskFormDialog({
    open,
    onOpenChange,
    defaults,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    defaults?: TaskDefaults;
}) {
    const { collections, tags, timezone, openNewCollection } = useApp();
    const router = useRouter();
    const [pending, startTransition] = useTransition();

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: { content: "", description: "", collectionId: "", priority: "MEDIUM", tags: [] },
    });

    useEffect(() => {
        if (!open) return;
        form.reset({
            content: "",
            description: "",
            collectionId: String(defaults?.collectionId ?? collections[0]?.id ?? ""),
            priority: "MEDIUM",
            due: defaults?.expiresAt ? toPickerDate(defaults.expiresAt, timezone) : undefined,
            tags: [],
        });
    }, [open, defaults, collections, timezone, form]);

    const onSubmit = (values: FormValues) =>
        startTransition(async () => {
            try {
                const result = await createTask({
                    content: values.content,
                    description: values.description || undefined,
                    collectionId: Number(values.collectionId),
                    priority: values.priority,
                    expiresAt: values.due ? fromPickerDate(values.due, timezone) : undefined,
                    tags: values.tags,
                });
                play("add");
                if (result.warning) syncNotice(result);
                else toast({ title: "Task created", duration: 2000 });
                onOpenChange(false);
                router.refresh();
            } catch {
                play("error");
                toast({ title: "Couldn't create the task", description: "Please try again.", variant: "destructive" });
            }
        });

    const errors = form.formState.errors;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[520px]">
                <DialogHeader>
                    <DialogTitle>New task</DialogTitle>
                    <DialogDescription>Tip: press <kbd className="rounded border px-1 text-[11px]">N</kbd> anywhere to open this.</DialogDescription>
                </DialogHeader>

                {collections.length === 0 ? (
                    <div className="space-y-4 py-2">
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">Tasks live in collections. Create your first collection to get started.</p>
                        <Button
                            onClick={() => {
                                onOpenChange(false);
                                openNewCollection();
                            }}
                        >
                            Create a collection
                        </Button>
                    </div>
                ) : (
                    <form id="new-task" onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="task-title">Title</Label>
                            <Input id="task-title" autoFocus placeholder="What needs doing?" {...form.register("content")} />
                            {errors.content && <p className="text-xs text-red-600">{errors.content.message}</p>}
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="task-desc">Notes</Label>
                            <Textarea id="task-desc" rows={3} placeholder="Optional details" {...form.register("description")} />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label>Collection</Label>
                                <Controller
                                    control={form.control}
                                    name="collectionId"
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger><SelectValue placeholder="Pick a collection" /></SelectTrigger>
                                            <SelectContent>
                                                {collections.map((c) => (
                                                    <SelectItem key={c.id} value={String(c.id)}>
                                                        <span className="flex items-center gap-2"><CollectionDot color={c.color} />{c.name}</span>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                                {errors.collectionId && <p className="text-xs text-red-600">{errors.collectionId.message}</p>}
                            </div>
                            <div className="grid gap-1.5">
                                <Label>Priority</Label>
                                <Controller
                                    control={form.control}
                                    name="priority"
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {priorities.map((p) => (
                                                    <SelectItem key={p} value={p}>{PRIORITY_META[p].label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                        </div>
                        <div className="grid gap-1.5">
                            <Label>Due date</Label>
                            <Controller
                                control={form.control}
                                name="due"
                                render={({ field }) => <DueDatePicker value={field.value} onChange={field.onChange} />}
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label>Tags</Label>
                            <Controller
                                control={form.control}
                                name="tags"
                                render={({ field }) => <TagInput value={field.value} onChange={field.onChange} suggestions={tags} />}
                            />
                        </div>
                    </form>
                )}

                {collections.length > 0 && (
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" form="new-task" disabled={pending}>
                            {pending && <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />}
                            {pending ? "Creating…" : "Create task"}
                        </Button>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}
