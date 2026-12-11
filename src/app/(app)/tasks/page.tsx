import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/src/lib/session";
import { getTasks, TaskFilters as Filters, TaskSort, TaskStatusFilter, TaskWithRelations } from "@/src/lib/queries";
import { dueState, DueState } from "@/src/lib/dates";
import { EmptyState, PageHeader } from "@/src/components/app/PageHeader";
import { NewTaskButton } from "@/src/components/app/ActionButtons";
import TaskFilters from "@/src/components/tasks/TaskFilters";
import TaskList, { TaskGroup } from "@/src/components/tasks/TaskList";

export const metadata: Metadata = { title: "Tasks" };

const STATUSES: TaskStatusFilter[] = ["open", "done", "all", "overdue", "today", "upcoming"];
const SORTS: TaskSort[] = ["due", "priority", "created", "updated"];

type SearchParams = { [key: string]: string | string[] | undefined };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parseFilters(sp: SearchParams): Filters {
    const status = one(sp.status) as TaskStatusFilter | undefined;
    const sort = one(sp.sort) as TaskSort | undefined;
    const priority = one(sp.priority);
    const collection = Number(one(sp.collection));
    return {
        q: one(sp.q)?.slice(0, 100),
        status: status && STATUSES.includes(status) ? status : "open",
        sort: sort && SORTS.includes(sort) ? sort : "due",
        priority: priority === "HIGH" || priority === "MEDIUM" || priority === "LOW" ? priority : undefined,
        collectionId: Number.isInteger(collection) && collection > 0 ? collection : undefined,
        tag: one(sp.tag)?.slice(0, 32),
        source: one(sp.source)?.slice(0, 32),
    };
}

const groupLabels: Record<DueState | "none", string> = {
    overdue: "Overdue",
    today: "Today",
    tomorrow: "Tomorrow",
    soon: "Next 7 days",
    later: "Later",
    none: "No due date",
};

function groupByDue(tasks: TaskWithRelations[], tz: string): TaskGroup[] {
    const order: (DueState | "none")[] = ["overdue", "today", "tomorrow", "soon", "later", "none"];
    const buckets = new Map<string, TaskWithRelations[]>(order.map((k) => [k, []]));
    for (const t of tasks) {
        const k = t.expiresAt ? dueState(t.expiresAt, tz) : "none";
        // Completed tasks are never "overdue"
        buckets.get(t.done && k === "overdue" ? "later" : k)!.push(t);
    }
    return order.map((k) => ({ key: k, label: groupLabels[k], tasks: buckets.get(k)! }));
}

export default async function TasksPage({ searchParams }: { searchParams: SearchParams }) {
    const user = await requireUser();
    const filters = parseFilters(searchParams);
    const tasks = await getTasks(user.email, user.timezone, filters);
    const grouped = filters.sort === "due" && filters.status !== "done";

    return (
        <>
            <PageHeader
                title="Tasks"
                description="Everything on your plate. Click a task to edit details, subtasks, tags and links."
                actions={<NewTaskButton />}
            />
            <div className="grid gap-4">
                <Suspense>
                    <TaskFilters />
                </Suspense>
                <div className="rounded-lg border border-neutral-200 bg-white p-2 dark:border-neutral-800 dark:bg-neutral-900/40">
                    <TaskList
                        tasks={grouped ? undefined : tasks}
                        groups={grouped ? groupByDue(tasks, user.timezone) : undefined}
                        empty={
                            <EmptyState
                                title={filters.status === "done" ? "Nothing completed yet" : "No tasks match"}
                                description={
                                    filters.q || filters.tag || filters.priority || filters.collectionId || filters.source
                                        ? "Try clearing some filters."
                                        : "Create a task to get going."
                                }
                                action={
                                    filters.status !== "open" ? (
                                        <Link href="/tasks" className="text-sm underline">Show open tasks</Link>
                                    ) : (
                                        <NewTaskButton size="sm" />
                                    )
                                }
                            />
                        }
                    />
                </div>
                {tasks.length >= 500 && <p className="text-xs text-neutral-500">Showing the first 500 tasks. Narrow the filters to see more.</p>}
            </div>
        </>
    );
}
