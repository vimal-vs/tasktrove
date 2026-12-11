import "server-only";

import prisma from "../prisma";
import { ReconnectError } from "./google";
import { applySnapshots, dateOnlyToLocal, detachMissingLists, ExternalTask, fetchJson, Snapshot, SourceMeta, SyncResult } from "./engine";
import { getAccessToken, OAuthProvider, tokenRequest } from "./oauth";


export const SOURCE = "notion";
const API = "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";
const MAX_PAGES = 50;
const MAX_SCANNED_PAGES = 100;
const MAX_DEPTH = 3;
const CONTAINERS = new Set(["toggle", "column_list", "column", "bulleted_list_item", "numbered_list_item", "callout", "quote", "synced_block", "to_do", "heading_1", "heading_2", "heading_3"]);
const META: SourceMeta = { key: SOURCE, label: "Notion", color: "metal", fallbackTitle: "Notion" };

function basicAuth() {
    const id = process.env.NOTION_CLIENT_ID ?? "";
    const secret = process.env.NOTION_CLIENT_SECRET ?? "";
    return `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`;
}

async function notion(token: string, path: string, body?: unknown): Promise<any> {
    return fetchJson(
        `${API}${path}`,
        {
            method: body ? "POST" : "GET",
            headers: { Authorization: `Bearer ${token}`, "Notion-Version": NOTION_VERSION, "Content-Type": "application/json" },
            body: body ? JSON.stringify(body) : undefined,
        },
        (status, text) => {
            if (status === 401) throw new ReconnectError("Notion access was revoked. Reconnect to continue syncing.");
            let msg = text;
            try {
                msg = JSON.parse(text)?.message ?? text;
            } catch {}
            throw new Error(`Notion error ${status}: ${String(msg).slice(0, 200)}`);
        }
    );
}

export const notionOAuth: OAuthProvider = {
    key: SOURCE,
    configured: () => !!process.env.NOTION_CLIENT_ID && !!process.env.NOTION_CLIENT_SECRET,
    authorizeUrl: (state, redirectUri) =>
        `${API}/oauth/authorize?${new URLSearchParams({
            client_id: process.env.NOTION_CLIENT_ID ?? "",
            response_type: "code",
            owner: "user",
            redirect_uri: redirectUri,
            state,
        })}`,
    exchangeCode: async (code, redirectUri) => {
        const t = await tokenRequest(`${API}/oauth/token`, {
            headers: { Authorization: basicAuth(), "Content-Type": "application/json" },
            body: JSON.stringify({ grant_type: "authorization_code", code, redirect_uri: redirectUri }),
        });
        return {
            accessToken: t.access_token,
            refreshToken: t.refresh_token ?? null,
            expiresIn: t.expires_in ?? null,
            accountLabel: t.workspace_name ?? null,
        };
    },
    refresh: async (refreshToken) => {
        const t = await tokenRequest(`${API}/oauth/token`, {
            headers: { Authorization: basicAuth(), "Content-Type": "application/json" },
            body: JSON.stringify({ grant_type: "refresh_token", refresh_token: refreshToken }),
        });
        return { accessToken: t.access_token, refreshToken: t.refresh_token ?? null, expiresIn: t.expires_in ?? null };
    },
};

interface NotionProp {
    id: string;
    name: string;
    type: string;
    status?: { options: { id: string; name: string }[]; groups: { name: string; option_ids: string[] }[] };
    select?: { options: { id: string; name: string }[] };
}
interface NotionDatabase {
    id: string;
    url: string;
    title: { plain_text: string }[];
    properties: Record<string, NotionProp>;
    archived?: boolean;
    in_trash?: boolean;
}

export interface PropertyMap {
    title: string;
    due?: string;
    done?: { name: string; kind: "checkbox" } | { name: string; kind: "status"; doneOptions: string[] };
    priority?: string;
    notes?: string;
}

function pick(props: NotionProp[], type: string, prefer: RegExp): NotionProp | undefined {
    const ofType = props.filter((p) => p.type === type);
    return ofType.find((p) => prefer.test(p.name)) ?? ofType[0];
}

