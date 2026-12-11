"use client";

import { play } from "@/src/lib/sounds";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, ReloadIcon } from "@radix-ui/react-icons";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { toast } from "../ui/use-toast";
import { createCollection, updateCollection } from "@/src/actions/collection";
import { createCollectionSchema } from "@/schema/createCollection";
import { CollectionColors } from "@/src/lib/constants";
import { cn } from "@/src/lib/utils";
import type { CollectionOpt } from "../app/AppProvider";

export default function CollectionDialog({
    open,
    onOpenChange,
    editing,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing?: CollectionOpt;
}) {
    const router = useRouter();
    const [name, setName] = useState("");
    const [color, setColor] = useState<string>("sunset");
    const [error, setError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    useEffect(() => {
        if (!open) return;
        setName(editing?.name ?? "");
        setColor(editing?.color ?? "sunset");
        setError(null);
    }, [open, editing]);

    const submit = () => {
        const parsed = createCollectionSchema.safeParse({ name, color });
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Invalid collection");
            return;
        }
        startTransition(async () => {
            const res = editing ? await updateCollection(editing.id, parsed.data) : await createCollection(parsed.data);
            if (!res.ok) {
                play("error");
                setError(res.error);
                return;
            }
            if (!editing) play("add");
            toast({ title: editing ? "Collection updated" : "Collection created", duration: 2000 });
            onOpenChange(false);
            router.refresh();
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px]">
                <DialogHeader>
                    <DialogTitle>{editing ? "Edit collection" : "New collection"}</DialogTitle>
                    <DialogDescription>Collections group related tasks, like Work, Personal or Home.</DialogDescription>
                </DialogHeader>
                <form
                    className="grid gap-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        submit();
                    }}
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor="collection-name">Name</Label>
                        <Input id="collection-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Work" />
                    </div>
                    <div className="grid gap-1.5">
                        <Label>Color</Label>
                        <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Collection color">
                            {Object.entries(CollectionColors).map(([key, cls]) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="radio"
                                    aria-checked={color === key}
                                    aria-label={key}
                                    title={key}
                                    onClick={() => setColor(key)}
                                    className={cn(
                                        "flex h-10 items-center justify-center rounded-md text-white ring-offset-2 ring-offset-white transition dark:ring-offset-neutral-950",
                                        cls,
                                        color === key ? "ring-2 ring-neutral-900 dark:ring-neutral-100" : "opacity-80 hover:opacity-100"
                                    )}
                                >
                                    {color === key && <CheckIcon className="h-5 w-5" />}
                                </button>
                            ))}
                        </div>
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={pending}>
                            {pending && <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />}
                            {editing ? "Save" : "Create"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
