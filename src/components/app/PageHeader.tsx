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
        <section className={cn("rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900/40", className)}>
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
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 px-6 py-12 text-center dark:border-neutral-800">
            <p className="font-medium">{title}</p>
            {description && <p className="mt-1 max-w-sm text-sm text-neutral-500">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
