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
import { ProgressRing, CountUp } from "@/src/components/app/Motion";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
    const user = await requireUser();
    const data = await getDashboardData(user.email, user.timezone);
    const { stats } = data;
    const firstName = user.name?.split(" ")[0];
    const todayLabel = moment().tz(user.timezone).format("dddd, D MMMM");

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

    const doneToday = data.last14[data.last14.length - 1]?.completed ?? 0;
    const todayPlanned = doneToday + stats.dueToday;
    const todayPct = todayPlanned ? Math.round((doneToday / todayPlanned) * 100) : 0;
    const todayMessage =
        todayPlanned === 0
            ? "Nothing scheduled today. Pick something from Up next?"
            : stats.dueToday === 0
              ? "Everything due today is done. Great work!"
              : todayPct >= 50
                ? `Over halfway there. ${stats.dueToday} to go.`
                : `${stats.dueToday} task${stats.dueToday === 1 ? "" : "s"} left for today. You've got this.`;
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

            <div className="relative mb-4 flex items-center gap-4 overflow-hidden rounded-xl border border-orange-200/70 bg-gradient-to-r from-orange-50 via-white to-red-50 p-4 dark:border-orange-900/40 dark:from-orange-950/40 dark:via-neutral-900/40 dark:to-red-950/30">
                <ProgressRing value={todayPct}>
                    <span className="text-sm font-semibold"><CountUp value={todayPct} suffix="%" /></span>
                </ProgressRing>
                <div className="min-w-0">
                    <div className="text-sm font-semibold">
                        Today: {doneToday} of {todayPlanned} done
                    </div>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">{todayMessage}</p>
                </div>
                {stats.streak > 0 && (
                    <div className="ml-auto hidden items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-sm font-medium shadow-sm dark:bg-neutral-900/70 sm:flex">
                        <span className="inline-block motion-safe:animate-flicker" aria-hidden>🔥</span>
                        {stats.streak}-day streak
                    </div>
                )}
            </div>

            <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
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
                    value={stats.streak}
                    suffix={stats.streak === 1 ? " day" : " days"}
                    icon={<LightningBoltIcon />}
                    hint="Days in a row with a completion"
                />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="stagger grid content-start gap-6 lg:col-span-2">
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

                <div className="stagger grid content-start gap-6">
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
