import type { Metadata } from "next";
import prisma from "@/src/lib/prisma";
import { requireUser } from "@/src/lib/session";
import { PROVIDERS } from "@/src/lib/integrations/providers";
import { PageHeader } from "@/src/components/app/PageHeader";
import IntegrationCard, { IntegrationState } from "@/src/components/integrations/IntegrationCard";

export const metadata: Metadata = { title: "Integrations" };

export default async function IntegrationsPage({ searchParams }: { searchParams: { connected?: string } }) {
    const user = await requireUser();
    const rows = await prisma.integration.findMany({ where: { userId: user.email } });
    const byProvider = new Map<string, IntegrationState>(
        rows.map((r) => [
            r.provider,
            { status: r.status, lastSyncedAt: r.lastSyncedAt?.toISOString() ?? null, lastError: r.lastError, imported: r.imported },
        ])
    );
    const available = PROVIDERS.filter((p) => p.status === "available");
    const soon = PROVIDERS.filter((p) => p.status === "soon");

    return (
        <>
            <PageHeader
                title="Integrations"
                description="Bring tasks from the apps you already use into one place. Imported tasks show up in your dashboard, calendar, analytics and reminders."
            />
            <div className="grid gap-4 md:grid-cols-2">
                {available.map((p) => (
                    <IntegrationCard key={p.key} provider={p} state={byProvider.get(p.key) ?? null} justConnected={searchParams.connected === p.key} />
                ))}
            </div>
            <h2 className="mb-3 mt-10 text-sm font-semibold text-neutral-500">On the roadmap</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {soon.map((p) => (
                    <IntegrationCard key={p.key} provider={p} state={null} />
                ))}
            </div>
            <p className="mt-8 max-w-2xl text-xs text-neutral-500">
                Syncing is one-way for now: changes in the other app flow into TaskTrove. Edits you make here to an imported task are kept until that task
                changes again in its original app.
            </p>
        </>
    );
}
