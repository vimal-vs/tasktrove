"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ReloadIcon } from "@radix-ui/react-icons";
import { updateSettings } from "@/src/actions/settings";
import { Switch } from "../ui/switch";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { toast } from "../ui/use-toast";

export default function SettingsForm({ emailReminders, timezone }: { emailReminders: boolean; timezone: string }) {
    const router = useRouter();
    const [reminders, setReminders] = useState(emailReminders);
    const [tz, setTz] = useState(timezone);
    const [browserTz, setBrowserTz] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    useEffect(() => setBrowserTz(Intl.DateTimeFormat().resolvedOptions().timeZone), []);

    const zones = useMemo(() => {
        const sov = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf;
        const list = sov ? sov("timeZone") : [];
        return list.includes(timezone) ? list : [timezone, ...list];
    }, [timezone]);

    const dirty = reminders !== emailReminders || tz !== timezone;

    const save = () =>
        startTransition(async () => {
            try {
                await updateSettings({ emailReminders: reminders, timezone: tz });
                toast({ title: "Settings saved", duration: 2000 });
                router.refresh();
            } catch {
                toast({ title: "Couldn't save settings", variant: "destructive" });
            }
        });

    return (
        <div className="grid gap-6">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <Label htmlFor="reminders" className="text-sm font-medium">Daily reminder email</Label>
                    <p className="text-sm text-neutral-500">A morning digest of tasks due today and anything overdue from the past week.</p>
                </div>
                <Switch id="reminders" checked={reminders} onCheckedChange={setReminders} />
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor="tz">Timezone</Label>
                <p className="text-sm text-neutral-500">Decides what &ldquo;today&rdquo; and &ldquo;overdue&rdquo; mean for your tasks and reminders.</p>
                <div className="flex flex-wrap items-center gap-2">
                    <select
                        id="tz"
                        value={tz}
                        onChange={(e) => setTz(e.target.value)}
                        className="h-9 min-w-[240px] rounded-md border border-neutral-200 bg-transparent px-2 text-sm dark:border-neutral-800 dark:bg-neutral-950"
                    >
                        {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
                    </select>
                    {browserTz && browserTz !== tz && (
                        <Button type="button" variant="outline" size="sm" onClick={() => setTz(browserTz)}>
                            Use this device&apos;s timezone ({browserTz.replace(/_/g, " ")})
                        </Button>
                    )}
                </div>
            </div>
            <div>
                <Button onClick={save} disabled={!dirty || pending}>
                    {pending && <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />}Save changes
                </Button>
            </div>
        </div>
    );
}
