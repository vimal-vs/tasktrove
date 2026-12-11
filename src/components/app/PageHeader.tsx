import { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
                {description && <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{description}</p>}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
    );
}

export function Panel({ title, action, children, className }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={cn("rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm shadow-neutral-900/[0.03] transition-colors dark:border-neutral-800 dark:bg-neutral-900", className)}>
            {(title || action) && (
                <div className="mb-3 flex items-center justify-between gap-2">
                    {title && <h2 className="text-sm font-semibold">{title}</h2>}
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white/50 px-6 py-12 text-center motion-safe:animate-fade-up dark:border-neutral-800 dark:bg-neutral-900/30">
            <div
                className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-red-100 text-2xl motion-safe:animate-scale-in dark:from-orange-950 dark:to-red-950"
                aria-hidden
            >
                ✨
            </div>
            <p className="font-medium">{title}</p>
            {description && <p className="mt-1 max-w-sm text-sm text-neutral-500">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
