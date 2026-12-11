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
        <nav className="flex flex-col gap-1">
            {APP_NAV.map((item) => {
                const Icon = icons[item.href];
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                            active
                                ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                                : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100"
                        )}
                    >
                        <Icon className="h-4 w-4" />
                        <span className="flex-1">{item.label}</span>
                        {item.href === "/tasks" && counts && counts.overdue > 0 && (
                            <span
                                className="rounded-full bg-red-600 px-1.5 text-[11px] font-semibold leading-5 text-white"
                                title={`${counts.overdue} overdue`}
                            >
                                {counts.overdue}
                            </span>
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}
