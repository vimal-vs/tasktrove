import Link from "next/link";
import { PlusIcon } from "@radix-ui/react-icons";
import { providerInfo } from "@/src/lib/integrations/providers";
import { cn } from "@/src/lib/utils";

const kbd = "inline-flex h-5 min-w-5 items-center justify-center whitespace-nowrap rounded border border-neutral-200 bg-white px-1 font-sans text-[10px] font-medium text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300";

export default function SidebarFooter({ integrations }: { integrations: { provider: string; status: string }[] }) {
    const apps = integrations.filter((i) => providerInfo(i.provider));
    return (
        <div className="shrink-0 border-t border-neutral-200/80 p-3 dark:border-neutral-800/80">
            <Link
                href="/integrations"
                className="block rounded-lg p-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800/60"
                aria-label="Connected apps, open Integrations"
            >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Connected apps</span>
                {apps.length ? (
                    <ul className="mt-2 grid gap-1.5">
                        {apps.map((a) => {
                            const ok = a.status === "ACTIVE";
                            return (
                                <li key={a.provider} className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
                                    <span className="relative flex h-2 w-2">
                                        {ok && <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping [animation-duration:2.5s]" />}
                                        <span className={cn("relative inline-flex h-2 w-2 rounded-full", ok ? "bg-emerald-500" : "bg-red-500")} />
                                    </span>
                                    <span className="flex-1 truncate">{providerInfo(a.provider)!.name}</span>
                                    {!ok && <span className="text-[10px] font-medium text-red-600 dark:text-red-400">Needs attention</span>}
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <span className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                        <PlusIcon /> Connect Google, Microsoft or Notion
                    </span>
                )}
            </Link>
            <div className="mt-2 flex items-center justify-between px-2 text-[11px] text-neutral-500">
                <span className="flex items-center gap-1.5">
                    <kbd className={kbd}>N</kbd> New task
                </span>
                <span className="flex items-center gap-1.5">
                    <kbd className={kbd}>Ctrl K</kbd> Search
                </span>
            </div>
        </div>
    );
}
