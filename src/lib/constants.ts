export enum CollectionColors {
    sunset = "bg-gradient-to-r from-red-500 to-orange-500",
    poppy = "bg-gradient-to-r from-rose-400 to-red-500",
    rosebud = "bg-gradient-to-r from-violet-500 to-purple-500",
    snowflake = "bg-gradient-to-r from-teal-400 to-blue-400",
    candy = "bg-gradient-to-r from-yellow-400 via-pink-500 to-red-500",
    firtree = "bg-gradient-to-r from-emerald-500 to-emerald-900",
    metal = "bg-gradient-to-r from-slate-500 to-slate-800",
    powder = "bg-gradient-to-r from-pink-300 to-purple-400",
}

export type CollectionColor = keyof typeof CollectionColors;

export function collectionGradient(color: string): string {
    return CollectionColors[color as CollectionColor] ?? CollectionColors.metal;
}

export const PRIORITY_META = {
    HIGH: { label: "High", className: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300", rank: 0 },
    MEDIUM: { label: "Medium", className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300", rank: 1 },
    LOW: { label: "Low", className: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300", rank: 2 },
} as const;

export const APP_NAV = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/tasks", label: "Tasks" },
    { href: "/collections", label: "Collections" },
    { href: "/calendar", label: "Calendar" },
    { href: "/analytics", label: "Analytics" },
    { href: "/integrations", label: "Integrations" },
    { href: "/settings", label: "Settings" },
] as const;
