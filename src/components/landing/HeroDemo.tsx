"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, PauseIcon, PlayIcon, ResetIcon } from "@radix-ui/react-icons";
import { cn } from "@/src/lib/utils";
import { Burst } from "../app/Motion";
import { SourceBadge } from "../integrations/SourceBadge";
import { prefersReducedMotion, useInView } from "./motion";

type Source = "google_tasks" | "microsoft_todo" | "notion";

const APPS: { key: Source; name: string; short: string; dot: string }[] = [
    { key: "google_tasks", name: "Google Tasks", short: "Google", dot: "bg-sky-500" },
    { key: "microsoft_todo", name: "Microsoft To Do", short: "To Do", dot: "bg-blue-600" },
    { key: "notion", name: "Notion", short: "Notion", dot: "bg-neutral-500" },
];

const ROWS: { title: string; src: Source | null; due: string; hot?: boolean }[] = [
    { title: "Send Q4 report to finance", src: "microsoft_todo", due: "Today", hot: true },
    { title: "Review launch checklist", src: "notion", due: "Today", hot: true },
    { title: "Book dentist appointment", src: "google_tasks", due: "Tomorrow" },
    { title: "Renew car insurance", src: "google_tasks", due: "Fri" },
    { title: "Plan weekend trip", src: null, due: "Sat" },
];

const CONNECT_AT = [300, 900, 1500];
const ARRIVE_AT = [2600, 3050, 3500, 3950, 4400];
const CLICKS = [
    { row: 0, at: 6200 },
    { row: 1, at: 8200 },
];
const SYNC_DELAY = 700;
const END = 11500;

const CHAPTERS = [
    { label: "Connect", at: 0 },
    { label: "Combine", at: 2400 },
    { label: "Complete", at: 5400 },
    { label: "Synced back", at: 6800 },
];

const ROW_H = 44;

