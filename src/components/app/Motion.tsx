"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/src/lib/utils";

function prefersReducedMotion() {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CountUp({ value, duration = 900, suffix = "" }: { value: number; duration?: number; suffix?: string }) {
    const [shown, setShown] = useState(value);
    const from = useRef(0);

    useEffect(() => {
        if (prefersReducedMotion()) {
            setShown(value);
            from.current = value;
            return;
        }
        const start = performance.now();
        const a = from.current;
        let raf = 0;
        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setShown(Math.round(a + (value - a) * eased));
            if (t < 1) raf = requestAnimationFrame(tick);
            else from.current = value;
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [value, duration]);

    return (
        <span className="tabular-nums">
            {shown}
            {suffix}
        </span>
    );
}

export function Burst({ className }: { className?: string }) {
    const colors = ["bg-orange-400", "bg-red-500", "bg-amber-400", "bg-orange-500", "bg-rose-400", "bg-yellow-400"];
    return (
        <span className={cn("pointer-events-none absolute left-1/2 top-1/2", className)} aria-hidden>
            {Array.from({ length: 8 }, (_, i) => (
                <span
                    key={i}
                    className={cn("absolute left-0 top-0 h-1.5 w-1.5 rounded-full motion-safe:animate-burst", colors[i % colors.length])}
                    style={{ ["--angle" as string]: `${i * 45}deg` }}
                />
            ))}
        </span>
    );
}

export function ProgressRing({
    value,
    size = 64,
    stroke = 7,
    children,
}: {
    value: number;
    size?: number;
    stroke?: number;
    children?: React.ReactNode;
}) {
    const [shown, setShown] = useState(0);
    useEffect(() => {
        const id = requestAnimationFrame(() => setShown(Math.max(0, Math.min(100, value))));
        return () => cancelAnimationFrame(id);
    }, [value]);
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    return (
        <div className="relative shrink-0" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90" aria-hidden>
                <defs>
                    <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#fb923c" />
                        <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                </defs>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-neutral-200 dark:stroke-neutral-800" />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke="url(#ring-grad)"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={c - (shown / 100) * c}
                    className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">{children}</div>
        </div>
    );
}
