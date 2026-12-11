"use client";

import { useRouter } from "next/navigation";
import { MoonIcon, PlusIcon, StackIcon, SunIcon } from "@radix-ui/react-icons";
import { useTheme } from "next-themes";
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "../ui/command";
import { APP_NAV } from "@/src/lib/constants";
import { useApp } from "./AppProvider";
import { CollectionDot } from "../tasks/TaskBits";

export default function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
    const router = useRouter();
    const { setTheme } = useTheme();
    const { collections, tags, openNewTask, openNewCollection } = useApp();

    const run = (fn: () => void) => {
        onOpenChange(false);
        fn();
    };

    return (
        <CommandDialog open={open} onOpenChange={onOpenChange}>
            <CommandInput placeholder="Search pages, collections, tags…" />
            <CommandList>
                <CommandEmpty>No results.</CommandEmpty>
                <CommandGroup heading="Actions">
                    <CommandItem onSelect={() => run(() => openNewTask())}>
                        <PlusIcon className="mr-2 h-4 w-4" />New task<CommandShortcut>N</CommandShortcut>
                    </CommandItem>
                    <CommandItem onSelect={() => run(openNewCollection)}>
                        <StackIcon className="mr-2 h-4 w-4" />New collection
                    </CommandItem>
                    <CommandItem onSelect={() => run(() => setTheme("light"))}>
                        <SunIcon className="mr-2 h-4 w-4" />Light theme
                    </CommandItem>
                    <CommandItem onSelect={() => run(() => setTheme("dark"))}>
                        <MoonIcon className="mr-2 h-4 w-4" />Dark theme
                    </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Go to">
                    {APP_NAV.map((n) => (
                        <CommandItem key={n.href} onSelect={() => run(() => router.push(n.href))}>
                            {n.label}
                        </CommandItem>
                    ))}
                    <CommandItem value="overdue tasks" onSelect={() => run(() => router.push("/tasks?status=overdue"))}>
                        Overdue tasks
                    </CommandItem>
                    <CommandItem value="due today tasks" onSelect={() => run(() => router.push("/tasks?status=today"))}>
                        Due today
                    </CommandItem>
                </CommandGroup>
                {collections.length > 0 && (
                    <CommandGroup heading="Collections">
                        {collections.map((c) => (
                            <CommandItem key={c.id} value={`collection ${c.name}`} onSelect={() => run(() => router.push(`/tasks?collection=${c.id}&status=all`))}>
                                <CollectionDot color={c.color} className="mr-2" />{c.name}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                )}
                {tags.length > 0 && (
                    <CommandGroup heading="Tags">
                        {tags.map((t) => (
                            <CommandItem key={t} value={`tag ${t}`} onSelect={() => run(() => router.push(`/tasks?tag=${encodeURIComponent(t)}&status=all`))}>
                                #{t}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                )}
            </CommandList>
        </CommandDialog>
    );
}
