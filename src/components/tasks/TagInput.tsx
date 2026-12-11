"use client";

import { KeyboardEvent, useId, useState } from "react";
import { TagChip } from "./TaskBits";

/** Free-form tag entry: Enter or comma adds, Backspace on empty removes the last tag. */
export default function TagInput({
    value,
    onChange,
    suggestions = [],
    max = 10,
}: {
    value: string[];
    onChange: (tags: string[]) => void;
    suggestions?: string[];
    max?: number;
}) {
    const [draft, setDraft] = useState("");
    const listId = useId();

    const add = (raw: string) => {
        const tag = raw.trim().toLowerCase().replace(/^#/, "").slice(0, 32);
        if (!tag || value.includes(tag) || value.length >= max) return;
        onChange([...value, tag]);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(draft);
            setDraft("");
        } else if (e.key === "Backspace" && !draft && value.length) {
            onChange(value.slice(0, -1));
        }
    };

    return (
        <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-neutral-200 bg-transparent px-2 py-1.5 text-sm shadow-sm focus-within:ring-1 focus-within:ring-neutral-950 dark:border-neutral-800 dark:focus-within:ring-neutral-300">
            {value.map((t) => (
                <TagChip key={t} name={t} onRemove={() => onChange(value.filter((x) => x !== t))} />
            ))}
            <input
                list={listId}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
                onBlur={() => {
                    if (draft) {
                        add(draft);
                        setDraft("");
                    }
                }}
                placeholder={value.length ? "" : "Add tags (press Enter)"}
                className="min-w-[8rem] flex-1 bg-transparent outline-none placeholder:text-neutral-500"
                aria-label="Add tag"
            />
            <datalist id={listId}>
                {suggestions.filter((s) => !value.includes(s)).map((s) => (
                    <option key={s} value={s} />
                ))}
            </datalist>
        </div>
    );
}
