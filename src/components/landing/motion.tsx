"use client";

import { ReactNode, RefObject, useEffect, useRef, useState } from "react";
import { cn } from "@/src/lib/utils";

export function prefersReducedMotion() {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useInView<T extends Element>(ref: RefObject<T>, { once = true, threshold = 0.2, rootMargin }: { once?: boolean; threshold?: number; rootMargin?: string } = {}) {
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (typeof IntersectionObserver === "undefined") {
            setInView(true);
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    if (once) io.disconnect();
                } else if (!once) setInView(false);
            },
            { threshold, rootMargin }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [ref, once, threshold, rootMargin]);
    return inView;
}

export function Reveal({ children, className, delay = 0, as: Tag = "div" }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "li" | "section" }) {
    const ref = useRef<HTMLDivElement>(null);
    const shown = useInView(ref, { threshold: 0.15 });
    return (
        <Tag
            ref={ref as never}
            data-shown={shown}
            style={{ transitionDelay: `${delay}ms` }}
            className={cn(
                "group/reveal transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[shown=false]:translate-y-6 data-[shown=false]:opacity-0 motion-reduce:!translate-y-0 motion-reduce:!opacity-100",
                className
            )}
        >
            {children}
        </Tag>
    );
}

export function ScrollProgress() {
    const bar = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let raf = 0;
        const update = () => {
            raf = 0;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const p = max > 0 ? window.scrollY / max : 0;
            if (bar.current) bar.current.style.transform = `scaleX(${p})`;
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
        <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5" aria-hidden>
            <div ref={bar} className="h-full origin-left scale-x-0 bg-gradient-to-r from-orange-500 via-red-500 to-amber-400" />
        </div>
    );
}

export function RotatingWord({ words, interval = 2200, className }: { words: string[]; interval?: number; className?: string }) {
    const [i, setI] = useState(0);
    useEffect(() => {
        if (prefersReducedMotion()) return;
        const id = setInterval(() => setI((n) => (n + 1) % words.length), interval);
        return () => clearInterval(id);
    }, [words.length, interval]);
    return (
        <span className={cn("relative inline-block", className)}>
            <span key={words[i]} aria-hidden className="inline-block whitespace-nowrap motion-safe:animate-word-in">
                {words[i]}
            </span>
            <span className="sr-only">{words.join(", ")}</span>
        </span>
    );
}

export function CountOnView({ value, prefix = "", suffix = "", duration = 1100 }: { value: number; prefix?: string; suffix?: string; duration?: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { threshold: 0.5 });
    const [shown, setShown] = useState(0);
    useEffect(() => {
        if (!inView) return;
        if (prefersReducedMotion()) {
            setShown(value);
            return;
        }
        const start = performance.now();
        let raf = 0;
        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
            if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [inView, value, duration]);
    return (
        <span ref={ref} className="tabular-nums">
            {prefix}
            {shown}
            {suffix}
        </span>
    );
}
