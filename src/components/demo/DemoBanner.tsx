"use client";

import { signOut } from "next-auth/react";

export default function DemoBanner() {
    return (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-orange-200/70 bg-orange-50 px-4 py-2 text-center text-xs text-orange-900 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-200">
            <span>
                <span className="font-semibold">Demo account.</span> Sample data, try anything. It&apos;s wiped after 24 hours, and connecting real apps is turned off.
            </span>
            <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/auth/sign-in" })}
                className="rounded-md bg-orange-500 px-2.5 py-1 font-semibold text-white transition hover:bg-orange-600"
            >
                Sign up with Google
            </button>
        </div>
    );
}
