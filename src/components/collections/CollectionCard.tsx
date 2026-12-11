"use client";

import { play } from "@/src/lib/sounds";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DotsHorizontalIcon, Pencil1Icon, PlusIcon, ReloadIcon, TrashIcon } from "@radix-ui/react-icons";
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
import { SourceBadge } from "../integrations/SourceBadge";
import { collectionDotClass } from "../tasks/TaskBits";
import { CountUp } from "../app/Motion";

export default function CollectionCard({ collection }: { collection: CollectionWithStats }) {
    const router = useRouter();
    const { openNewTask, openEditCollection } = useApp();
    const [confirm, setConfirm] = useState(false);
    const [pending, startTransition] = useTransition();

    const remove = () =>
        startTransition(async () => {
            play("delete");
            try {
                await deleteCollection(collection.id);
                toast({ title: "Collection deleted", duration: 2000 });
                router.refresh();
            } catch {
                toast({ title: "Couldn't delete the collection", variant: "destructive" });
            }
        });

    const href = `/tasks?collection=${collection.id}&status=all`;
    return (
        <div
            className={cn(
                "card-lift group/card flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900",
                pending && "pointer-events-none relative opacity-60"
            )}
            aria-busy={pending}
        >
            {pending && (
                <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 text-xs text-neutral-500">
                    <ReloadIcon className="h-3 w-3 animate-spin text-orange-500" />
                    Deleting…
                </span>
            )}
            <div className="flex items-start gap-3">
                <span
                    className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white shadow-sm", collectionGradient(collection.color))}
                    aria-hidden
                >
                    {collection.name.trim().charAt(0).toUpperCase() || "•"}
                </span>
                <div className="min-w-0 flex-1">
                    <Link href={href} className="block truncate font-semibold leading-5 hover:underline">
                        {collection.name}
                    </Link>
                    <span className="text-xs text-neutral-500">
                        {collection.total} task{collection.total === 1 ? "" : "s"}
                    </span>
                </div>
                <SourceBadge source={collection.externalSource} className="mt-0.5" />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" className="-mr-2 -mt-1 h-7 w-7 text-neutral-500" aria-label={`${collection.name} options`}>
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

            <div>
                <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-3xl font-semibold tracking-tight">
                        <CountUp value={collection.progress} suffix="%" />
                    </span>
                    <span className="text-xs text-neutral-500">
                        {collection.done} of {collection.total} done
                    </span>
                </div>
                <Progress
                    value={collection.progress}
                    className="h-1.5 bg-neutral-100 dark:bg-neutral-800"
                    indicatorClassName={collectionDotClass(collection.color)}
                    aria-label={`${collection.name} progress`}
                />
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-xs dark:border-neutral-800">
                <span className="flex items-center gap-3 text-neutral-600 dark:text-neutral-400">
                    <span>{collection.open} open</span>
                    {collection.overdue > 0 && (
                        <span className="inline-flex items-center gap-1 font-medium text-red-600 dark:text-red-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" aria-hidden />
                            {collection.overdue} overdue
                        </span>
                    )}
                </span>
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => openNewTask({ collectionId: collection.id })}>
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
