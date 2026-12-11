"use client";

import { ReactNode, useRef } from "react";
import { LockClosedIcon } from "@radix-ui/react-icons";
import { cn } from "@/src/lib/utils";
import { useInView } from "./motion";

function Card({ title, line, className, children, delay = 0 }: { title: string; line: string; className?: string; children: (on: boolean) => ReactNode; delay?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const on = useInView(ref, { threshold: 0.3 });
    return (
        <div
            ref={ref}
            className={cn(
                "card-lift group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-neutral-800 dark:bg-neutral-900",
                on ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
                "motion-reduce:translate-y-0 motion-reduce:opacity-100",
                className
            )}
            style={{ transitionDelay: `${delay}ms` }}
        >
            <div className="flex min-h-[120px] flex-1 items-center justify-center">{children(on)}</div>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-0.5 text-sm text-neutral-500">{line}</p>
        </div>
    );
}

function Bars({ on }: { on: boolean }) {
    const h = [40, 65, 50, 85, 70, 95, 60];
    return (
        <div className="flex h-24 w-full max-w-[220px] items-end gap-2">
            {h.map((v, i) => (
                <div key={i} className="flex-1 rounded-t-md bg-neutral-100 dark:bg-neutral-800">
                    <div
                        className="w-full rounded-t-md bg-gradient-to-t from-orange-500 to-amber-400 transition-[height] duration-700 ease-out"
                        style={{ height: on ? `${v}px` : "0px", transitionDelay: `${i * 70}ms` }}
                    />
                </div>
            ))}
        </div>
    );
}

function Ring({ on }: { on: boolean }) {
    return (
        <div className="relative h-24 w-24">
            <svg viewBox="0 0 80 80" className="-rotate-90" aria-hidden>
                <circle cx="40" cy="40" r="34" fill="none" strokeWidth="8" className="stroke-neutral-100 dark:stroke-neutral-800" />
                <circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    strokeWidth="8"
                    strokeLinecap="round"
                    className="stroke-orange-500 transition-[stroke-dashoffset] duration-1000 ease-out"
                    strokeDasharray="213.6"
                    strokeDashoffset={on ? 213.6 * 0.2 : 213.6}
                />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold">80%</span>
                <span className="text-[10px] text-neutral-500">🔥 12 days</span>
            </span>
        </div>
    );
}

function Calendar({ on }: { on: boolean }) {
    const colors = ["bg-sky-500", "bg-blue-600", "bg-neutral-500", "bg-orange-500"];
    return (
        <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 21 }, (_, i) => (
                <div key={i} className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-50 dark:bg-neutral-800/60">
                    {[2, 4, 5, 9, 11, 15, 17, 19].includes(i) && (
                        <span
                            className={cn("h-2 w-2 rounded-full transition-all duration-300", colors[i % 4], on ? "scale-100 opacity-100" : "scale-0 opacity-0")}
                            style={{ transitionDelay: `${i * 45}ms` }}
                        />
                    )}
                </div>
            ))}
        </div>
    );
}

function Sync() {
    return (
        <div className="relative flex w-full max-w-[240px] items-center justify-between">
            <span className="z-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 px-2.5 py-1.5 text-xs font-semibold text-white shadow">TaskTrove</span>
            <div className="absolute inset-x-16 top-1/2 h-px -translate-y-1/2 bg-neutral-200 dark:bg-neutral-700">
                <span className="absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-orange-500 motion-safe:animate-travel" />
                <span className="absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-sky-500 motion-safe:animate-travel [animation-delay:1.2s] [animation-direction:reverse]" />
            </div>
            <span className="z-10 grid gap-1">
                {["Google", "To Do", "Notion"].map((n) => (
                    <span key={n} className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium dark:border-neutral-700 dark:bg-neutral-800">
                        {n}
                    </span>
                ))}
            </span>
        </div>
    );
}

function Keys() {
    const key = "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white px-2.5 text-sm font-semibold dark:border-neutral-700 dark:bg-neutral-800";
    return (
        <div className="flex items-center gap-2">
            <span className={cn(key, "motion-safe:animate-key-press")}>N</span>
            <span className="text-neutral-400">·</span>
            <span className={cn(key, "motion-safe:animate-key-press [animation-delay:1.2s]")}>Ctrl</span>
            <span className={cn(key, "motion-safe:animate-key-press [animation-delay:1.2s]")}>K</span>
        </div>
    );
}

function Mail({ on }: { on: boolean }) {
    return (
        <div className={cn("w-full max-w-[220px] rounded-xl border border-neutral-200 bg-white p-3 shadow-sm transition-all duration-700 dark:border-neutral-700 dark:bg-neutral-800", on ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0")}>
            <div className="text-[11px] text-neutral-500">8:00 AM · TaskTrove</div>
            <div className="mt-1 text-sm font-semibold">3 tasks due today</div>
            <div className="mt-2 grid gap-1">
                {["w-4/5", "w-3/5", "w-2/3"].map((w, i) => (
                    <span key={i} className={cn("h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-700", w)} />
                ))}
            </div>
        </div>
    );
}

export default function FeatureBento() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card title="Two-way sync" line="Tick it here, it's done there too." className="lg:col-span-2">
                {() => <Sync />}
            </Card>
            <Card title="Your day at a glance" line="Progress ring and streak." delay={80}>
                {(on) => <Ring on={on} />}
            </Card>
            <Card title="One calendar" line="Every due date, every app." delay={0}>
                {(on) => <Calendar on={on} />}
            </Card>
            <Card title="Analytics" line="See how much you finish." delay={80}>
                {(on) => <Bars on={on} />}
            </Card>
            <Card title="Keyboard-fast" line="N for new task. Ctrl K to jump." delay={160}>
                {() => <Keys />}
            </Card>
            <Card title="One morning email" line="What's due today, across all apps." className="lg:col-span-2" delay={0}>
                {(on) => <Mail on={on} />}
            </Card>
            <Card title="Private by design" line="Encrypted tokens. Export or leave any time." delay={80}>
                {(on) => (
                    <span
                        className={cn(
                            "flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 transition-all duration-700 dark:bg-orange-950/50 dark:text-orange-400",
                            on ? "rotate-0 scale-100" : "-rotate-12 scale-75"
                        )}
                    >
                        <LockClosedIcon className="h-7 w-7" />
                    </span>
                )}
            </Card>
        </div>
    );
}
