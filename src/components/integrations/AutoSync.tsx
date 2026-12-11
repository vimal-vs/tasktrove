"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { syncIfStale } from "@/src/actions/integrations";

/** Once per page load, quietly sync connected apps that are stale, then refresh if anything changed. */
export default function AutoSync({ enabled }: { enabled: boolean }) {
    const router = useRouter();
    const ran = useRef(false);
    useEffect(() => {
        if (!enabled || ran.current) return;
        ran.current = true;
        // The Integrations card runs the first sync itself after connecting; don't race it.
        if (new URLSearchParams(window.location.search).has("connected")) return;
        syncIfStale()
            .then(({ changed }) => changed && router.refresh())
            .catch(() => undefined);
    }, [enabled, router]);
    return null;
}
