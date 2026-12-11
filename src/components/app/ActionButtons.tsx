"use client";

import { PlusIcon } from "@radix-ui/react-icons";
import { Button, ButtonProps } from "../ui/button";
import { TaskDefaults, useApp } from "./AppProvider";

/** Client buttons that server pages can drop in to open the global dialogs. */
export function NewTaskButton({ defaults, label = "New task", ...props }: ButtonProps & { defaults?: TaskDefaults; label?: string }) {
    const { openNewTask } = useApp();
    return (
        <Button {...props} onClick={() => openNewTask(defaults)}>
            <PlusIcon className="mr-1 h-4 w-4" />
            {label}
        </Button>
    );
}

export function NewCollectionButton({ label = "New collection", ...props }: ButtonProps & { label?: string }) {
    const { openNewCollection } = useApp();
    return (
        <Button {...props} onClick={openNewCollection}>
            <PlusIcon className="mr-1 h-4 w-4" />
            {label}
        </Button>
    );
}
