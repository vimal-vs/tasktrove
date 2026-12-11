"use client";

import { useState } from "react";
import { CalendarIcon, Cross2Icon } from "@radix-ui/react-icons";
import { format } from "date-fns";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { cn } from "@/src/lib/utils";

/** Value is a local-time calendar day (see fromPickerDate / toPickerDate for storage). */
export default function DueDatePicker({
    value,
    onChange,
    className,
}: {
    value: Date | undefined;
    onChange: (d: Date | undefined) => void;
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const quick = [
        { label: "Today", days: 0 },
        { label: "Tomorrow", days: 1 },
        { label: "Next week", days: 7 },
    ];

    return (
        <div className={cn("flex items-center gap-1", className)}>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        className={cn("flex-1 justify-start text-left font-normal", !value && "text-neutral-500")}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {value ? format(value, "EEE, d MMM yyyy") : "No due date"}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <div className="flex gap-1 border-b border-neutral-200 p-2 dark:border-neutral-800">
                        {quick.map((q) => (
                            <Button
                                key={q.label}
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => {
                                    const d = new Date(today);
                                    d.setDate(d.getDate() + q.days);
                                    onChange(d);
                                    setOpen(false);
                                }}
                            >
                                {q.label}
                            </Button>
                        ))}
                    </div>
                    <Calendar
                        mode="single"
                        selected={value}
                        defaultMonth={value}
                        onSelect={(d) => {
                            onChange(d ?? undefined);
                            setOpen(false);
                        }}
                        autoFocus
                    />
                </PopoverContent>
            </Popover>
            {value && (
                <Button type="button" size="icon" variant="ghost" aria-label="Clear due date" onClick={() => onChange(undefined)}>
                    <Cross2Icon className="h-4 w-4" />
                </Button>
            )}
        </div>
    );
}
