import Link from "next/link";
import { PROVIDERS, providerInfo } from "@/src/lib/integrations/providers";
import { cn } from "@/src/lib/utils";

export interface SourceChip {
    key: string | null;
    count: number;
}

export function orderSources(keys: Iterable<string | null | undefined>): string[] {
    return Array.from(new Set(Array.from(keys).filter((k): k is string => !!k && !!providerInfo(k)))).sort(
        (a, b) => PROVIDERS.findIndex((p) => p.key === a) - PROVIDERS.findIndex((p) => p.key === b)
    );
}

export default function SourceChips({ chips, active, hrefFor }: { chips: SourceChip[]; active: string | null; hrefFor: (key: string | null) => string }) {
    return (
        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by source">
            {chips.map((c) => {
                const on = c.key === active;
                const info = c.key && c.key !== "local" ? providerInfo(c.key) : null;
                return (
                    <Link
                        key={c.key ?? "all"}
                        href={hrefFor(c.key)}
                        aria-current={on ? "true" : undefined}
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                            on
                                ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                                : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-100"
                        )}
                    >
                        {c.key === "local" && <span className="h-2 w-2 rounded-full bg-gradient-to-br from-orange-400 to-red-500" aria-hidden />}
                        {info && <span className={cn("h-2 w-2 rounded-full", SOURCE_DOT[info.key] ?? "bg-neutral-400")} aria-hidden />}
                        {c.key === null ? "All" : c.key === "local" ? "TaskTrove" : info!.name}
                        <span className={cn("tabular-nums", on ? "opacity-70" : "text-neutral-400 dark:text-neutral-500")}>{c.count}</span>
                    </Link>
                );
            })}
        </div>
    );
}

export const SOURCE_DOT: Record<string, string> = {
    google_tasks: "bg-sky-500",
    microsoft_todo: "bg-blue-600",
    notion: "bg-neutral-500",
    todoist: "bg-red-500",
    github: "bg-neutral-500",
    ical: "bg-emerald-500",
};
