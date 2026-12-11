"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import TaskFormDialog from "../tasks/TaskFormDialog";
import CollectionDialog from "../collections/CollectionDialog";
import CommandMenu from "./CommandMenu";

export interface CollectionOpt {
    id: number;
    name: string;
    color: string;
}

export interface TaskDefaults {
    collectionId?: number;
    expiresAt?: Date;
}

interface AppContextValue {
    timezone: string;
    collections: CollectionOpt[];
    tags: string[];
    /** Provider keys of connected apps, e.g. ["google_tasks"] */
    sources: string[];
    openNewTask: (defaults?: TaskDefaults) => void;
    openNewCollection: () => void;
    openEditCollection: (c: CollectionOpt) => void;
    openCommand: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
    return ctx;
}

export default function AppProvider({
    timezone,
    collections,
    tags,
    sources = [],
    children,
}: {
    timezone: string;
    collections: CollectionOpt[];
    tags: string[];
    sources?: string[];
    children: ReactNode;
}) {
    const [taskDialog, setTaskDialog] = useState<{ open: boolean; defaults?: TaskDefaults }>({ open: false });
    const [collectionDialog, setCollectionDialog] = useState<{ open: boolean; editing?: CollectionOpt }>({ open: false });
    const [commandOpen, setCommandOpen] = useState(false);

    const openNewTask = useCallback((defaults?: TaskDefaults) => setTaskDialog({ open: true, defaults }), []);
    const openNewCollection = useCallback(() => setCollectionDialog({ open: true }), []);
    const openEditCollection = useCallback((c: CollectionOpt) => setCollectionDialog({ open: true, editing: c }), []);
    const openCommand = useCallback(() => setCommandOpen(true), []);

    // Keyboard shortcuts: Ctrl/Cmd+K opens the command menu, "n" starts a new task.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            const typing = target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setCommandOpen((o) => !o);
            } else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key === "n") {
                e.preventDefault();
                openNewTask();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [openNewTask]);

    const value = useMemo(
        () => ({ timezone, collections, tags, sources, openNewTask, openNewCollection, openEditCollection, openCommand }),
        [timezone, collections, tags, sources, openNewTask, openNewCollection, openEditCollection, openCommand]
    );

    return (
        <AppContext.Provider value={value}>
            {children}
            <TaskFormDialog
                open={taskDialog.open}
                defaults={taskDialog.defaults}
                onOpenChange={(open) => setTaskDialog((s) => ({ ...s, open }))}
            />
            <CollectionDialog
                open={collectionDialog.open}
                editing={collectionDialog.editing}
                onOpenChange={(open) => setCollectionDialog((s) => ({ ...s, open }))}
            />
            <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
        </AppContext.Provider>
    );
}
