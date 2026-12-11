import type { Metadata } from "next";
import Link from "next/link";
import moment from "moment-timezone";
import { ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons";
import { requireUser } from "@/src/lib/session";
import { getCalendarTasks, getUndatedCounts, TaskWithRelations } from "@/src/lib/queries";
import prisma from "@/src/lib/prisma";
import SourceChips, { orderSources, SourceChip } from "@/src/components/app/SourceChips";
import { dayKey } from "@/src/lib/dates";
import { PageHeader } from "@/src/components/app/PageHeader";
import { NewTaskButton } from "@/src/components/app/ActionButtons";
import MonthGrid, { GridDay } from "@/src/components/tasks/MonthGrid";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: { month?: string; source?: string } }) {
    const user = await requireUser();
    const tz = user.timezone;
    const now = moment().tz(tz);
    const parsed = searchParams.month && /^\d{4}-\d{2}$/.test(searchParams.month) ? moment.tz(searchParams.month, "YYYY-MM", tz) : null;
    const month = (parsed?.isValid() ? parsed : now.clone()).startOf("month");

    const gridStart = month.clone().startOf("isoWeek");
    const gridEnd = month.clone().endOf("month").endOf("isoWeek").add(1, "ms");
    const [allTasks, undated, integrations] = await Promise.all([
        getCalendarTasks(user.email, tz, gridStart.toDate(), gridEnd.toDate()),
        getUndatedCounts(user.email),
        prisma.integration.findMany({ where: { userId: user.email }, select: { provider: true } }),
    ]);

    const sourceKeys = orderSources([...integrations.map((i) => i.provider), ...allTasks.map((t) => t.externalSource)]);
    const source = searchParams.source && (searchParams.source === "local" || sourceKeys.includes(searchParams.source)) ? searchParams.source : null;
    const matches = (s: string | null) => (source === "local" ? s === null : s === source);
    const tasks = source ? allTasks.filter((t) => matches(t.externalSource)) : allTasks;
    const countFor = (k: string | null) => allTasks.filter((t) => (k === "local" ? !t.externalSource : t.externalSource === k)).length;
    const undatedInView = source ? undated[source] ?? 0 : Object.values(undated).reduce((a, b) => a + b, 0);

    const today = now.format("YYYY-MM-DD");
    const days: GridDay[] = [];
    for (const d = gridStart.clone(); d.isBefore(gridEnd); d.add(1, "day")) {
        const key = d.format("YYYY-MM-DD");
        days.push({
            key,
            day: d.date(),
            inMonth: d.month() === month.month(),
            isToday: key === today,
            isPast: key < today,
            start: d.toISOString(),
        });
    }
    const tasksByDay: Record<string, TaskWithRelations[]> = {};
    for (const t of tasks) (tasksByDay[dayKey(t.expiresAt!, tz)] ??= []).push(t);

    const prev = month.clone().subtract(1, "month").format("YYYY-MM");
    const next = month.clone().add(1, "month").format("YYYY-MM");
    const href = (m: string | null, s: string | null) => {
        const qs = new URLSearchParams();
        if (m) qs.set("month", m);
        if (s) qs.set("source", s);
        const q = qs.toString();
        return q ? `/calendar?${q}` : "/calendar";
    };
    const monthParam = searchParams.month && parsed?.isValid() ? month.format("YYYY-MM") : null;
    const chips: SourceChip[] = [
        { key: null, count: allTasks.length },
        { key: "local", count: countFor("local") },
        ...sourceKeys.map((k) => ({ key: k, count: countFor(k) })),
    ];
    const navBtn = "inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900";

    return (
        <>
            <PageHeader
                title={month.format("MMMM YYYY")}
                description={`${tasks.length} task${tasks.length === 1 ? "" : "s"} with due dates in view`}
                actions={
                    <>
                        <Link href={href(prev, source)} className={navBtn} aria-label="Previous month"><ChevronLeftIcon /></Link>
                        <Link href={href(null, source)} className="inline-flex h-9 items-center rounded-md border border-neutral-200 px-3 text-sm hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900">Today</Link>
                        <Link href={href(next, source)} className={navBtn} aria-label="Next month"><ChevronRightIcon /></Link>
                        <NewTaskButton />
                    </>
                }
            />
            {sourceKeys.length > 0 && <SourceChips chips={chips} active={source} hrefFor={(k) => href(monthParam, k)} />}
            <MonthGrid days={days} tasksByDay={tasksByDay} />
            {undatedInView > 0 && (
                <p className="mt-3 text-sm text-neutral-500">
                    {undatedInView} open task{undatedInView === 1 ? " has" : "s have"} no due date, so {undatedInView === 1 ? "it isn't" : "they aren't"} on the calendar.{" "}
                    <Link href={source ? `/tasks?source=${source}` : "/tasks"} className="font-medium text-orange-600 hover:underline dark:text-orange-400">
                        View in Tasks
                    </Link>
                </p>
            )}
        </>
    );
}
