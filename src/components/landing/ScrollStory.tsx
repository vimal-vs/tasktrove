"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { CheckIcon } from "@radix-ui/react-icons";
import { cn } from "@/src/lib/utils";

const STEPS = [
    { title: "Sign in with Google", body: "One click. No password, no card." },
    { title: "Switch on your apps", body: "Google Tasks, Microsoft To Do, Notion. Lists land in seconds." },
    { title: "Plan from one place", body: "Tick things off here. They update everywhere." },
];

function SignInVisual({ on }: { on: boolean }) {
    return (
        <div className="grid w-full max-w-xs gap-3 rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-lift dark:border-neutral-800 dark:bg-neutral-900">
            <div className="text-lg font-semibold">Welcome</div>
            <div
                className={cn(
                    "relative flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-medium transition-all duration-500 dark:border-neutral-700",
                    on && "border-orange-300 shadow-glow dark:border-orange-700"
                )}
            >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 via-emerald-500 to-amber-400 text-[9px] font-bold text-white">G</span>
                Continue with Google
                {on && <span className="absolute inset-0 rounded-lg ring-2 ring-orange-400/60 motion-safe:animate-ping" />}
            </div>
            <div className={cn("text-xs text-emerald-600 transition-opacity duration-500 dark:text-emerald-400", on ? "opacity-100" : "opacity-0")}>Signed in ✓</div>
        </div>
    );
}

function ConnectVisual({ on }: { on: boolean }) {
    const apps = [
        { name: "Google Tasks", dot: "bg-sky-500", n: 24 },
        { name: "Microsoft To Do", dot: "bg-blue-600", n: 38 },
        { name: "Notion", dot: "bg-neutral-500", n: 17 },
    ];
    return (
        <div className="grid w-full max-w-xs gap-2">
            {apps.map((a, i) => (
                <div key={a.name} className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <span className={cn("h-2.5 w-2.5 rounded-full", a.dot)} />
                    <div className="flex-1">
                        <div className="text-sm font-medium">{a.name}</div>
                        <div className={cn("text-xs text-neutral-500 transition-opacity duration-500", on ? "opacity-100" : "opacity-0")} style={{ transitionDelay: `${300 + i * 250}ms` }}>
                            {a.n} tasks imported
                        </div>
                    </div>
                    <span
                        className={cn("relative h-5 w-9 rounded-full transition-colors duration-300", on ? "bg-gradient-to-r from-orange-500 to-red-500" : "bg-neutral-200 dark:bg-neutral-700")}
                        style={{ transitionDelay: `${i * 250}ms` }}
                    >
                        <span
                            className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-300", on ? "left-[18px]" : "left-0.5")}
                            style={{ transitionDelay: `${i * 250}ms` }}
                        />
                    </span>
                </div>
            ))}
        </div>
    );
}

function PlanVisual({ on }: { on: boolean }) {
    const days = Array.from({ length: 14 }, (_, i) => i);
    const dots: Record<number, string[]> = { 1: ["bg-sky-500"], 3: ["bg-blue-600", "bg-orange-500"], 4: ["bg-neutral-500"], 8: ["bg-blue-600"], 10: ["bg-sky-500", "bg-neutral-500"], 12: ["bg-orange-500"] };
    return (
        <div className="w-full max-w-xs rounded-2xl border border-neutral-200 bg-white p-5 shadow-lift dark:border-neutral-800 dark:bg-neutral-900">
            <div className="mb-3 flex items-center justify-between text-sm font-semibold">
                December
                <span className={cn("rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700 transition-opacity dark:bg-emerald-950/60 dark:text-emerald-400", on ? "opacity-100" : "opacity-0")}>
                    All apps
                </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
                {days.map((d) => (
                    <div key={d} className={cn("flex h-10 flex-col items-center justify-start rounded-md pt-1 text-[11px]", d === 3 ? "bg-orange-50 font-semibold text-orange-700 dark:bg-orange-950/50 dark:text-orange-300" : "text-neutral-500")}>
                        {d + 8}
                        <span className="mt-1 flex gap-0.5">
                            {(dots[d] ?? []).map((c, j) => (
                                <span
                                    key={j}
                                    className={cn("h-1.5 w-1.5 rounded-full transition-all duration-300", c, on ? "scale-100 opacity-100" : "scale-0 opacity-0")}
                                    style={{ transitionDelay: `${d * 60 + j * 80}ms` }}
                                />
                            ))}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

const VISUALS: ((p: { on: boolean }) => ReactNode)[] = [(p) => <SignInVisual {...p} />, (p) => <ConnectVisual {...p} />, (p) => <PlanVisual {...p} />];

export default function ScrollStory() {
    const [active, setActive] = useState(0);
    const refs = useRef<(HTMLLIElement | null)[]>([]);

    useEffect(() => {
        let raf = 0;
        const update = () => {
            raf = 0;
            const mid = window.innerHeight / 2;
            let best = 0;
            let bestDist = Infinity;
            refs.current.forEach((el, i) => {
                if (!el) return;
                const r = el.getBoundingClientRect();
                const d = Math.abs(r.top + r.height / 2 - mid);
                if (d < bestDist) {
                    bestDist = d;
                    best = i;
                }
            });
            setActive(best);
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
            <ol className="grid gap-6 md:gap-0">
                {STEPS.map((s, i) => (
                    <li
                        key={s.title}
                        ref={(el) => {
                            refs.current[i] = el;
                        }}
                        data-step={i}
                        className="flex flex-col justify-center md:min-h-[55vh]"
                    >
                        <div className={cn("transition-all duration-500 md:opacity-30", active === i && "md:translate-x-2 md:opacity-100")}>
                            <span
                                className={cn(
                                    "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-colors duration-300",
                                    active >= i ? "bg-gradient-to-br from-orange-500 to-red-500 text-white" : "bg-neutral-200 text-neutral-500 dark:bg-neutral-800"
                                )}
                            >
                                {active > i ? <CheckIcon className="h-4 w-4" /> : i + 1}
                            </span>
                            <h3 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">{s.title}</h3>
                            <p className="mt-2 text-neutral-600 dark:text-neutral-400">{s.body}</p>
                        </div>
                        <div className="mt-6 flex justify-center md:hidden">{VISUALS[i]({ on: true })}</div>
                    </li>
                ))}
            </ol>
            <div className="relative hidden md:block">
                <div className="sticky top-[calc(50vh-150px)] flex h-[300px] items-center justify-center">
                    {VISUALS.map((V, i) => (
                        <div
                            key={i}
                            className={cn(
                                "absolute inset-0 flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                active === i ? "translate-y-0 scale-100 opacity-100" : active > i ? "-translate-y-6 scale-95 opacity-0" : "translate-y-6 scale-95 opacity-0"
                            )}
                            aria-hidden={active !== i}
                        >
                            {V({ on: active === i })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
