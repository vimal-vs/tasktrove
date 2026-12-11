"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { CheckCircledIcon, ExclamationTriangleIcon, ReloadIcon, UpdateIcon } from "@radix-ui/react-icons";
import { disconnect, syncNow } from "@/src/actions/integrations";
import { CONNECT_COOKIE, GOOGLE_TASKS_SCOPE, ProviderInfo } from "@/src/lib/integrations/providers";
import { Button } from "../ui/button";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
} from "../ui/alert-dialog";
import { toast } from "../ui/use-toast";
import { SourceBadge } from "./SourceBadge";

export interface IntegrationState {
    status: "ACTIVE" | "ERROR" | "NEEDS_RECONNECT";
    lastSyncedAt: string | null;
    lastError: string | null;
    imported: number;
    accountLabel: string | null;
    canEdit?: boolean;
}

function connect(provider: ProviderInfo) {
    if (provider.key === "google_tasks") {
        document.cookie = `${CONNECT_COOKIE}=google_tasks; path=/; max-age=600; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
        signIn(
            "google",
            { callbackUrl: `/integrations?connected=${provider.key}` },
            {
                scope: `openid email profile ${GOOGLE_TASKS_SCOPE}`,
                access_type: "offline",
                prompt: "consent",
                include_granted_scopes: "true",
            }
        );
        return;
    }
    window.location.href = `/api/integrations/${provider.key}/connect`;
}

function Linkified({ text }: { text: string }) {
    const parts = text.split(/(https:\/\/\S+)/g);
    return (
        <>
            {parts.map((p, i) =>
                p.startsWith("https://") ? (
                    <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="break-all font-medium underline">
                        {p.includes("google.com") ? "open Google Cloud" : "open link"}
                    </a>
                ) : (
                    <span key={i}>{p}</span>
                )
            )}
        </>
    );
}

function ago(iso: string | null): string {
    if (!iso) return "never";
    const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins} min ago`;
    const h = Math.round(mins / 60);
    if (h < 24) return `${h} h ago`;
    return `${Math.round(h / 24)} d ago`;
}

export default function IntegrationCard({
    provider,
    state,
    justConnected,
    configured = true,
}: {
    provider: ProviderInfo;
    state: IntegrationState | null;
    justConnected?: boolean;
    configured?: boolean;
}) {
    const [connecting, setConnecting] = useState(false);
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const [confirm, setConfirm] = useState(false);
    const started = useRef(false);
    const soon = provider.status === "soon";

    const sync = (full = false) =>
        startTransition(async () => {
            let out: Awaited<ReturnType<typeof syncNow>>;
            try {
                out = await syncNow(provider.key, full);
            } catch {
                out = { ok: false, error: "Couldn't reach the server. Try again.", reconnect: false };
            }
            if (out.ok) {
                const { created, updated, deleted } = out.result;
                toast({
                    title: `${provider.name} synced`,
                    description: created + updated + deleted ? `${created} new, ${updated} updated, ${deleted} removed` : "Everything was already up to date.",
                    duration: 3000,
                });
            } else {
                toast({ title: `${provider.name} sync failed`, description: out.error, variant: "destructive" });
            }
            router.refresh();
        });

    useEffect(() => {
        if (justConnected && state && !started.current) {
            started.current = true;
            window.history.replaceState(null, "", "/integrations");
            sync(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [justConnected, state]);

    const remove = (mode: "keep" | "delete") =>
        startTransition(async () => {
            setConfirm(false);
            await disconnect(provider.key, mode);
            toast({ title: `${provider.name} disconnected`, duration: 2000 });
            router.refresh();
        });

    return (
        <div className={`flex flex-col rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 ${soon ? "opacity-80" : "card-lift"}`}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="font-semibold">{provider.name}</h2>
                        {soon && <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">Coming soon</span>}
                    </div>
                    <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{provider.description}</p>
                </div>
                <SourceBadge source={provider.key} />
            </div>

            {state && (
                <div className="mt-4 grid gap-1 text-sm">
                    {state.status === "ACTIVE" && (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                            <CheckCircledIcon /> Connected{state.accountLabel ? ` as ${state.accountLabel}` : ""} · {state.imported} task
                            {state.imported === 1 ? "" : "s"} imported
                        </span>
                    )}
                    {state.status !== "ACTIVE" && (
                        <span className="inline-flex items-start gap-1.5 text-red-600 dark:text-red-400">
                            <ExclamationTriangleIcon className="mt-0.5 shrink-0" />
                            <span>
                                {state.status === "NEEDS_RECONNECT" ? "Needs reconnecting" : "Last sync failed"}
                                {state.lastError ? ": " : ""}
                                {state.lastError && <Linkified text={state.lastError} />}
                            </span>
                        </span>
                    )}
                    {state.status === "ACTIVE" &&
                        (state.canEdit ? (
                            <span className="text-xs text-neutral-600 dark:text-neutral-400">Two-way sync: changes you make in TaskTrove are saved to {provider.name}.</span>
                        ) : (
                            <span className="text-xs text-amber-700 dark:text-amber-400">
                                Read-only: edits stay in TaskTrove.{" "}
                                <button
                                    type="button"
                                    className="font-medium underline underline-offset-2 disabled:opacity-60"
                                    disabled={connecting}
                                    onClick={() => {
                                        setConnecting(true);
                                        connect(provider);
                                    }}
                                >
                                    Reconnect to allow editing
                                </button>
                            </span>
                        ))}
                    <span className="text-xs text-neutral-500" suppressHydrationWarning>
                        Last synced {ago(state.lastSyncedAt)} · syncs automatically every 15 minutes while you use TaskTrove
                    </span>
                </div>
            )}

            <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {soon ? (
                    <Button variant="outline" size="sm" disabled>Not available yet</Button>
                ) : !configured && !state ? (
                    <span className="text-xs text-neutral-500">Not set up on this server yet. See the README for the keys it needs.</span>
                ) : !state ? (
                    <Button
                        size="sm"
                        disabled={connecting}
                        onClick={() => {
                            setConnecting(true);
                            connect(provider);
                        }}
                    >
                        {connecting && <ReloadIcon className="mr-1.5 animate-spin" />}
                        Connect {provider.name}
                    </Button>
                ) : state.status === "NEEDS_RECONNECT" ? (
                    <>
                        <Button size="sm" disabled={connecting} onClick={() => { setConnecting(true); connect(provider); }}>
                            {connecting && <ReloadIcon className="mr-1.5 animate-spin" />}
                            Reconnect
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirm(true)} disabled={pending}>Disconnect</Button>
                    </>
                ) : (
                    <>
                        <Button size="sm" onClick={() => sync(false)} disabled={pending}>
                            {pending ? <ReloadIcon className="mr-1.5 animate-spin" /> : <UpdateIcon className="mr-1.5" />}
                            Sync now
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => sync(true)} disabled={pending} title={`Re-read everything from ${provider.name} and remove tasks deleted there`}>
                            Full resync
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirm(true)} disabled={pending}>Disconnect</Button>
                    </>
                )}
            </div>

            <AlertDialog open={confirm} onOpenChange={setConfirm}>
                <AlertDialogContent>
                    <AlertDialogTitle>Disconnect {provider.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        TaskTrove will stop syncing. You can keep the {state?.imported ?? 0} imported task(s) as regular TaskTrove tasks, or remove them.
                        Nothing in {provider.name} itself is changed.
                        {provider.revokeUrl && (
                            <>
                                {" "}To also revoke TaskTrove&apos;s access,{" "}
                                <a href={provider.revokeUrl} target="_blank" rel="noopener noreferrer" className="underline">
                                    manage connected apps in {provider.name}
                                </a>
                                .
                            </>
                        )}
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <Button variant="outline" onClick={() => remove("keep")}>Keep tasks</Button>
                        <Button className="bg-red-600 text-white hover:bg-red-700" onClick={() => remove("delete")}>Remove imported tasks</Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
