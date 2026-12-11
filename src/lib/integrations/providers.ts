
export type ProviderKey = "google_tasks" | "todoist" | "microsoft_todo" | "notion" | "github" | "ical";

export interface ProviderInfo {
    key: ProviderKey;
    name: string;
    shortName: string;
    description: string;
    status: "available" | "soon";
    badgeClass: string;
    revokeUrl?: string;
}

export const PROVIDERS: ProviderInfo[] = [
    {
        key: "google_tasks",
        name: "Google Tasks",
        shortName: "Google",
        description: "Two-way sync with your Google Tasks lists: due dates, notes, subtasks and completion history.",
        status: "available",
        revokeUrl: "https://myaccount.google.com/connections",
        badgeClass: "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-900",
    },
    {
        key: "microsoft_todo",
        name: "Microsoft To Do",
        shortName: "To Do",
        description: "Lists, steps, importance and due dates from Microsoft To Do, including Outlook flagged email. Personal and work accounts.",
        status: "available",
        revokeUrl: "https://account.live.com/consent/Manage",
        badgeClass: "bg-blue-50 text-blue-800 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-900",
    },
    {
        key: "notion",
        name: "Notion",
        shortName: "Notion",
        description: "To-do checklists in your pages and task databases (date, checkbox or status) become collections. You pick what to share.",
        status: "available",
        revokeUrl: "https://www.notion.so/profile/integrations",
        badgeClass: "bg-neutral-100 text-neutral-800 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-neutral-700",
    },
    {
        key: "todoist",
        name: "Todoist",
        shortName: "Todoist",
        description: "Projects, priorities and labels map straight onto collections, priority and tags.",
        status: "soon",
        badgeClass: "bg-red-50 text-red-800 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-900",
    },
    {
        key: "github",
        name: "GitHub Issues",
        shortName: "GitHub",
        description: "Issues assigned to you, with their repository as the collection.",
        status: "soon",
        badgeClass: "bg-neutral-100 text-neutral-800 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-neutral-700",
    },
    {
        key: "ical",
        name: "Calendar feed",
        shortName: "Calendar",
        description: "Subscribe to your TaskTrove due dates from Google Calendar, Outlook or Apple Calendar.",
        status: "soon",
        badgeClass: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900",
    },
];

export function providerInfo(key: string | null | undefined): ProviderInfo | undefined {
    return PROVIDERS.find((p) => p.key === key);
}

export const CONNECT_COOKIE = "tt_connect";
export const GOOGLE_TASKS_SCOPE = "https://www.googleapis.com/auth/tasks";
export const GOOGLE_TASKS_READONLY_SCOPE = "https://www.googleapis.com/auth/tasks.readonly";
