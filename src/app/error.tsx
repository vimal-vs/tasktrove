"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "../components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
            <h1 className="text-2xl font-semibold">Something went wrong</h1>
            <p className="max-w-md text-sm text-neutral-500">An unexpected error occurred. You can try again, or head back to your dashboard.</p>
            <div className="flex gap-2">
                <Button onClick={reset}>Try again</Button>
                <Button variant="outline" asChild><Link href="/dashboard">Dashboard</Link></Button>
            </div>
        </div>
    );
}
