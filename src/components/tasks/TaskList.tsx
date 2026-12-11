"use client";

import { ReactNode, useState } from "react";
import type { TaskWithRelations } from "@/src/lib/queries";
import TaskRow from "./TaskRow";
import TaskDetailSheet from "./TaskDetailSheet";

export interface TaskGroup {
    key: string;
    label: ReactNode;
    tasks: TaskWithRelations[];
}

/** Renders tasks (optionally grouped) and owns the detail sheet. The sheet reads from fresh props after each refresh. */
export default function TaskList({
    tasks,
    groups,
    showCollection = true,
    compact = false,
    empty,
}: {
    tasks?: TaskWithRelations[];
    groups?: TaskGroup[];
    showCollection?: boolean;
    compact?: boolean;
    empty?: ReactNode;
}) {
    const [openId, setOpenId] = useState<number | null>(null);
    const all = groups ? groups.flatMap((g) => g.tasks) : tasks ?? [];
    const openTask = all.find((t) => t.id === openId) ?? null;

    if (all.length === 0) return <>{empty}</>;

    return (
        <>
            {groups ? (
                <div className="grid gap-6">
                    {groups.filter((g) => g.tasks.length).map((g) => (
                        <section key={g.key}>
                            <h3 className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                                {g.label} <span className="font-normal">· {g.tasks.length}</span>
                            </h3>
                            <div className="divide-y divide-neutral-100 dark:divide-neutral-900">
                                {g.tasks.map((t) => (
                                    <TaskRow key={t.id} task={t} onOpen={setOpenId} showCollection={showCollection} compact={compact} />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            ) : (
                <div className="divide-y divide-neutral-100 dark:divide-neutral-900">
                    {all.map((t) => (
                        <TaskRow key={t.id} task={t} onOpen={setOpenId} showCollection={showCollection} compact={compact} />
                    ))}
                </div>
            )}
            <TaskDetailSheet task={openTask} onOpenChange={(o) => !o && setOpenId(null)} />
        </>
    );
}
