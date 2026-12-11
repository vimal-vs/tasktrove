import type { Metadata } from "next";
import Link from "next/link";
import moment from "moment-timezone";
import { ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons";
import { requireUser } from "@/src/lib/session";
import { getCalendarTasks, TaskWithRelations } from "@/src/lib/queries";
import { dayKey } from "@/src/lib/dates";
import { PageHeader } from "@/src/components/app/PageHeader";
import { NewTaskButton } from "@/src/components/app/ActionButtons";
import MonthGrid, { GridDay } from "@/src/components/tasks/MonthGrid";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: { month?: string } }) {
    const user = await requireUser();
    const tz = user.timezone;
    const now = moment().tz(tz);
    const parsed = searchParams.month && /^\d{4}-\d{2}$/.test(searchParams.month) ? moment.tz(searchParams.month, "YYYY-MM", tz) : null;
    const month = (parsed?.isValid() ? parsed : now.clone()).startOf("month");

    const gridStart = month.clone().startOf("isoWeek");
    const gridEnd = month.clone().endOf("month").endOf("isoWeek").add(1, "ms");
    const tasks = await getCalendarTasks(user.email, tz, gridStart.toDate(), gridEnd.toDate());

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
    const navBtn = "inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900";

    return (
        <>
            <PageHeader
                title={month.format("MMMM YYYY")}
                description={`${tasks.length} task${tasks.length === 1 ? "" : "s"} with due dates in view`}
                actions={
                    <>
                        <Link href={`/calendar?month=${prev}`} className={navBtn} aria-label="Previous month"><ChevronLeftIcon /></Link>
                        <Link href="/calendar" className="inline-flex h-9 items-center rounded-md border border-neutral-200 px-3 text-sm hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900">Today</Link>
                        <Link href={`/calendar?month=${next}`} className={navBtn} aria-label="Next month"><ChevronRightIcon /></Link>
                        <NewTaskButton />
                    </>
                }
            />
            <MonthGrid days={days} tasksByDay={tasksByDay} />
        </>
    );
}
