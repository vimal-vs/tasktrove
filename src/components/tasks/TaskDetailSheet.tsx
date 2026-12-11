"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import moment from "moment-timezone";
import { Cross2Icon, ExternalLinkIcon, PlusIcon, ReloadIcon, TrashIcon } from "@radix-ui/react-icons";
import type { TaskWithRelations } from "@/src/lib/queries";
import {
    addAttachment,
    addSubtask,
    deleteTask,
    removeAttachment,
    setTaskDone,
    setTaskTags,
    updateTask,
} from "@/src/actions/task";
import { priorities } from "@/schema/createTask";
import { PRIORITY_META } from "@/src/lib/constants";
import { fromPickerDate, toPickerDate } from "@/src/lib/dates";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../ui/sheet";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Separator } from "../ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "../ui/alert-dialog";
import { toast } from "../ui/use-toast";
import { syncNotice } from "./syncNotice";
import { useApp } from "../app/AppProvider";
import DueDatePicker from "./DueDatePicker";
import TagInput from "./TagInput";
import { CollectionDot } from "./TaskBits";
import { providerInfo } from "@/src/lib/integrations/providers";
import { play, type SoundName } from "@/src/lib/sounds";
import { SavingRing } from "./TaskRow";

function Spin({ className = "" }: { className?: string }) {
    return <ReloadIcon className={`h-3 w-3 animate-spin text-orange-500 ${className}`} aria-label="Saving" />;
}

function FieldLabel({ children, busy, htmlFor }: { children: string; busy: boolean; htmlFor?: string }) {
    return (
        <Label htmlFor={htmlFor} className="flex items-center gap-1.5">
            {children}
            {busy && <Spin />}
        </Label>
    );
}

export default function TaskDetailSheet({
    task,
    onOpenChange,
}: {
    task: TaskWithRelations | null;
    onOpenChange: (open: boolean) => void;
}) {
    return (
        <Sheet open={!!task} onOpenChange={onOpenChange}>
            <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
                {task && <TaskDetail key={task.id} task={task} onClose={() => onOpenChange(false)} />}
            </SheetContent>
        </Sheet>
    );
}

