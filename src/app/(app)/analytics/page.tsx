import type { Metadata } from "next";
import Link from "next/link";
import { DownloadIcon } from "@radix-ui/react-icons";
import { requireUser } from "@/src/lib/session";
import { getAnalytics } from "@/src/lib/queries";
import { EmptyState, PageHeader, Panel } from "@/src/components/app/PageHeader";
import StatTile from "@/src/components/dashboard/StatTile";
import { CategoryBars, CreatedVsCompleted, PriorityBars } from "@/src/components/analytics/Charts";
import { CollectionDot } from "@/src/components/tasks/TaskBits";
import { cn } from "@/src/lib/utils";

export const metadata: Metadata = { title: "Analytics" };

const RANGES = [7, 30, 90, 365] as const;

function formatDuration(hours: number | null): string {
    if (hours === null) return "–";
    if (hours < 1) return `${Math.round(hours * 60)}m`;
    if (hours < 48) return `${hours.toFixed(1)}h`;
    return `${(hours / 24).toFixed(1)}d`;
}

export default async function AnalyticsPage({ searchParams }: { searchParams: { range?: string } }) {
    const user = await requireUser();
    const requested = Number(searchParams.range);
    const range = (RANGES as readonly number[]).includes(requested) ? requested : 30;
    const a = await getAnalytics(user.email, user.timezone, range);
    const { totals } = a;
    const hasAny = a.byCollection.length > 0;

    return (
        <>
            <PageHeader
                title="Analytics"
                description="How you plan, finish and follow through."
                actions={
                    <>
                        <div className="flex rounded-md border border-neutral-200 p-0.5 dark:border-neutral-800" role="tablist" aria-label="Date range">
                            {RANGES.map((r) => (
                                <Link
                                    key={r}
                                    href={`/analytics?range=${r}`}
                                    role="tab"
                                    aria-selected={r === range}
                                    className={cn(
                                        "rounded px-2.5 py-1 text-sm",
                                        r === range
                                            ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                                            : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900"
                                    )}
                                >
                                    {r === 365 ? "1y" : `${r}d`}
                                </Link>
                            ))}
                        </div>
                        <a
                            href="/api/export?format=csv"
                            className="inline-flex h-9 items-center gap-1 rounded-md border border-neutral-200 px-3 text-sm hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900"
                        >
                            <DownloadIcon />Export CSV
                        </a>
                    </>
                }
            />

            {!hasAny ? (
                <EmptyState title="No data yet" description="Create and complete a few tasks and your trends will show up here." />
            ) : (
                <div className="grid gap-6">
                    <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <StatTile label={`Completed · ${range}d`} value={totals.completed} hint={`${totals.created} created in the same period`} />
                        <StatTile
                            label="On-time rate"
                            value={totals.onTimeRate === null ? "–" : totals.onTimeRate}
                            suffix="%"
                            hint={totals.onTimeSample ? `of ${totals.onTimeSample} completed tasks with a due date` : "No dated tasks completed"}
                        />
                        <StatTile label="Avg. time to complete" value={formatDuration(totals.avgHours)} hint="From creation to done" />
                        <StatTile
                            label="Overdue now"
                            value={totals.overdueNow}
                            tone={totals.overdueNow > 0 ? "critical" : "default"}
                            href="/tasks?status=overdue"
                            hint={`${totals.openNow} open in total`}
                        />
                    </div>

                    <Panel title="Created vs completed">
                        <CreatedVsCompleted data={a.daily} />
                        <details className="mt-3 text-sm">
                            <summary className="cursor-pointer text-xs text-neutral-500">Show as table</summary>
                            <div className="mt-2 max-h-64 overflow-auto">
                                <table className="w-full text-xs tabular-nums">
                                    <thead className="sticky top-0 bg-white text-left text-neutral-500 dark:bg-neutral-950">
                                        <tr><th className="py-1 font-medium">Day</th><th className="py-1 text-right font-medium">Created</th><th className="py-1 text-right font-medium">Completed</th></tr>
                                    </thead>
                                    <tbody>
                                        {a.daily.filter((d) => d.created || d.completed).map((d) => (
                                            <tr key={d.date} className="border-t border-neutral-100 dark:border-neutral-900">
                                                <td className="py-1">{d.label}</td>
                                                <td className="py-1 text-right">{d.created}</td>
                                                <td className="py-1 text-right">{d.completed}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </details>
                    </Panel>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <Panel title={`Completions by weekday · ${range}d`}>
                            <CategoryBars data={a.byWeekday} dataKey="completed" categoryKey="day" name="Completed" />
                        </Panel>
                        <Panel title="Tasks by priority · all time">
                            <PriorityBars data={a.byPriority} />
                        </Panel>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <Panel title="Completion rate by collection · all time">
                            <CategoryBars data={a.byCollection} dataKey="rate" categoryKey="name" name="Completed" unit="%" domainMax={100} />
                        </Panel>
                        <Panel title="Collections">
                            <table className="w-full text-sm tabular-nums">
                                <thead className="text-left text-xs text-neutral-500">
                                    <tr>
                                        <th className="pb-2 font-medium">Collection</th>
                                        <th className="pb-2 text-right font-medium">Tasks</th>
                                        <th className="pb-2 text-right font-medium">Done</th>
                                        <th className="pb-2 text-right font-medium">Overdue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {a.byCollection.map((c) => (
                                        <tr key={c.name} className="border-t border-neutral-100 dark:border-neutral-900">
                                            <td className="py-1.5"><span className="flex items-center gap-2"><CollectionDot color={c.color} />{c.name}</span></td>
                                            <td className="py-1.5 text-right">{c.total}</td>
                                            <td className="py-1.5 text-right">{c.done}</td>
                                            <td className={cn("py-1.5 text-right", c.overdue > 0 && "font-medium text-red-600 dark:text-red-400")}>{c.overdue}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </Panel>
                    </div>

                    {a.topTags.length > 0 && (
                        <Panel title="Most used tags">
                            <CategoryBars data={a.topTags.map((t) => ({ name: `#${t.name}`, count: t.count }))} dataKey="count" categoryKey="name" name="Tasks" />
                        </Panel>
                    )}
                </div>
            )}
        </>
    );
}
