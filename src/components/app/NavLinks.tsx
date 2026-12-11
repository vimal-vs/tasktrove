"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChartIcon,
    CalendarIcon,
    CheckboxIcon,
    DashboardIcon,
    GearIcon,
    MixIcon,
    StackIcon,
} from "@radix-ui/react-icons";
import { APP_NAV } from "@/src/lib/constants";
import { cn } from "@/src/lib/utils";

const icons: Record<(typeof APP_NAV)[number]["href"], React.ComponentType<{ className?: string }>> = {
    "/dashboard": DashboardIcon,
    "/tasks": CheckboxIcon,
    "/collections": StackIcon,
    "/calendar": CalendarIcon,
    "/analytics": BarChartIcon,
    "/integrations": MixIcon,
    "/settings": GearIcon,
};

export default function NavLinks({ onNavigate, counts }: { onNavigate?: () => void; counts?: { overdue: number } }) {
    const pathname = usePathname();
    return (
        <nav className="flex flex-col gap-0.5" aria-label="Main">
            <span className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Workspace</span>
            {APP_NAV.map((item) => {
                const Icon = icons[item.href];
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                    <div key={item.href} className="contents">
                    {item.href === "/integrations" && (
                        <span className="px-3 pb-1.5 pt-5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Connect</span>
                    )}
                    <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                            active
                                ? "bg-white text-neutral-900 shadow-sm ring-1 ring-neutral-200/80 dark:bg-white/[0.06] dark:text-white dark:shadow-none dark:ring-white/[0.06]"
                                : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-100"
                        )}
                    >
                        {active && (
                            <span
                                className="absolute -left-3 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-orange-400 to-red-500 motion-safe:animate-fade-in"
                                aria-hidden
                            />
                        )}
                        <Icon className={cn("h-4 w-4 transition-transform duration-200 group-hover:scale-110", active && "text-orange-500")} />
                        <span className="flex-1">{item.label}</span>
                        {item.href === "/tasks" && counts && counts.overdue > 0 && (
                            <span
                                className="rounded-full bg-red-600 px-1.5 text-[11px] font-semibold leading-5 text-white shadow-sm shadow-red-500/40 motion-safe:animate-pop"
                                title={`${counts.overdue} overdue`}
                            >
                                {counts.overdue}
                            </span>
                        )}
                    </Link>
                    </div>
                );
            })}
        </nav>
    );
}
