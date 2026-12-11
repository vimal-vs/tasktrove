import type { Metadata } from "next";
import prisma from "@/src/lib/prisma";
import { requireUser } from "@/src/lib/session";
import { getCollectionsWithStats } from "@/src/lib/queries";
import { EmptyState, PageHeader } from "@/src/components/app/PageHeader";
import { NewCollectionButton } from "@/src/components/app/ActionButtons";
import CollectionCard from "@/src/components/collections/CollectionCard";
import SourceChips, { orderSources } from "@/src/components/app/SourceChips";

export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage({ searchParams }: { searchParams: { source?: string } }) {
    const user = await requireUser();
    const [all, integrations] = await Promise.all([
        getCollectionsWithStats(user.email, user.timezone),
        prisma.integration.findMany({ where: { userId: user.email }, select: { provider: true } }),
    ]);

    const sourceKeys = orderSources([...integrations.map((i) => i.provider), ...all.map((c) => c.externalSource)]);
    const valid = searchParams.source === "local" || sourceKeys.includes(searchParams.source ?? "");
    const source = valid ? searchParams.source! : null;
    const of = (k: string) => all.filter((c) => (k === "local" ? !c.externalSource : c.externalSource === k));
    const collections = source ? of(source) : all;

    return (
        <>
            <PageHeader
                title="Collections"
                description="Group related tasks and track progress per area of your life."
                actions={<NewCollectionButton />}
            />
            {all.length > 0 && sourceKeys.length > 0 && (
                <SourceChips
                    active={source}
                    hrefFor={(k) => (k ? `/collections?source=${k}` : "/collections")}
                    chips={[{ key: null, count: all.length }, { key: "local", count: of("local").length }, ...sourceKeys.map((k) => ({ key: k, count: of(k).length }))]}
                />
            )}
            {all.length === 0 ? (
                <EmptyState
                    title="No collections yet"
                    description="Collections hold your tasks. Start with something like Work or Personal, or connect an app to import its lists."
                    action={<NewCollectionButton size="sm" label="Create your first collection" />}
                />
            ) : collections.length === 0 ? (
                <EmptyState title="Nothing from this source" description="No collections come from here yet." />
            ) : (
                <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {collections.map((c) => (
                        <CollectionCard key={c.id} collection={c} />
                    ))}
                </div>
            )}
        </>
    );
}
