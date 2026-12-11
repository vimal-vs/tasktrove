"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { syncIfStale } from "@/src/actions/integrations";

export default function AutoSync({ enabled }: { enabled: boolean }) {
    const router = useRouter();
    const ran = useRef(false);
    useEffect(() => {
        if (!enabled || ran.current) return;
        ran.current = true;
        if (new URLSearchParams(window.location.search).has("connected")) return;
        syncIfStale()
            .then(({ changed }) => changed && router.refresh())
            .catch(() => undefined);
    }, [enabled, router]);
    return null;
}