export default function HeroDemo() {
    const box = useRef<HTMLDivElement>(null);
    const visible = useInView(box, { once: false, threshold: 0.25 });
    const [t, setT] = useState(0);
    const [playing, setPlaying] = useState(true);
    const tRef = useRef(0);

    useEffect(() => {
        if (prefersReducedMotion()) {
            setPlaying(false);
            tRef.current = END - 1;
            setT(END - 1);
        }
    }, []);

    useEffect(() => {
        if (!playing || !visible) return;
        let raf = 0;
        let last = performance.now();
        const tick = (now: number) => {
            tRef.current = (tRef.current + Math.min(now - last, 100)) % END;
            last = now;
            setT(tRef.current);
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [playing, visible]);

    const seek = (ms: number) => {
        tRef.current = ms;
        setT(ms);
    };

    const connected = (i: number) => t >= CONNECT_AT[i];
    const arrived = (i: number) => t >= ARRIVE_AT[i];
    const doneAt = (row: number) => CLICKS.find((c) => c.row === row)?.at;
    const isDone = (row: number) => {
        const at = doneAt(row);
        return row === 4 ? t >= 4800 : at !== undefined && t >= at;
    };
    const syncedBack = (row: number) => {
        const at = doneAt(row);
        return at !== undefined && t >= at + SYNC_DELAY + 300;
    };
    const doneCount = ROWS.filter((_, i) => arrived(i) && isDone(i)).length;
    const total = ROWS.filter((_, i) => arrived(i)).length;
    const pct = total ? Math.round((doneCount / ROWS.length) * 100) : 0;

    const active = CLICKS.find((c) => t >= c.at - 900 && t < c.at + 500);
    const cursorOn = t >= 5400 && t < 9600;
    const pressing = CLICKS.some((c) => t >= c.at && t < c.at + 160);
    const cursor = active ? { left: 22, top: active.row * ROW_H + 22 } : { left: 260, top: ROWS.length * ROW_H + 30 };

    const toasts = CLICKS.filter((c) => t >= c.at + SYNC_DELAY && t < c.at + SYNC_DELAY + 2600).map((c) => ROWS[c.row]);
    const chapter = CHAPTERS.reduce((cur, c, i) => (t >= c.at ? i : cur), 0);

    return (
        <div ref={box} className="relative mx-auto mt-14 w-full max-w-5xl text-left">
            <div className="absolute -inset-x-10 -inset-y-8 -z-10 rounded-[3rem] bg-gradient-to-r from-orange-400/25 via-red-400/15 to-indigo-300/20 blur-3xl dark:from-orange-500/15 dark:via-red-500/10 dark:to-indigo-400/10" />

            <div className="grid gap-4 md:grid-cols-[230px_1fr] md:items-start">
                <div className="grid grid-cols-3 gap-2 md:grid-cols-1 md:gap-3 md:pt-6">
                    {APPS.map((app, i) => (
                        <div
                            key={app.key}
                            className={cn(
                                "rounded-xl border bg-white/90 p-3 shadow-sm backdrop-blur transition-all duration-500 dark:bg-neutral-900/90",
                                connected(i) ? "border-neutral-200 dark:border-neutral-800" : "border-dashed border-neutral-300 opacity-60 dark:border-neutral-700"
                            )}
                        >
                            <div className="flex items-center gap-2">
                                <span className={cn("h-2 w-2 shrink-0 rounded-full transition-colors", connected(i) ? app.dot : "bg-neutral-300 dark:bg-neutral-700")} />
                                <span className="truncate text-xs font-semibold sm:text-sm">
                                    <span className="sm:hidden">{app.short}</span>
                                    <span className="hidden sm:inline">{app.name}</span>
                                </span>
                                <span
                                    className={cn(
                                        "ml-auto hidden h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white transition-all duration-300 sm:flex",
                                        connected(i) ? "scale-100 opacity-100" : "scale-50 opacity-0"
                                    )}
                                >
                                    <CheckIcon className="h-3 w-3" />
                                </span>
                            </div>
                            <ul className="mt-2 hidden gap-1 md:grid">
                                {ROWS.map((r, ri) =>
                                    r.src === app.key ? (
                                        <li
                                            key={r.title}
                                            className={cn(
                                                "flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] transition-all duration-500",
                                                arrived(ri) && t < ARRIVE_AT[ri] + 700 ? "bg-orange-100 text-orange-900 dark:bg-orange-950/60 dark:text-orange-200" : "text-neutral-600 dark:text-neutral-400",
                                                syncedBack(ri) && t < (doneAt(ri) ?? 0) + SYNC_DELAY + 1500 && "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    "flex h-3 w-3 shrink-0 items-center justify-center rounded-full border transition-colors",
                                                    syncedBack(ri) ? "border-transparent bg-emerald-500 text-white" : "border-neutral-400 dark:border-neutral-600"
                                                )}
                                            >
                                                {syncedBack(ri) && <CheckIcon className="h-2.5 w-2.5" />}
                                            </span>
                                            <span className={cn("truncate", syncedBack(ri) && "line-through opacity-70")}>{r.title}</span>
                                        </li>
                                    ) : null
                                )}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white/95 shadow-2xl shadow-orange-900/10 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/95">
                    <div className="flex items-center gap-1.5 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
                        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                        <span className="ml-3 text-xs text-neutral-500">TaskTrove · Today</span>
                        <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-neutral-500">
                            <span className={cn("h-1.5 w-1.5 rounded-full", t >= 2400 && t < 4900 ? "animate-pulse bg-orange-500" : "bg-emerald-500")} />
                            {t >= 2400 && t < 4900 ? "Syncing…" : "Up to date"}
                        </span>
                    </div>

                    <div className="grid gap-4 p-5 sm:grid-cols-[auto_1fr]">
                        <div className="flex items-center gap-4 sm:flex-col sm:justify-center sm:border-r sm:border-neutral-200 sm:pr-6 dark:sm:border-neutral-800">
                            <div className="relative h-20 w-20">
                                <svg viewBox="0 0 80 80" className="-rotate-90" aria-hidden>
                                    <defs>
                                        <linearGradient id="demo-ring" x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="0%" stopColor="#fb923c" />
                                            <stop offset="100%" stopColor="#ef4444" />
                                        </linearGradient>
                                    </defs>
                                    <circle cx="40" cy="40" r="34" fill="none" strokeWidth="8" className="stroke-neutral-200 dark:stroke-neutral-800" />
                                    <circle
                                        cx="40"
                                        cy="40"
                                        r="34"
                                        fill="none"
                                        strokeWidth="8"
                                        stroke="url(#demo-ring)"
                                        strokeLinecap="round"
                                        strokeDasharray="213.6"
                                        strokeDashoffset={213.6 * (1 - pct / 100)}
                                        className="transition-[stroke-dashoffset] duration-700 ease-out"
                                    />
                                </svg>
                                <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold tabular-nums">{pct}%</span>
                            </div>
                            <div className="text-sm">
                                <div className="font-semibold tabular-nums">{total ? `${doneCount} of ${total} done` : "No tasks yet"}</div>
                                <div className="text-neutral-500">🔥 {doneCount >= 3 ? 13 : 12}-day streak</div>
                            </div>
                        </div>

                        <div className="relative">
                            <div
                                className={cn(
                                    "absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-neutral-400 transition-opacity duration-500",
                                    total ? "opacity-0" : "opacity-100"
                                )}
                                aria-hidden={!!total}
                            >
                                <span className="flex gap-1">
                                    {[0, 1, 2].map((d) => (
                                        <span key={d} className="h-1.5 w-1.5 rounded-full bg-orange-400 motion-safe:animate-pulse" style={{ animationDelay: `${d * 200}ms` }} />
                                    ))}
                                </span>
                                Connecting your apps…
                            </div>
                            <ul className="relative" style={{ height: ROWS.length * ROW_H }}>
                                {ROWS.map((r, i) => {
                                    const done = isDone(i);
                                    const at = doneAt(i);
                                    const bursting = at !== undefined && t >= at && t < at + 650;
                                    return (
                                        <li
                                            key={r.title}
                                            className={cn(
                                                "absolute inset-x-0 flex items-center gap-3 rounded-lg px-2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                                arrived(i) ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0",
                                                active?.row === i && "bg-orange-50/80 dark:bg-neutral-800/60"
                                            )}
                                            style={{ top: i * ROW_H, height: ROW_H }}
                                        >
                                            <span className="relative flex">
                                                {bursting && <Burst />}
                                                <span
                                                    className={cn(
                                                        "flex h-[18px] w-[18px] items-center justify-center rounded-full transition-all duration-300",
                                                        done ? "scale-100 bg-gradient-to-br from-orange-500 to-red-500 text-white" : "border border-neutral-400 dark:border-neutral-600"
                                                    )}
                                                >
                                                    {done && <CheckIcon className="h-3.5 w-3.5" />}
                                                </span>
                                            </span>
                                            <span className={cn("flex-1 truncate text-sm font-medium transition-colors duration-300", done && "text-neutral-400 line-through decoration-orange-500/70")}>
                                                {r.title}
                                            </span>
                                            {r.src && <SourceBadge source={r.src} />}
                                            <span className={cn("w-16 shrink-0 text-right text-xs", r.hot && !done ? "font-medium text-orange-600 dark:text-orange-400" : "text-neutral-500")}>
                                                {r.due}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>

                            <svg
                                viewBox="0 0 24 24"
                                className={cn(
                                    "pointer-events-none absolute z-10 h-5 w-5 drop-shadow transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]",
                                    cursorOn ? "opacity-100" : "opacity-0",
                                    pressing && "scale-75"
                                )}
                                style={{ left: cursor.left, top: cursor.top }}
                                aria-hidden
                            >
                                <path d="M4 2l15 9-6.5 1.6L9.5 19z" className="fill-neutral-900 stroke-white dark:fill-white dark:stroke-neutral-900" strokeWidth="1.5" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>

                    <div className="flex h-11 items-center justify-end gap-2 border-t border-neutral-200 px-4 dark:border-neutral-800">
                        {toasts.length === 0 ? (
                            <span className="text-[11px] text-neutral-400">{total ? "Everything in sync" : "Waiting for apps"}</span>
                        ) : (
                            toasts.map((r) => (
                                <span
                                    key={r.title}
                                    className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs text-emerald-900 motion-safe:animate-slide-in-right dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
                                >
                                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                                        <CheckIcon className="h-3 w-3" />
                                    </span>
                                    Updated in {APPS.find((a) => a.key === r.src)?.name}
                                </span>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="mx-auto mt-6 flex max-w-xl items-center gap-3">
                <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm transition hover:border-orange-300 hover:text-orange-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                    aria-label={playing ? "Pause demo" : "Play demo"}
                >
                    {playing ? <PauseIcon /> : <PlayIcon />}
                </button>
                <div className="grid flex-1 grid-cols-4 gap-1.5">
                    {CHAPTERS.map((c, i) => {
                        const end = CHAPTERS[i + 1]?.at ?? END;
                        const fill = Math.max(0, Math.min(1, (t - c.at) / (end - c.at)));
                        return (
                            <button key={c.label} type="button" onClick={() => seek(c.at)} className="group grid gap-1.5 text-left" aria-label={`Jump to ${c.label}`}>
                                <span className="h-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                                    <span className="block h-full origin-left rounded-full bg-gradient-to-r from-orange-500 to-red-500" style={{ transform: `scaleX(${fill})` }} />
                                </span>
                                <span
                                    className={cn(
                                        "whitespace-nowrap text-[11px] font-medium transition-colors",
                                        chapter === i ? "text-neutral-900 dark:text-white" : "text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300"
                                    )}
                                >
                                    {c.label}
                                </span>
                            </button>
                        );
                    })}
                </div>
                <button
                    type="button"
                    onClick={() => {
                        seek(0);
                        setPlaying(true);
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-500 transition hover:text-orange-600"
                    aria-label="Replay demo"
                >
                    <ResetIcon />
                </button>
            </div>
        </div>
    );
}
