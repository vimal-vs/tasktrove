"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckboxIcon, Link2Icon, TextAlignLeftIcon } from "@radix-ui/react-icons";
import type { TaskWithRelations } from "@/src/lib/queries";
import { setTaskDone } from "@/src/actions/task";
import { cn } from "@/src/lib/utils";
import { Checkbox } from "../ui/checkbox";
import { toast } from "../ui/use-toast";
import { CollectionDot, DueLabel, PriorityBadge, TagChip } from "./TaskBits";
import { SourceBadge } from "../integrations/SourceBadge";

export default function TaskRow({
    task,
    onOpen,
    showCollection = true,
    compact = false,
}: {
    task: TaskWithRelations;
    onOpen?: (id: number) => void;
    showCollection?: boolean;
    compact?: boolean;
}) {
    const router = useRouter();
    const [, startTransition] = useTransition();
    const [done, setDone] = useState(task.done);
    useEffect(() => setDone(task.done), [task.done]);
    const subDone = task.subtasks.filter((s) => s.done).length;

    const toggle = (checked: boolean) =>
        startTransition(async () => {
            setDone(checked);
            try {
                await setTaskDone(task.id, checked);
                if (checked) toast({ title: "Task completed", description: task.content, duration: 2000 });
                router.refresh();
            } catch {
                setDone(!checked);
                toast({ title: "Couldn't update the task", variant: "destructive" });
            }
        });

    return (
        <div
            className={cn(
                "group flex items-start gap-3 rounded-md px-3 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900",
                compact ? "py-2" : "py-3"
            )}
        >
            <Checkbox
                className="mt-0.5 h-[18px] w-[18px] rounded-full"
                checked={done}
                onCheckedChange={(c) => toggle(c === true)}
                aria-label={done ? `Mark "${task.content}" as not done` : `Mark "${task.content}" as done`}
            />
            <button
                type="button"
                onClick={() => onOpen?.(task.id)}
                className="min-w-0 flex-1 text-left"
                disabled={!onOpen}
            >
                <div className="flex items-start gap-2">
                    <span className={cn("text-sm font-medium leading-5", done && "text-neutral-500 line-through")}>{task.content}</span>
                    <SourceBadge source={task.externalSource} className="mt-0.5" />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
                    {task.priority !== "MEDIUM" && <PriorityBadge priority={task.priority} />}
                    <DueLabel date={task.expiresAt} done={done} />
                    {showCollection && (
                        <span className="inline-flex items-center gap-1.5">
                            <CollectionDot color={task.Collection.color} />
                            {task.Collection.name}
                        </span>
                    )}
                    {task.subtasks.length > 0 && (
                        <span className="inline-flex items-center gap-1" title="Subtasks">
                            <CheckboxIcon className="h-3 w-3" />
                            {subDone}/{task.subtasks.length}
                        </span>
                    )}
                    {!compact && task.description && <TextAlignLeftIcon className="h-3 w-3" aria-label="Has notes" />}
                    {!compact && task.attachments.length > 0 && (
                        <span className="inline-flex items-center gap-1"><Link2Icon className="h-3 w-3" />{task.attachments.length}</span>
                    )}
                    {!compact && task.tags.map((t) => <TagChip key={t.id} name={t.name} />)}
                </div>
            </button>
        </div>
    );
}
