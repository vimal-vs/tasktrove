import type { Metadata } from "next";
import { DownloadIcon } from "@radix-ui/react-icons";
import { requireUser } from "@/src/lib/session";
import { PageHeader, Panel } from "@/src/components/app/PageHeader";
import SettingsForm from "@/src/components/app/SettingsForm";
import ThemeSwitcher from "@/src/components/ThemeSwitcher";
import SoundToggle from "@/src/components/app/SoundToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/src/components/ui/avatar";

export const metadata: Metadata = { title: "Settings" };

const shortcuts = [
    ["N", "New task"],
    ["Ctrl / ⌘ + K", "Search and jump anywhere"],
    ["Esc", "Close dialogs and panels"],
];

export default async function SettingsPage() {
    const user = await requireUser();
    const link = "inline-flex h-9 items-center gap-1.5 rounded-md border border-neutral-200 px-3 text-sm hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900";

    return (
        <>
            <PageHeader title="Settings" />
            <div className="grid max-w-3xl gap-6">
                <Panel title="Profile">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                            {user.image && <AvatarImage src={user.image} alt="" referrerPolicy="no-referrer" />}
                            <AvatarFallback>{(user.name ?? user.email)[0]?.toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="font-medium">{user.name ?? "—"}</div>
                            <div className="text-sm text-neutral-500">{user.email}</div>
                            <div className="text-xs text-neutral-500">Signed in with Google</div>
                        </div>
                    </div>
                </Panel>

                <Panel title="Preferences">
                    <SettingsForm emailReminders={user.emailReminders} timezone={user.timezone} />
                </Panel>

                <Panel title="Appearance">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-neutral-500">Light, dark, or follow your system.</p>
                        <ThemeSwitcher />
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-4 dark:border-neutral-800">
                        <div>
                            <p className="text-sm font-medium">Sound effects</p>
                            <p className="text-sm text-neutral-500">Short sounds when you complete, add or delete tasks.</p>
                        </div>
                        <SoundToggle variant="switch" />
                    </div>
                </Panel>

                <Panel title="Your data">
                    <p className="mb-3 text-sm text-neutral-500">Download every task, subtask, tag and link you&apos;ve created.</p>
                    <div className="flex gap-2">
                        <a href="/api/export?format=csv" className={link}><DownloadIcon />CSV</a>
                        <a href="/api/export?format=json" className={link}><DownloadIcon />JSON</a>
                    </div>
                </Panel>

                <Panel title="Keyboard shortcuts">
                    <dl className="grid gap-2 text-sm">
                        {shortcuts.map(([k, v]) => (
                            <div key={k} className="flex justify-between">
                                <dt className="text-neutral-600 dark:text-neutral-400">{v}</dt>
                                <dd><kbd className="rounded border border-neutral-200 px-1.5 py-0.5 text-xs dark:border-neutral-700">{k}</kbd></dd>
                            </div>
                        ))}
                    </dl>
                </Panel>
            </div>
        </>
    );
}
