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
import SidebarFooter from "@/src/components/app/SidebarFooter";
import { writableSources } from "@/src/lib/integrations/writeback";
import { isDemoEmail } from "@/src/lib/demo";
import DemoBanner from "@/src/components/demo/DemoBanner";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
    const user = await requireUser();
    const [{ collections, tags }, overdue, integrations, writable] = await Promise.all([
        getTaskOptions(user.email),
        prisma.task.count({
            where: { userId: user.email, parentTaskId: null, done: false, expiresAt: { lt: startOfToday(user.timezone) } },
        }),
        prisma.integration.findMany({ where: { userId: user.email }, select: { provider: true, status: true } }),
        writableSources(user.email),
    ]);
    const demo = isDemoEmail(user.email);
    const apps = demo ? writable.map((provider) => ({ provider, status: "ACTIVE" })) : integrations.map((i) => ({ provider: i.provider, status: i.status }));

    return (
        <AppProvider
            timezone={user.timezone}
            collections={collections}
            tags={tags.map((t) => t.name)}
            sources={apps.map((i) => i.provider)}
            writable={writable}
        >
            <AutoSync enabled={!demo && integrations.some((i) => i.status === "ACTIVE")} />
            <div className="flex min-h-screen">
                <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-neutral-200/80 bg-white/60 backdrop-blur-xl dark:border-neutral-800/70 dark:bg-neutral-950/70 md:flex">
                    <div className="flex h-14 shrink-0 items-center border-b border-neutral-200/80 px-6 dark:border-neutral-800/80">
                        <Logo href="/dashboard" />
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-4">
                        <NavLinks counts={{ overdue }} />
                    </div>
                    <SidebarFooter integrations={apps} />
                </aside>
                <div className="app-glow flex min-w-0 flex-1 flex-col">
                    {demo && <DemoBanner />}
                    <AppHeader user={{ name: user.name, email: user.email, image: user.image }} overdue={overdue} />
                    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
                </div>
            </div>
        </AppProvider>
    );
}
