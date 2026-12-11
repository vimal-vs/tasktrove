"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function NavProgress() {
    const pathname = usePathname();
    const search = useSearchParams();
    const [state, setState] = useState<"idle" | "loading" | "done">("idle");
    const timer = useRef<ReturnType<typeof setTimeout>>();

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const a = (e.target as HTMLElement | null)?.closest("a");
            if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
            const url = new URL(a.href, window.location.href);
            if (url.origin !== window.location.origin || url.pathname.startsWith("/api/")) return;
            if (url.pathname === window.location.pathname && url.search === window.location.search) return;
            clearTimeout(timer.current);
            setState("loading");
        };
        document.addEventListener("click", onClick, true);
        return () => document.removeEventListener("click", onClick, true);
    }, []);

    useEffect(() => {
        setState((s) => (s === "loading" ? "done" : s));
        timer.current = setTimeout(() => setState("idle"), 400);
        return () => clearTimeout(timer.current);
    }, [pathname, search]);

    if (state === "idle") return null;
    return (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 overflow-hidden" role="progressbar" aria-label="Loading page">
            {state === "loading" ? (
                <div className="h-full w-full origin-left bg-gradient-to-r from-orange-400 via-red-500 to-orange-400 motion-safe:animate-progress-bar" />
            ) : (
                <div className="h-full w-full bg-gradient-to-r from-orange-400 to-red-500 transition-opacity duration-300 animate-fade-in" />
            )}
        </div>
    );
}
