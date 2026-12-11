"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { ReloadIcon } from "@radix-ui/react-icons";
import { cn } from "@/src/lib/utils";

export default function DemoButton({ className, children = "Try the demo" }: { className?: string; children?: React.ReactNode }) {
    const [state, setState] = useState<"idle" | "loading" | "error">("idle");
    async function start() {
        setState("loading");
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const res = await signIn("demo", { tz, redirect: false });
        if (res?.ok && !res.error) window.location.assign("/dashboard");
        else setState("error");
    }
    return (
        <div className="flex flex-col items-center gap-1.5">
            <button type="button" onClick={start} disabled={state === "loading"} className={cn("inline-flex items-center justify-center gap-2 disabled:opacity-70", className)}>
                {state === "loading" && <ReloadIcon className="h-4 w-4 animate-spin" />}
                {state === "loading" ? "Setting up your demo…" : children}
            </button>
            {state === "error" && <p role="alert" className="text-xs text-red-600 dark:text-red-400">Couldn&apos;t start the demo. Please try again in a moment.</p>}
        </div>
    );
}
