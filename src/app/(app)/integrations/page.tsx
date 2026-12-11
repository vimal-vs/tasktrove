import type { Metadata } from "next";
import prisma from "@/src/lib/prisma";
import { requireUser } from "@/src/lib/session";
import { PROVIDERS, providerInfo } from "@/src/lib/integrations/providers";
import { isConfigured } from "@/src/lib/integrations/registry";
import { writableSources } from "@/src/lib/integrations/writeback";
import { PageHeader } from "@/src/components/app/PageHeader";
import IntegrationCard, { IntegrationState } from "@/src/components/integrations/IntegrationCard";

export const metadata: Metadata = { title: "Integrations" };

export default async function IntegrationsPage({ searchParams }: { searchParams: { connected?: string; error?: string; provider?: string } }) {
    const user = await requireUser();
    const [rows, writable] = await Promise.all([prisma.integration.findMany({ where: { userId: user.email } }), writableSources(user.email)]);
    const byProvider = new Map<string, IntegrationState>(
        rows.map((r) => [
            r.provider,
            { status: r.status, lastSyncedAt: r.lastSyncedAt?.toISOString() ?? null, lastError: r.lastError, imported: r.imported, accountLabel: r.accountLabel, canEdit: writable.includes(r.provider) },
        ])
    );
    const available = PROVIDERS.filter((p) => p.status === "available");
    const soon = PROVIDERS.filter((p) => p.status === "soon");
    const failedName = providerInfo(searchParams.provider)?.name ?? "the app";
    const errorText = !searchParams.error
        ? null
        : searchParams.error === "denied"
          ? `You cancelled the ${failedName} connection. Nothing was changed.`
          : searchParams.error === "not_configured"
            ? `${failedName} isn't set up on this server yet.`
            : searchParams.error === "demo"
              ? "Connecting real apps is turned off in the demo. Sign up with Google to connect your own."
              : searchParams.error === "state"
              ? `The ${failedName} sign-in expired or came from another tab. Please try connecting again.`
              : `Couldn't connect ${failedName}. Please try again.`;

    return (
        <>
            <PageHeader
                title="Integrations"
                description="Bring tasks from the apps you already use into one place. Imported tasks show up in your dashboard, calendar, analytics and reminders."
            />
            {errorText && (
                <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                    {errorText}
                </div>
            )}
            <div className="stagger grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {available.map((p) => (
                    <IntegrationCard
                        key={p.key}
                        provider={p}
                        state={byProvider.get(p.key) ?? null}
                        justConnected={searchParams.connected === p.key}
                        configured={isConfigured(p.key)}
                    />
                ))}
            </div>
            <h2 className="mb-3 mt-10 text-sm font-semibold text-neutral-500">On the roadmap</h2>
            <div className="stagger grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {soon.map((p) => (
                    <IntegrationCard key={p.key} provider={p} state={null} />
                ))}
            </div>
            <p className="mt-8 max-w-2xl text-xs text-neutral-500">
                Syncing works both ways once an app is connected with edit access: changes in the other app flow into TaskTrove, and when you edit,
                complete, add or delete a synced task here, the same change is made there. Apps connected read-only keep your edits in TaskTrove only.
            </p>
        </>
    );
}
