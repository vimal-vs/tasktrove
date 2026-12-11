"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Cross2Icon, MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { cn } from "@/src/lib/utils";
import { useApp } from "../app/AppProvider";
import { CollectionDot } from "./TaskBits";
import { providerInfo } from "@/src/lib/integrations/providers";

const statuses = [
    { value: "open", label: "Open" },
    { value: "today", label: "Today" },
    { value: "upcoming", label: "Next 7 days" },
    { value: "overdue", label: "Overdue" },
    { value: "done", label: "Completed" },
    { value: "all", label: "All" },
];

const ANY = "any";

export default function TaskFilters() {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const { collections, tags, sources } = useApp();
    const [q, setQ] = useState(params.get("q") ?? "");

    const set = (key: string, value: string | null) => {
        const next = new URLSearchParams(params.toString());
        if (value === null || value === "" || value === ANY) next.delete(key);
        else next.set(key, value);
        router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    };

    // Debounced search
    useEffect(() => {
        const current = params.get("q") ?? "";
        if (q === current) return;
        const t = setTimeout(() => set("q", q.trim() || null), 300);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q]);

    const status = params.get("status") ?? "open";
    const hasFilters = ["q", "priority", "collection", "tag", "source"].some((k) => params.get(k));

    return (
        <div className="grid gap-3">
            <div className="flex flex-wrap gap-1" role="tablist" aria-label="Status">
                {statuses.map((s) => (
                    <button
                        key={s.value}
                        role="tab"
                        aria-selected={status === s.value}
                        onClick={() => set("status", s.value === "open" ? null : s.value)}
                        className={cn(
                            "rounded-full px-3 py-1 text-sm transition-colors",
                            status === s.value
                                ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                                : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900"
                        )}
                    >
                        {s.label}
                    </button>
                ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1">
                    <MagnifyingGlassIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
                    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks, notes, tags" className="pl-8" aria-label="Search tasks" />
                </div>
                <Select value={params.get("collection") ?? ANY} onValueChange={(v) => set("collection", v)}>
                    <SelectTrigger className="w-[160px]" aria-label="Collection"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ANY}>All collections</SelectItem>
                        {collections.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>
                                <span className="flex items-center gap-2"><CollectionDot color={c.color} />{c.name}</span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={params.get("priority") ?? ANY} onValueChange={(v) => set("priority", v)}>
                    <SelectTrigger className="w-[130px]" aria-label="Priority"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ANY}>Any priority</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="LOW">Low</SelectItem>
                    </SelectContent>
                </Select>
                {tags.length > 0 && (
                    <Select value={params.get("tag") ?? ANY} onValueChange={(v) => set("tag", v)}>
                        <SelectTrigger className="w-[130px]" aria-label="Tag"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ANY}>Any tag</SelectItem>
                            {tags.map((t) => <SelectItem key={t} value={t}>#{t}</SelectItem>)}
                        </SelectContent>
                    </Select>
                )}
                {sources.length > 0 && (
                    <Select value={params.get("source") ?? ANY} onValueChange={(v) => set("source", v)}>
                        <SelectTrigger className="w-[150px]" aria-label="Source"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ANY}>All sources</SelectItem>
                            <SelectItem value="local">TaskTrove</SelectItem>
                            {sources.map((s) => <SelectItem key={s} value={s}>{providerInfo(s)?.name ?? s}</SelectItem>)}
                        </SelectContent>
                    </Select>
                )}
                <Select value={params.get("sort") ?? "due"} onValueChange={(v) => set("sort", v === "due" ? null : v)}>
                    <SelectTrigger className="w-[150px]" aria-label="Sort"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="due">Sort: Due date</SelectItem>
                        <SelectItem value="priority">Sort: Priority</SelectItem>
                        <SelectItem value="created">Sort: Newest</SelectItem>
                        <SelectItem value="updated">Sort: Recently updated</SelectItem>
                    </SelectContent>
                </Select>
                {hasFilters && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setQ("");
                            router.replace(status === "open" ? pathname : `${pathname}?status=${status}`, { scroll: false });
                        }}
                    >
                        <Cross2Icon className="mr-1" />Clear
                    </Button>
                )}
            </div>
        </div>
    );
}
