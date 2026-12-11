"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DotsHorizontalIcon, Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import type { CollectionWithStats } from "@/src/lib/queries";
import { collectionGradient } from "@/src/lib/constants";
import { deleteCollection } from "@/src/actions/collection";
import { cn } from "@/src/lib/utils";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
} from "../ui/alert-dialog";
import { toast } from "../ui/use-toast";
import { useApp } from "../app/AppProvider";
import { providerInfo } from "@/src/lib/integrations/providers";

export default function CollectionCard({ collection }: { collection: CollectionWithStats }) {
    const router = useRouter();
    const { openNewTask, openEditCollection } = useApp();
    const [confirm, setConfirm] = useState(false);
    const [pending, startTransition] = useTransition();

    const remove = () =>
        startTransition(async () => {
            try {
                await deleteCollection(collection.id);
                toast({ title: "Collection deleted", duration: 2000 });
                router.refresh();
            } catch {
                toast({ title: "Couldn't delete the collection", variant: "destructive" });
            }
        });

    return (
        <div className={cn("overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/40", pending && "opacity-50")}>
            <div className={cn("flex items-center justify-between px-4 py-3 text-white", collectionGradient(collection.color))}>
                <Link href={`/tasks?collection=${collection.id}&status=all`} className="truncate font-semibold hover:underline">
                    {collection.name}
                </Link>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" aria-label={`${collection.name} options`}>
                            <DotsHorizontalIcon />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => openNewTask({ collectionId: collection.id })}><PlusIcon className="mr-2" />Add task</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openEditCollection(collection)}><Pencil1Icon className="mr-2" />Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600 focus:text-red-600" onSelect={() => setConfirm(true)}>
                            <TrashIcon className="mr-2" />Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <div className="grid gap-3 p-4">
                <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-semibold tabular-nums">{collection.progress}%</span>
                    <span className="text-xs text-neutral-500">{collection.done} of {collection.total} done</span>
                </div>
                <Progress value={collection.progress} className="h-1.5" aria-label={`${collection.name} progress`} />
                <div className="flex gap-4 text-xs text-neutral-600 dark:text-neutral-400">
                    {collection.externalSource && <span>Synced from {providerInfo(collection.externalSource)?.name}</span>}
                    <span>{collection.open} open</span>
                    {collection.overdue > 0 && <span className="font-medium text-red-600 dark:text-red-400">{collection.overdue} overdue</span>}
                </div>
                <Button variant="outline" size="sm" onClick={() => openNewTask({ collectionId: collection.id })}>
                    <PlusIcon className="mr-1" />Add task
                </Button>
            </div>

            <AlertDialog open={confirm} onOpenChange={setConfirm}>
                <AlertDialogContent>
                    <AlertDialogTitle>Delete &ldquo;{collection.name}&rdquo;?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This permanently deletes the collection and all {collection.total} of its tasks. This can&apos;t be undone.
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction className="bg-red-600 text-white hover:bg-red-700" onClick={remove}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
