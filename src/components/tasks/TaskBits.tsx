"use client";

import { ClockIcon } from "@radix-ui/react-icons";
import { PRIORITY_META } from "@/src/lib/constants";
import { dueState, formatDue } from "@/src/lib/dates";
import { cn } from "@/src/lib/utils";
import { useApp } from "../app/AppProvider";

export function PriorityBadge({ priority, className }: { priority: keyof typeof PRIORITY_META; className?: string }) {
    const meta = PRIORITY_META[priority];
    return (
        <span className={cn("inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium", meta.className, className)}>
            {meta.label}
        </span>
    );
}

const dueClass = {
    overdue: "text-red-600 dark:text-red-400 font-medium",
    today: "text-orange-600 dark:text-orange-400 font-medium",
    tomorrow: "text-amber-700 dark:text-amber-400",
    soon: "text-neutral-600 dark:text-neutral-400",
    later: "text-neutral-500 dark:text-neutral-500",
} as const;

export function DueLabel({ date, done, className }: { date: Date | null; done?: boolean; className?: string }) {
    const { timezone } = useApp();
    if (!date) return null;
    const state = dueState(date, timezone);
    return (
        <span
            className={cn("inline-flex items-center gap-1 text-xs", done ? "text-neutral-500" : dueClass[state], className)}
            suppressHydrationWarning
        >
            <ClockIcon className="h-3 w-3" />
            {!done && state === "overdue" ? `Overdue · ${formatDue(date, timezone)}` : formatDue(date, timezone)}
        </span>
    );
}

export function TagChip({ name, onRemove, className }: { name: string; onRemove?: () => void; className?: string }) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[11px] text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
                className
            )}
        >
            #{name}
            {onRemove && (
                <button type="button" onClick={onRemove} className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white" aria-label={`Remove tag ${name}`}>
                    ×
                </button>
            )}
        </span>
    );
}

export function CollectionDot({ color, className }: { color: string; className?: string }) {
    return <span className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full", collectionDotClass(color), className)} aria-hidden />;
}

// Solid swatches matching each collection gradient (gradients are too busy at dot size).
const dot: Record<string, string> = {
    sunset: "bg-orange-500",
    poppy: "bg-rose-500",
    rosebud: "bg-violet-500",
    snowflake: "bg-sky-400",
    candy: "bg-pink-500",
    firtree: "bg-emerald-600",
    metal: "bg-slate-500",
    powder: "bg-purple-300",
};

export function collectionDotClass(color: string): string {
    return dot[color] ?? "bg-neutral-400";
}
