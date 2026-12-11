import "server-only";

import { ReconnectError } from "./google";
import { applySnapshots, dateOnlyToLocal, detachMissingLists, ExternalTask, fetchJson, Snapshot, SourceMeta, SyncResult } from "./engine";
import { getAccessToken, OAuthProvider, tokenRequest } from "./oauth";

export const SOURCE = "microsoft_todo";
const AUTH = "https://login.microsoftonline.com/common/oauth2/v2.0";
const GRAPH = "https://graph.microsoft.com/v1.0";
const SCOPE = "offline_access User.Read Tasks.ReadWrite";
const LEGACY_SCOPE = "offline_access User.Read Tasks.Read";
const MAX_PAGES = 50;
const META: SourceMeta = { key: SOURCE, label: "To Do", color: "rosebud", fallbackTitle: "Microsoft To Do" };

function form(params: Record<string, string>, scope: string = SCOPE) {
    return {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            client_id: process.env.MICROSOFT_CLIENT_ID ?? "",
            client_secret: process.env.MICROSOFT_CLIENT_SECRET ?? "",
            scope,
            ...params,
        }).toString(),
    };
}

async function graph(token: string, url: string): Promise<any> {
    return fetchJson(url.startsWith("http") ? url : `${GRAPH}${url}`, { headers: { Authorization: `Bearer ${token}` } }, (status, body) => {
        if (status === 401) throw new ReconnectError("Microsoft access expired or was revoked. Reconnect to continue syncing.");
        if (status === 403) throw new ReconnectError("TaskTrove doesn't have permission to read your Microsoft To Do tasks. Reconnect and allow access.");
        let msg = body;
        try {
            msg = JSON.parse(body)?.error?.message ?? body;
        } catch {}
        throw new Error(`Microsoft Graph error ${status}: ${String(msg).slice(0, 200)}`);
    });
}

export const microsoftOAuth: OAuthProvider = {
    key: SOURCE,
    configured: () => !!process.env.MICROSOFT_CLIENT_ID && !!process.env.MICROSOFT_CLIENT_SECRET,
    authorizeUrl: (state, redirectUri) =>
        `${AUTH}/authorize?${new URLSearchParams({
            client_id: process.env.MICROSOFT_CLIENT_ID ?? "",
            response_type: "code",
            redirect_uri: redirectUri,
            response_mode: "query",
            scope: SCOPE,
            state,
            prompt: "select_account",
        })}`,
    exchangeCode: async (code, redirectUri) => {
        const t = await tokenRequest(`${AUTH}/token`, form({ grant_type: "authorization_code", code, redirect_uri: redirectUri }));
        let accountLabel: string | null = null;
        try {
            const me = await graph(t.access_token, "/me?$select=mail,userPrincipalName,displayName");
            accountLabel = me.mail || me.userPrincipalName || me.displayName || null;
        } catch {}
        return { accessToken: t.access_token, refreshToken: t.refresh_token, expiresIn: t.expires_in, scope: t.scope ?? SCOPE, accountLabel };
    },
    refresh: async (refreshToken, scope) => {
        const granted = scope && /Tasks\.ReadWrite/i.test(scope) ? SCOPE : LEGACY_SCOPE;
        const t = await tokenRequest(`${AUTH}/token`, form({ grant_type: "refresh_token", refresh_token: refreshToken }, granted));
        return { accessToken: t.access_token, refreshToken: t.refresh_token, expiresIn: t.expires_in, scope: t.scope ?? granted };
    },
};

interface MsList {
    id: string;
    displayName: string;
    wellknownListName?: string;
}
interface MsDateTime {
    dateTime: string;
    timeZone: string;
}
interface MsChecklistItem {
    id: string;
    displayName: string;
    isChecked: boolean;
    checkedDateTime?: string;
}
interface MsTask {
    id: string;
    title: string;
    status: "notStarted" | "inProgress" | "completed" | "waitingOnOthers" | "deferred";
    importance: "low" | "normal" | "high";
    body?: { content: string; contentType: "text" | "html" };
    dueDateTime?: MsDateTime | null;
    completedDateTime?: MsDateTime | null;
    lastModifiedDateTime: string;
    checklistItems?: MsChecklistItem[];
}

async function all<T>(token: string, url: string): Promise<T[]> {
    const items: T[] = [];
    let next: string | undefined = url;
    for (let i = 0; next && i < MAX_PAGES; i++) {
        const page: { value: T[]; "@odata.nextLink"?: string } = await graph(token, next);
        items.push(...page.value);
        next = page["@odata.nextLink"];
    }
    return items;
}

function msUtc(dt?: MsDateTime | null): Date | null {
    if (!dt?.dateTime) return null;
    const d = new Date(/z$|[+-]\d\d:?\d\d$/i.test(dt.dateTime) ? dt.dateTime : `${dt.dateTime}Z`);
    return isNaN(d.getTime()) ? null : d;
}

function htmlToText(html: string): string {
    return html
        .replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

export function mapMicrosoftTask(t: MsTask, tz: string): ExternalTask[] {
    const updatedAt = new Date(t.lastModifiedDateTime);
    const notes = t.body?.content ? (t.body.contentType === "html" ? htmlToText(t.body.content) : t.body.content.trim()) : null;
    const done = t.status === "completed";
    const parent: ExternalTask = {
        id: t.id,
        title: t.title ?? "",
        notes,
        done,
        completedAt: done ? msUtc(t.completedDateTime) : null,
        due: t.dueDateTime?.dateTime ? dateOnlyToLocal(t.dueDateTime.dateTime, tz) : null,
        updatedAt,
        url: `https://to-do.office.com/tasks/id/${encodeURIComponent(t.id)}/details`,
        priority: t.importance === "high" ? "HIGH" : t.importance === "low" ? "LOW" : undefined,
    };
    const steps: ExternalTask[] = (t.checklistItems ?? []).map((c) => ({
        id: `${t.id}:${c.id}`,
        title: c.displayName ?? "",
        done: c.isChecked,
        completedAt: c.isChecked && c.checkedDateTime ? new Date(c.checkedDateTime) : null,
        updatedAt,
        parentId: t.id,
    }));
    return [parent, ...steps];
}

async function fetchTasks(token: string, listId: string): Promise<MsTask[]> {
    const base = `/me/todo/lists/${encodeURIComponent(listId)}/tasks?$top=100`;
    try {
        return await all<MsTask>(token, `${base}&$expand=checklistItems`);
    } catch (e) {
        if (e instanceof ReconnectError) throw e;
        return all<MsTask>(token, base);
    }
}

export async function syncMicrosoftTodo(email: string, tz: string): Promise<SyncResult> {
    const token = await getAccessToken(email, microsoftOAuth);
    const lists = await all<MsList>(token, "/me/todo/lists?$top=100");
    const snapshots: Snapshot[] = [];
    for (const list of lists) {
        const tasks = await fetchTasks(token, list.id);
        snapshots.push({
            list: { id: list.id, title: list.wellknownListName === "flaggedEmails" ? "Flagged email" : list.displayName },
            tasks: tasks.flatMap((t) => mapMicrosoftTask(t, tz)),
            complete: true,
        });
    }
    await detachMissingLists(email, SOURCE, lists.map((l) => l.id));
    return applySnapshots(email, META, snapshots);
}
