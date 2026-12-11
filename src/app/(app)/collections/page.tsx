import type { Metadata } from "next";
import { requireUser } from "@/src/lib/session";
import { getCollectionsWithStats } from "@/src/lib/queries";
import { EmptyState, PageHeader } from "@/src/components/app/PageHeader";
import { NewCollectionButton } from "@/src/components/app/ActionButtons";
import CollectionCard from "@/src/components/collections/CollectionCard";

export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage() {
    const user = await requireUser();
    const collections = await getCollectionsWithStats(user.email, user.timezone);

    return (
        <>
            <PageHeader
                title="Collections"
                description="Group related tasks and track progress per area of your life."
                actions={<NewCollectionButton />}
            />
            {collections.length === 0 ? (
                <EmptyState
                    title="No collections yet"
                    description="Collections hold your tasks. Start with something like Work or Personal."
                    action={<NewCollectionButton size="sm" label="Create your first collection" />}
                />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {collections.map((c) => (
                        <CollectionCard key={c.id} collection={c} />
                    ))}
                </div>
            )}
        </>
    );
}