export function mapProperties(db: Pick<NotionDatabase, "properties">): PropertyMap | null {
    const props = Object.values(db.properties);
    const title = props.find((p) => p.type === "title");
    if (!title) return null;

    const due = pick(props, "date", /due|deadline|date|when/i);
    const checkbox = pick(props, "checkbox", /done|complete|finished|checked/i);
    const status = pick(props, "status", /status|state|progress/i);
    let done: PropertyMap["done"];
    if (checkbox) done = { name: checkbox.name, kind: "checkbox" };
    else if (status?.status) {
        const complete = status.status.groups.find((g) => /complete|done/i.test(g.name));
        const doneIds = new Set(complete?.option_ids ?? []);
        const doneOptions = status.status.options.filter((o) => doneIds.has(o.id) || /^(done|complete|completed)$/i.test(o.name)).map((o) => o.name);
        done = { name: status.name, kind: "status", doneOptions };
    }
    if (!due && !done) return null;

    const priority = props.find((p) => (p.type === "select" || p.type === "status") && /priority|importance/i.test(p.name));
    const notes = props.find((p) => p.type === "rich_text" && /note|description|details|summary/i.test(p.name));
    return { title: title.name, due: due?.name, done, priority: priority?.name, notes: notes?.name };
}

function plain(rich: { plain_text: string }[] | undefined): string {
    return (rich ?? []).map((r) => r.plain_text).join("");
}

function priorityFrom(value: string | undefined): ExternalTask["priority"] {
    if (!value) return undefined;
    if (/high|urgent|p0|p1|critical/i.test(value)) return "HIGH";
    if (/low|p3|p4/i.test(value)) return "LOW";
    if (/med|normal|p2/i.test(value)) return "MEDIUM";
    return undefined;
}

export function mapNotionPage(page: any, map: PropertyMap, tz: string): ExternalTask {
    const p = page.properties ?? {};
    const updatedAt = new Date(page.last_edited_time);
    let done = false;
    if (map.done?.kind === "checkbox") done = !!p[map.done.name]?.checkbox;
    else if (map.done?.kind === "status") done = map.done.doneOptions.includes(p[map.done.name]?.status?.name ?? "");
    const start: string | undefined = map.due ? p[map.due]?.date?.start : undefined;
    const prio = map.priority ? p[map.priority]?.select?.name ?? p[map.priority]?.status?.name : undefined;
    return {
        id: page.id,
        title: plain(p[map.title]?.title),
        notes: map.notes ? plain(p[map.notes]?.rich_text) : null,
        done,
        completedAt: done ? updatedAt : null,
        due: start ? dateOnlyToLocal(start, tz) : null,
        updatedAt,
        url: page.url ?? null,
        priority: priorityFrom(prio),
        deleted: !!(page.archived || page.in_trash),
    };
}

interface RichText {
    plain_text: string;
    type?: string;
    mention?: { type: string; date?: { start: string } };
}

export function todoText(rich: RichText[]): { title: string; date?: string } {
    let date: string | undefined;
    const parts: string[] = [];
    for (const r of rich ?? []) {
        if (r.type === "mention" && r.mention?.type === "date" && r.mention.date?.start) {
            date ??= r.mention.date.start;
            continue;
        }
        parts.push(r.plain_text);
    }
    return { title: parts.join("").replace(/\s+/g, " ").trim(), date };
}

export function mapTodoBlock(block: any, pageUrl: string | null, parentId: string | null, tz: string): ExternalTask {
    const { title, date } = todoText(block.to_do?.rich_text ?? []);
    const updatedAt = new Date(block.last_edited_time);
    const done = !!block.to_do?.checked;
    return {
        id: block.id,
        title,
        done,
        completedAt: done ? updatedAt : null,
        due: date ? dateOnlyToLocal(date, tz) : null,
        updatedAt,
        parentId,
        url: pageUrl ? `${pageUrl}#${String(block.id).replace(/-/g, "")}` : null,
        deleted: !!(block.archived || block.in_trash),
    };
}

