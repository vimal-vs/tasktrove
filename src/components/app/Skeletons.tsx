import { Skeleton } from "../ui/skeleton";

function HeaderSkeleton({ action = true }: { action?: boolean }) {
    return (
        <div className="mb-6 flex items-end justify-between gap-4">
            <div className="grid gap-2">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-4 w-72" />
            </div>
            {action && <Skeleton className="h-9 w-28" />}
        </div>
    );
}

function PanelSkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
    return (
        <div className={`rounded-lg border border-neutral-200 p-4 dark:border-neutral-800 ${className ?? ""}`}>
            <Skeleton className="mb-4 h-4 w-32" />
            <div className="grid gap-3">
                {Array.from({ length: rows }, (_, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-[18px] w-[18px] rounded-full" />
                        <div className="grid flex-1 gap-1.5">
                            <Skeleton className="h-4" style={{ width: `${70 - i * 9}%` }} />
                            <Skeleton className="h-3 w-24" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function DashboardSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading">
            <HeaderSkeleton />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
                {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="mt-3 h-8 w-14" />
                        <Skeleton className="mt-2 h-3 w-24" />
                    </div>
                ))}
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <PanelSkeleton rows={5} className="lg:col-span-2" />
                <div className="grid gap-6">
                    <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                        <Skeleton className="mb-4 h-4 w-40" />
                        <div className="flex h-32 items-end gap-1.5">
                            {[40, 65, 30, 80, 55, 90, 45, 70, 35, 60, 85, 50, 75, 95].map((h, i) => (
                                <Skeleton key={i} className="flex-1 rounded-b-none" style={{ height: `${h}%` }} />
                            ))}
                        </div>
                    </div>
                    <PanelSkeleton rows={3} />
                </div>
            </div>
        </div>
    );
}

export function ListSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading">
            <HeaderSkeleton />
            <div className="mb-4 flex gap-2">
                {[48, 52, 80, 64, 76, 36].map((w, i) => (
                    <Skeleton key={i} className="h-7 rounded-full" style={{ width: w }} />
                ))}
            </div>
            <div className="mb-4 flex gap-2">
                <Skeleton className="h-9 flex-1" />
                <Skeleton className="h-9 w-40" />
                <Skeleton className="h-9 w-32" />
            </div>
            <PanelSkeleton rows={8} />
        </div>
    );
}

export function GridSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading">
            <HeaderSkeleton />
            <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800">
                {Array.from({ length: 35 }, (_, i) => (
                    <div key={i} className="h-24 p-2 md:h-28">
                        <Skeleton className="h-5 w-5 rounded-full" />
                        {i % 3 === 0 && <Skeleton className="mt-2 h-3 w-4/5" />}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function ChartsSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading">
            <HeaderSkeleton />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="mt-3 h-8 w-16" />
                    </div>
                ))}
            </div>
            <div className="mt-6 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                <Skeleton className="mb-4 h-4 w-44" />
                <Skeleton className="h-64" />
            </div>
        </div>
    );
}

export function CardsSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading">
            <HeaderSkeleton />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800">
                        <Skeleton className="h-11 rounded-none" />
                        <div className="grid gap-3 p-4">
                            <Skeleton className="h-7 w-16" />
                            <Skeleton className="h-1.5" />
                            <Skeleton className="h-8" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
