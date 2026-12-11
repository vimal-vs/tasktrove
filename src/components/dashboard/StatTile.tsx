import Link from "next/link";
import { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

/** Hero-number tile. Status color is used only when it means something (e.g. overdue > 0), always with a label. */
export default function StatTile({
    label,
    value,
    hint,
    href,
    tone = "default",
    icon,
}: {
    label: string;
    value: ReactNode;
    hint?: ReactNode;
    href?: string;
    tone?: "default" | "critical" | "good";
    icon?: ReactNode;
}) {
    const body = (
        <div
            className={cn(
                "h-full rounded-lg border bg-white p-4 transition-colors dark:bg-neutral-900/40",
                tone === "critical" ? "border-red-200 dark:border-red-900/60" : "border-neutral-200 dark:border-neutral-800",
                href && "hover:border-neutral-400 dark:hover:border-neutral-600"
            )}
        >
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                {icon}
                {label}
            </div>
            <div
                className={cn(
                    "mt-2 text-3xl font-semibold tabular-nums tracking-tight",
                    tone === "critical" && "text-red-600 dark:text-red-400",
                    tone === "good" && "text-emerald-700 dark:text-emerald-400"
                )}
            >
                {value}
            </div>
            {hint && <div className="mt-1 text-xs text-neutral-500">{hint}</div>}
        </div>
    );
    return href ? <Link href={href} className="block">{body}</Link> : body;
}