function TaskDetail({ task, onClose }: { task: TaskWithRelations; onClose: () => void }) {
    const router = useRouter();
    const { collections, tags: allTags, timezone, writable } = useApp();
    const synced = !!task.externalSource && writable.includes(task.externalSource);
    const sourceName = providerInfo(task.externalSource)?.name ?? "another app";
    const [pending, startTransition] = useTransition();
    const [title, setTitle] = useState(task.content);
    const [notes, setNotes] = useState(task.description ?? "");
    const [newSubtask, setNewSubtask] = useState("");
    const [link, setLink] = useState("");

    useEffect(() => setTitle(task.content), [task.content]);
    useEffect(() => setNotes(task.description ?? ""), [task.description]);

    const [busy, setBusy] = useState<Set<string>>(() => new Set());
    const isBusy = (key: string) => busy.has(key);
    const saving = pending || busy.size > 0;

    const run = (fn: () => Promise<unknown>, opts: { success?: string; key?: string; sound?: SoundName } = {}) => {
        const key = opts.key ?? "task";
        if (opts.sound) play(opts.sound);
        setBusy((b) => new Set(b).add(key));
        startTransition(async () => {
            try {
                const result = await fn();
                const failed = syncNotice(result);
                if (opts.success && !failed && !(result as { warning?: string } | undefined)?.warning) toast({ title: opts.success, duration: 1500 });
                router.refresh();
            } catch (e) {
                play("error");
                toast({ title: "Something went wrong", description: e instanceof Error ? e.message : undefined, variant: "destructive" });
            } finally {
                setBusy((b) => {
                    const next = new Set(b);
                    next.delete(key);
                    return next;
                });
            }
        });
    };

    const saveTitle = () => {
        const t = title.trim();
        if (t.length < 2) return setTitle(task.content);
        if (t !== task.content) run(() => updateTask({ id: task.id, content: t }), { key: "title" });
    };
    const saveNotes = () => {
        if (notes !== (task.description ?? "")) run(() => updateTask({ id: task.id, description: notes }), { key: "notes" });
    };

    return (
        <div className="flex flex-col gap-5 pb-6">
            <SheetHeader className="text-left">
                <SheetTitle className="sr-only">Task details</SheetTitle>
                <SheetDescription className="sr-only">Edit the task, its subtasks, tags and links.</SheetDescription>
                <div className="flex items-start gap-3 pr-6">
                    <span className="relative mt-2 flex">
                    <Checkbox
                        className="h-5 w-5 rounded-full"
                        disabled={isBusy("done")}
                        checked={task.done}
                        onCheckedChange={(c) => run(() => setTaskDone(task.id, c === true), { success: c ? "Task completed" : "Task reopened", key: "done", sound: c ? "complete" : "undo" })}
                        aria-label="Done"
                    />
                    {isBusy("done") && <SavingRing />}
                    </span>
                    <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onBlur={saveTitle}
                        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                        className="border-none px-1 text-lg font-semibold shadow-none focus-visible:ring-1"
                        aria-label="Title"
                    />
                </div>
                <div className="flex h-4 items-center gap-1.5 pl-8 text-xs text-neutral-500" aria-live="polite">
                    {saving && (
                        <>
                            <Spin />
                            {task.externalSource && synced ? `Saving to TaskTrove and ${sourceName}…` : "Saving…"}
                        </>
                    )}
                </div>
            </SheetHeader>

            {task.externalSource && (
                <div className="rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
                    {synced
                        ? `Synced with ${sourceName}. Changes you make here are saved there too.`
                        : `Imported from ${sourceName} as read-only. Edits stay in TaskTrove. Reconnect ${sourceName} on the Integrations page to send changes back.`}
                    {task.externalUrl && (
                        <>
                            {" "}
                            <a href={task.externalUrl} target="_blank" rel="noopener noreferrer" className="font-medium underline">
                                Open in {providerInfo(task.externalSource)?.name ?? "original app"}
                            </a>
                        </>
                    )}
                </div>
            )}

            <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                    <FieldLabel busy={isBusy("collection")}>Collection</FieldLabel>
                    <Select
                        value={String(task.collectionId)}
                        onValueChange={(v) => run(() => updateTask({ id: task.id, collectionId: Number(v) }), { key: "collection" })}
                    >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {collections.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                    <span className="flex items-center gap-2"><CollectionDot color={c.color} />{c.name}</span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid gap-1.5">
                    <FieldLabel busy={isBusy("priority")}>Priority</FieldLabel>
                    <Select
                        value={task.priority}
                        onValueChange={(v) => run(() => updateTask({ id: task.id, priority: v as (typeof priorities)[number] }), { key: "priority" })}
                    >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {priorities.map((p) => (
                                <SelectItem key={p} value={p}>{PRIORITY_META[p].label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid gap-1.5">
                <FieldLabel busy={isBusy("due")}>Due date</FieldLabel>
                <DueDatePicker
                    value={task.expiresAt ? toPickerDate(task.expiresAt, timezone) : undefined}
                    onChange={(d) => run(() => updateTask({ id: task.id, expiresAt: d ? fromPickerDate(d, timezone) : null }), { key: "due" })}
                />
            </div>

            <div className="grid gap-1.5">
                <FieldLabel htmlFor="task-notes" busy={isBusy("notes")}>Notes</FieldLabel>
                <Textarea id="task-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={saveNotes} placeholder="Add details…" />
            </div>

            <div className="grid gap-1.5">
                <FieldLabel busy={isBusy("tags")}>Tags</FieldLabel>
                <TagInput
                    value={task.tags.map((t) => t.name)}
                    onChange={(next) => run(() => setTaskTags(task.id, next), { key: "tags" })}
                    suggestions={allTags}
                />
            </div>

            <Separator />

            <section className="grid gap-2">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Subtasks</h3>
                    {task.subtasks.length > 0 && (
                        <span className="text-xs text-neutral-500">
                            {task.subtasks.filter((s) => s.done).length} of {task.subtasks.length} done
                        </span>
                    )}
                </div>
                <ul className="grid gap-1">
                    {task.subtasks.map((s) => (
                        <li key={s.id} className="group flex items-center gap-2 rounded px-1 py-1 hover:bg-neutral-50 dark:hover:bg-neutral-900">
                            <span className="relative flex">
                            <Checkbox
                                checked={s.done}
                                disabled={isBusy(`sub-${s.id}`)}
                                onCheckedChange={(c) => run(() => setTaskDone(s.id, c === true), { key: `sub-${s.id}`, sound: c ? "complete" : "undo" })}
                                aria-label={`Subtask ${s.content}`}
                            />
                            {isBusy(`sub-${s.id}`) && <SavingRing className="rounded-sm" />}
                            </span>
                            <span className={s.done ? "flex-1 text-sm text-neutral-500 line-through" : "flex-1 text-sm"}>{s.content}</span>
                            <button
                                className="text-neutral-400 opacity-0 hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
                                onClick={() => run(() => deleteTask(s.id), { key: `del-${s.id}`, sound: "delete" })}
                                aria-label={`Delete subtask ${s.content}`}
                                disabled={isBusy(`del-${s.id}`)}
                            >
                                {isBusy(`del-${s.id}`) ? <Spin /> : <Cross2Icon />}
                            </button>
                        </li>
                    ))}
                </ul>
                <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        const v = newSubtask.trim();
                        if (!v) return;
                        setNewSubtask("");
                        run(() => addSubtask(task.id, v), { key: "add-sub", sound: "add" });
                    }}
                >
                    <Input value={newSubtask} onChange={(e) => setNewSubtask(e.target.value)} placeholder="Add a subtask" className="h-8" />
                    <Button type="submit" size="sm" variant="outline" disabled={!newSubtask.trim() || isBusy("add-sub")}>{isBusy("add-sub") ? <Spin /> : <PlusIcon />}</Button>
                </form>
            </section>

            <section className="grid gap-2">
                <h3 className="text-sm font-semibold">Links</h3>
                <ul className="grid gap-1">
                    {task.attachments.map((a) => (
                        <li key={a.id} className="group flex items-center gap-2 text-sm">
                            <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                            <a href={a.url} target="_blank" rel="noopener noreferrer" className="flex-1 truncate text-sky-700 hover:underline dark:text-sky-400">
                                {a.fileName}
                            </a>
                            <button
                                className="text-neutral-400 opacity-0 hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
                                onClick={() => run(() => removeAttachment(a.id), { key: `link-${a.id}`, sound: "delete" })}
                                aria-label={`Remove link ${a.fileName}`}
                                disabled={isBusy(`link-${a.id}`)}
                            >
                                {isBusy(`link-${a.id}`) ? <Spin /> : <Cross2Icon />}
                            </button>
                        </li>
                    ))}
                </ul>
                <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        const url = link.trim();
                        if (!url) return;
                        setLink("");
                        run(() => addAttachment({ taskId: task.id, url: /^https?:\/\//i.test(url) ? url : `https://${url}` }), { key: "add-link", sound: "add" });
                    }}
                >
                    <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Paste a link (docs, tickets, files)" className="h-8" />
                    <Button type="submit" size="sm" variant="outline" disabled={!link.trim() || isBusy("add-link")}>{isBusy("add-link") ? <Spin /> : <PlusIcon />}</Button>
                </form>
            </section>

            <Separator />

            <div className="flex items-center justify-between text-xs text-neutral-500">
                <div className="grid gap-0.5">
                    <span>Created {moment(task.createdAt).tz(timezone).format("D MMM YYYY, HH:mm")}</span>
                    {task.completedAt && <span>Completed {moment(task.completedAt).tz(timezone).format("D MMM YYYY, HH:mm")}</span>}
                </div>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" disabled={pending}>
                            <TrashIcon className="mr-1" />Delete
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogTitle>Delete this task?</AlertDialogTitle>
                        <AlertDialogDescription>
                            &ldquo;{task.content}&rdquo; and its {task.subtasks.length} subtask(s) will be permanently removed.
                        </AlertDialogDescription>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                className="bg-red-600 text-white hover:bg-red-700"
                                onClick={() => {
                                    onClose();
                                    run(() => deleteTask(task.id), { success: "Task deleted", sound: "delete" });
                                }}
                            >
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
}
