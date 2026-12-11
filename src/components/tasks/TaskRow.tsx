"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckboxIcon, Link2Icon, TextAlignLeftIcon } from "@radix-ui/react-icons";
import type { TaskWithRelations } from "@/src/lib/queries";
import { setTaskDone } from "@/src/actions/task";
import { cn } from "@/src/lib/utils";
import { Checkbox } from "../ui/checkbox";
import { toast } from "../ui/use-toast";
import { syncNotice } from "./syncNotice";
import { CollectionDot, DueLabel, PriorityBadge, TagChip } from "./TaskBits";
import { SourceBadge } from "../integrations/SourceBadge";
import { Burst } from "../app/Motion";
import { play } from "@/src/lib/sounds";

export function SavingRing({ className }: { className?: string }) {
    return (
        <span
            aria-hidden
            className={cn(
                "pointer-events-none absolute -inset-[3px] animate-spin rounded-full border-2 border-transparent border-t-orange-500 border-r-orange-500/40",
                className
            )}
        />
    );
}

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
    const [saving, startTransition] = useTransition();
    const [done, setDone] = useState(task.done);
    const [celebrate, setCelebrate] = useState(0);
    useEffect(() => setDone(task.done), [task.done]);
    const subDone = task.subtasks.filter((s) => s.done).length;

    const toggle = (checked: boolean) =>
        startTransition(async () => {
            setDone(checked);
            play(checked ? "complete" : "undo");
            if (checked) setCelebrate((n) => n + 1);
            try {
                const result = await setTaskDone(task.id, checked);
                if (result.warning) syncNotice(result);
                else if (checked) toast({ title: "Nice, task completed 🎉", description: task.content, duration: 2000 });
                setTimeout(() => router.refresh(), checked ? 650 : 0);
            } catch {
                setDone(!checked);
                play("error");
                toast({ title: "Couldn't update the task", variant: "destructive" });
            }
        });

    return (
        <div
            className={cn(
                "group flex items-start gap-3 rounded-lg px-3 transition-all duration-300 hover:bg-orange-50/60 dark:hover:bg-neutral-800/50",
                done && !task.done && "opacity-60",
                compact ? "py-2" : "py-3"
            )}
        >
            <span className="relative mt-0.5 flex">
                {celebrate > 0 && <Burst key={celebrate} />}
                <Checkbox
                    className="h-[18px] w-[18px] rounded-full disabled:cursor-wait disabled:opacity-90"
                    checked={done}
                    disabled={saving}
                    onCheckedChange={(c) => toggle(c === true)}
                    aria-label={done ? `Mark "${task.content}" as not done` : `Mark "${task.content}" as done`}
                    aria-busy={saving}
                />
                {saving && <SavingRing />}
            </span>
            <button
                type="button"
                onClick={() => onOpen?.(task.id)}
                className="min-w-0 flex-1 text-left"
                disabled={!onOpen}
            >
                <div className="flex items-start gap-2">
                    <span
                        className={cn(
                            "text-sm font-medium leading-5 decoration-orange-500/70 decoration-2 transition-colors duration-300",
                            done && "text-neutral-500 line-through"
                        )}
                    >
                        {task.content}
                    </span>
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
