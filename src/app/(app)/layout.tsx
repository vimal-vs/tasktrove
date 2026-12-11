import { ReactNode } from "react";
import prisma from "@/src/lib/prisma";
import { requireUser } from "@/src/lib/session";
import { getTaskOptions } from "@/src/lib/queries";
import { startOfToday } from "@/src/lib/dates";
import AppProvider from "@/src/components/app/AppProvider";
import AppHeader from "@/src/components/app/AppHeader";
import NavLinks from "@/src/components/app/NavLinks";
import Logo from "@/src/components/app/Logo";
import AutoSync from "@/src/components/integrations/AutoSync";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
    const user = await requireUser();
    const [{ collections, tags }, overdue, integrations] = await Promise.all([
        getTaskOptions(user.email),
        prisma.task.count({
            where: { userId: user.email, parentTaskId: null, done: false, expiresAt: { lt: startOfToday(user.timezone) } },
        }),
        prisma.integration.findMany({ where: { userId: user.email }, select: { provider: true, status: true } }),
    ]);

    return (
        <AppProvider
            timezone={user.timezone}
            collections={collections}
            tags={tags.map((t) => t.name)}
            sources={integrations.map((i) => i.provider)}
        >
            <AutoSync enabled={integrations.some((i) => i.status === "ACTIVE")} />
            <div className="flex min-h-screen">
                <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-neutral-200 bg-white px-3 py-4 dark:border-neutral-800 dark:bg-neutral-950 md:flex">
                    <Logo href="/dashboard" className="mb-6 px-3" />
                    <NavLinks counts={{ overdue }} />
                    <p className="mt-auto px-3 text-xs text-neutral-500">
                        Press <kbd className="rounded border px-1">N</kbd> for a new task, <kbd className="rounded border px-1">Ctrl K</kbd> to search.
                    </p>
                </aside>
                <div className="flex min-w-0 flex-1 flex-col">
                    <AppHeader user={{ name: user.name, email: user.email, image: user.image }} overdue={overdue} />
                    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
                </div>
            </div>
        </AppProvider>
    );
}
