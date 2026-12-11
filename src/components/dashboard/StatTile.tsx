import Link from "next/link";
import { ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { CountUp } from "../app/Motion";

export default function StatTile({
    label,
    value,
    suffix,
    hint,
    href,
    tone = "default",
    icon,
}: {
    label: string;
    value: number | string;
    suffix?: string;
    hint?: ReactNode;
    href?: string;
    tone?: "default" | "critical" | "good";
    icon?: ReactNode;
}) {
    const body = (
        <div
            className={cn(
                "group relative h-full overflow-hidden rounded-2xl border bg-white p-4 dark:bg-neutral-900",
                tone === "critical" ? "border-red-200 dark:border-red-900/60" : "border-neutral-200 dark:border-neutral-800",
                href && "card-lift hover:border-orange-300 dark:hover:border-orange-900"
            )}
        >
            {tone === "critical" && <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-red-500 to-orange-500" aria-hidden />}
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                <span className={cn("transition-colors", href && "group-hover:text-orange-500")}>{icon}</span>
                {label}
            </div>
            <div
                className={cn(
                    "mt-2 text-3xl font-semibold tracking-tight",
                    tone === "critical" && "text-red-600 dark:text-red-400",
                    tone === "good" && "text-emerald-700 dark:text-emerald-400"
                )}
            >
                {typeof value === "number" ? <CountUp value={value} suffix={suffix} /> : value}
            </div>
            {hint && <div className="mt-1 text-xs text-neutral-500">{hint}</div>}
        </div>
    );
    return href ? <Link href={href} className="block h-full">{body}</Link> : body;
}
