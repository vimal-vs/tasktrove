"use client";

import { useState } from "react";
import { PlusIcon } from "@radix-ui/react-icons";
import type { TaskWithRelations } from "@/src/lib/queries";
import { cn } from "@/src/lib/utils";
import { useApp } from "../app/AppProvider";
import TaskDetailSheet from "./TaskDetailSheet";
import { collectionDotClass } from "./TaskBits";
import { providerInfo } from "@/src/lib/integrations/providers";

export interface GridDay {
    key: string;
    day: number;
    inMonth: boolean;
    isToday: boolean;
    isPast: boolean;
    start: string;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_VISIBLE = 3;

export default function MonthGrid({ days, tasksByDay }: { days: GridDay[]; tasksByDay: Record<string, TaskWithRelations[]> }) {
    const { openNewTask } = useApp();
    const [openId, setOpenId] = useState<number | null>(null);
    const [expanded, setExpanded] = useState<string | null>(null);
    const all = Object.values(tasksByDay).flat();
    const openTask = all.find((t) => t.id === openId) ?? null;

    return (
        <>
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <div className="grid grid-cols-7 border-b border-neutral-200 text-center text-xs font-medium text-neutral-500 dark:border-neutral-800">
                    {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
                </div>
                <div className="grid grid-cols-7">
                    {days.map((d, i) => {
                        const tasks = tasksByDay[d.key] ?? [];
                        const showAll = expanded === d.key;
                        const visible = showAll ? tasks : tasks.slice(0, MAX_VISIBLE);
                        return (
                            <div
                                key={d.key}
                                className={cn(
                                    "group relative min-h-[96px] border-neutral-100 p-1.5 dark:border-neutral-900 md:min-h-[120px]",
                                    i % 7 !== 6 && "border-r",
                                    i < days.length - 7 && "border-b",
                                    !d.inMonth && "bg-neutral-50/60 dark:bg-neutral-950/60"
                                )}
                            >
                                <div className="mb-1 flex items-center justify-between">
                                    <span
                                        className={cn(
                                            "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs tabular-nums",
                                            d.isToday ? "bg-orange-600 font-semibold text-white" : d.inMonth ? "text-neutral-700 dark:text-neutral-300" : "text-neutral-400"
                                        )}
                                    >
                                        {d.day}
                                    </span>
                                    {!d.isPast && (
                                        <button
                                            onClick={() => openNewTask({ expiresAt: new Date(d.start) })}
                                            className="rounded p-0.5 text-neutral-400 opacity-0 hover:bg-neutral-100 hover:text-neutral-900 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-neutral-800 dark:hover:text-white"
                                            aria-label={`Add task on ${d.key}`}
                                        >
                                            <PlusIcon className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </div>
                                <div className="grid gap-0.5">
                                    {visible.map((t) => (
                                        <button
                                            key={t.id}
                                            onClick={() => setOpenId(t.id)}
                                            title={t.content}
                                            className={cn(
                                                "flex items-center gap-1 truncate rounded px-1 py-0.5 text-left text-[11px] leading-4 hover:bg-neutral-100 dark:hover:bg-neutral-800",
                                                t.done && "text-neutral-400 line-through",
                                                !t.done && d.isPast && "text-red-600 dark:text-red-400"
                                            )}
                                        >
                                            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", collectionDotClass(t.Collection.color))} aria-hidden />
                                            <span className="truncate">{t.content}</span>
                                            {t.externalSource && providerInfo(t.externalSource) && (
                                                <span
                                                    className={cn(
                                                        "ml-auto hidden shrink-0 rounded px-1 text-[9px] font-semibold leading-[14px] ring-1 ring-inset lg:inline",
                                                        providerInfo(t.externalSource)!.badgeClass
                                                    )}
                                                    title={`From ${providerInfo(t.externalSource)!.name}`}
                                                >
                                                    {providerInfo(t.externalSource)!.shortName}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                    {tasks.length > MAX_VISIBLE && (
                                        <button
                                            onClick={() => setExpanded(showAll ? null : d.key)}
                                            className="px-1 text-left text-[11px] text-neutral-500 hover:underline"
                                        >
                                            {showAll ? "Show less" : `+${tasks.length - MAX_VISIBLE} more`}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            <TaskDetailSheet task={openTask} onOpenChange={(o) => !o && setOpenId(null)} />
        </>
    );
}