async function children(token: string, blockId: string): Promise<any[]> {
    const out: any[] = [];
    let cursor: string | undefined;
    for (let i = 0; i < MAX_PAGES; i++) {
        const qs = new URLSearchParams({ page_size: "100", ...(cursor ? { start_cursor: cursor } : {}) });
        const page = await notion(token, `/blocks/${blockId}/children?${qs}`);
        out.push(...page.results);
        if (!page.has_more) break;
        cursor = page.next_cursor;
    }
    return out;
}

async function collectTodos(token: string, blockId: string, pageUrl: string | null, tz: string, parentTodo: string | null, depth: number, out: ExternalTask[]) {
    for (const block of await children(token, blockId)) {
        const isTodo = block.type === "to_do";
        if (isTodo) out.push(mapTodoBlock(block, pageUrl, parentTodo, tz));
        if (block.has_children && depth < MAX_DEPTH && CONTAINERS.has(block.type)) {
            await collectTodos(token, block.id, pageUrl, tz, isTodo ? block.id : parentTodo, depth + 1, out);
        }
    }
}

function pageTitle(page: any): string {
    const prop = Object.values(page.properties ?? {}).find((p: any) => p?.type === "title") as any;
    return plain(prop?.title);
}

async function paginate<T>(token: string, path: string, body: Record<string, unknown>): Promise<T[]> {
    const out: T[] = [];
    let cursor: string | undefined;
    for (let i = 0; i < MAX_PAGES; i++) {
        const page = await notion(token, path, { ...body, page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) });
        out.push(...page.results);
        if (!page.has_more) break;
        cursor = page.next_cursor;
    }
    return out;
}

async function pool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
    let next = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (next < items.length) await fn(items[next++]);
    });
    await Promise.all(workers);
}

export async function syncNotion(email: string, tz: string, since: Date | null = null): Promise<SyncResult> {
    const token = await getAccessToken(email, notionOAuth);
    const databases = (await paginate<NotionDatabase>(token, "/search", { filter: { property: "object", value: "database" } })).filter(
        (d) => !d.archived && !d.in_trash
    );

    const snapshots: Snapshot[] = [];
    const live: string[] = [];

    const pages = (await paginate<any>(token, "/search", { filter: { property: "object", value: "page" } }))
        .filter((p) => !p.archived && !p.in_trash && p.parent?.type !== "database_id")
        .slice(0, MAX_SCANNED_PAGES);
    const known = new Set(
        (await prisma.collection.findMany({ where: { userId: email, externalSource: SOURCE }, select: { externalId: true } })).map((c) => c.externalId)
    );
    const cutoff = since ? since.getTime() - 5 * 60_000 : null;
    let unchanged = 0;
    await pool(pages, 3, async (page) => {
        if (cutoff && new Date(page.last_edited_time).getTime() < cutoff) {
            unchanged++;
            if (known.has(page.id)) live.push(page.id);
            return;
        }
        const todos: ExternalTask[] = [];
        await collectTodos(token, page.id, page.url ?? null, tz, null, 0, todos);
        if (!todos.length) return;
        live.push(page.id);
        snapshots.push({ list: { id: page.id, title: pageTitle(page) || "Untitled page" }, tasks: todos, complete: true });
    });

    for (const db of databases) {
        const map = mapProperties(db);
        if (!map) continue;
        live.push(db.id);
        const pages = await paginate<any>(token, `/databases/${db.id}/query`, {});
        snapshots.push({
            list: { id: db.id, title: plain(db.title) || "Untitled database" },
            tasks: pages.map((p) => mapNotionPage(p, map, tz)),
            complete: true,
        });
    }
    if (!snapshots.length && !unchanged) {
        throw new Error(
            "Nothing to import yet: none of the pages or databases shared with TaskTrove contain to-do checkboxes or a task database. Reconnect Notion and select the pages or databases that hold your tasks."
        );
    }
    await detachMissingLists(email, SOURCE, live);
    return applySnapshots(email, META, snapshots);
}
