import type { Metadata } from "next";
import Link from "next/link";
import moment from "moment-timezone";
import {
    CheckCircledIcon,
    ClockIcon,
    ExclamationTriangleIcon,
    LightningBoltIcon,
    ListBulletIcon,
} from "@radix-ui/react-icons";
import { requireUser } from "@/src/lib/session";
import { getDashboardData } from "@/src/lib/queries";
import { greeting } from "@/src/lib/dates";
import { EmptyState, PageHeader, Panel } from "@/src/components/app/PageHeader";
import { NewCollectionButton, NewTaskButton } from "@/src/components/app/ActionButtons";
import StatTile from "@/src/components/dashboard/StatTile";
import TaskList from "@/src/components/tasks/TaskList";
import { CollectionDot } from "@/src/components/tasks/TaskBits";
import { DailyBars } from "@/src/components/analytics/Charts";
import { Progress } from "@/src/components/ui/progress";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
    const user = await requireUser();
    const data = await getDashboardData(user.email, user.timezone);
    const { stats } = data;
    const firstName = user.name?.split(" ")[0];
    const todayLabel = moment().tz(user.timezone).format("dddd, D MMMM");

    // Brand-new account: guide them instead of showing a wall of zeros.
    if (data.collections.length === 0) {
        return (
            <>
                <PageHeader title={`${greeting(user.timezone)}${firstName ? `, ${firstName}` : ""}`} description={todayLabel} />
                <EmptyState
                    title="Welcome to TaskTrove"
                    description="Create a collection (like Work or Personal), add a few tasks with due dates, and your dashboard and analytics will fill in from there."
                    action={<NewCollectionButton label="Create your first collection" />}
                />
            </>
        );
    }

    const weekTotal = data.last14.slice(7).reduce((a, d) => a + d.completed, 0);
    const prevWeekTotal = data.last14.slice(0, 7).reduce((a, d) => a + d.completed, 0);

    return (
        <>
            <PageHeader
                title={`${greeting(user.timezone)}${firstName ? `, ${firstName}` : ""}`}
                description={
                    stats.dueToday > 0
                        ? `${todayLabel} · ${stats.dueToday} task${stats.dueToday === 1 ? "" : "s"} due today`
                        : `${todayLabel} · nothing due today`
                }
                actions={<NewTaskButton />}
            />

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
                <StatTile label="Open tasks" value={stats.open} href="/tasks" icon={<ListBulletIcon />} />
                <StatTile label="Due today" value={stats.dueToday} href="/tasks?status=today" icon={<ClockIcon />} />
                <StatTile
                    label="Overdue"
                    value={stats.overdue}
                    href="/tasks?status=overdue"
                    tone={stats.overdue > 0 ? "critical" : "default"}
                    icon={<ExclamationTriangleIcon />}
                    hint={stats.overdue > 0 ? "Needs attention" : "All caught up"}
                />
                <StatTile
                    label="Done in 7 days"
                    value={stats.completedWeek}
                    icon={<CheckCircledIcon />}
                    hint={`${stats.completionRate}% of all tasks completed`}
                />
                <StatTile
                    label="Streak"
                    value={`${stats.streak} day${stats.streak === 1 ? "" : "s"}`}
                    icon={<LightningBoltIcon />}
                    hint="Days in a row with a completion"
                />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="grid content-start gap-6 lg:col-span-2">
                    {data.overdueList.length > 0 && (
                        <Panel
                            title={<span className="text-red-600 dark:text-red-400">Overdue</span>}
                            action={<Link href="/tasks?status=overdue" className="text-xs text-neutral-500 hover:underline">View all</Link>}
                        >
                            <TaskList tasks={data.overdueList} compact />
                        </Panel>
                    )}
                    <Panel
                        title="Up next · 7 days"
                        action={<Link href="/tasks?status=upcoming" className="text-xs text-neutral-500 hover:underline">View all</Link>}
                    >
                        <TaskList
                            tasks={data.upcoming}
                            compact
                            empty={<p className="px-3 py-6 text-center text-sm text-neutral-500">Nothing due in the next week.</p>}
                        />
                    </Panel>
                    {data.recent.length > 0 && (
                        <Panel
                            title="Recently completed"
                            action={<Link href="/tasks?status=done&sort=updated" className="text-xs text-neutral-500 hover:underline">View all</Link>}
                        >
                            <TaskList tasks={data.recent} compact />
                        </Panel>
                    )}
                </div>

                <div className="grid content-start gap-6">
                    <Panel title="Completed, last 14 days" action={<Link href="/analytics" className="text-xs text-neutral-500 hover:underline">Analytics</Link>}>
                        <div className="mb-2 flex items-baseline gap-2">
                            <span className="text-2xl font-semibold tabular-nums">{weekTotal}</span>
                            <span className="text-xs text-neutral-500">
                                this week · {prevWeekTotal} the week before
                            </span>
                        </div>
                        <DailyBars data={data.last14} dataKey="completed" name="Completed" />
                    </Panel>

                    <Panel title="Collections" action={<Link href="/collections" className="text-xs text-neutral-500 hover:underline">Manage</Link>}>
                        <ul className="grid gap-3">
                            {data.collections.map((c) => (
                                <li key={c.id}>
                                    <Link href={`/tasks?collection=${c.id}&status=all`} className="group grid gap-1.5">
                                        <div className="flex items-center gap-2 text-sm">
                                            <CollectionDot color={c.color} />
                                            <span className="flex-1 truncate group-hover:underline">{c.name}</span>
                                            <span className="text-xs tabular-nums text-neutral-500">
                                                {c.done}/{c.total}
                                            </span>
                                        </div>
                                        <Progress value={c.progress} className="h-1" aria-label={`${c.name}: ${c.progress}% complete`} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                </div>
            </div>
        </>
    );
}
