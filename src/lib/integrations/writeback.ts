import "server-only";

import moment from "moment-timezone";
import type { Priority } from "@prisma/client";
import { isDemoEmail } from "../demo";
import prisma from "../prisma";
import { fetchJson } from "./engine";
import { getGoogleAccessToken, hasGoogleWriteScope, ReconnectError } from "./google";
import { microsoftOAuth } from "./microsoft-todo";
import { mapProperties, notionOAuth, todoText } from "./notion";
import { getAccessToken } from "./oauth";
import { providerInfo, type ProviderKey } from "./providers";

export interface TaskFields {
    title: string;
    notes: string | null;
    done: boolean;
    due: Date | null;
    priority: Priority;
}

interface Ref {
    id: string;
    listId: string;
}

interface Pushed {
    id?: string;
    updatedAt?: Date | null;
    url?: string | null;
}

interface Writer {
    update(token: string, ref: Ref, fields: Partial<TaskFields>, tz: string): Promise<Pushed>;
    create(token: string, listId: string, parentId: string | null, fields: TaskFields, tz: string): Promise<Pushed | null>;
    remove(token: string, ref: Ref): Promise<void>;
}

export type PushResult = { warning?: string };

export class WriteDenied extends Error {}
class Gone extends Error {}

function day(date: Date, tz: string): string {
    return moment.tz(date, tz).format("YYYY-MM-DD");
}

function stamp(value: unknown): Date | null {
    if (typeof value !== "string") return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
}

async function send(url: string, method: string, headers: Record<string, string>, body: unknown, label: string, denied: string): Promise<any> {
    return fetchJson(
        url,
        { method, headers: { ...headers, ...(body === undefined ? {} : { "Content-Type": "application/json" }) }, body: body === undefined ? undefined : JSON.stringify(body) },
        (status, text) => {
            if (status === 401) throw new ReconnectError(`${label} access expired. Reconnect it on the Integrations page.`);
            if (status === 403) throw new WriteDenied(denied);
            if (status === 404 || status === 410) throw new Gone(`it no longer exists in ${label}`);
            let msg = text;
            try {
                const j = JSON.parse(text);
                msg = j?.error?.message ?? j?.message ?? text;
            } catch {}
            throw new Error(`${label} error ${status}: ${String(msg).slice(0, 160)}`);
        }
    );
}

const GOOGLE = "https://tasks.googleapis.com/tasks/v1";
const googleDenied = "Google Tasks is connected read-only. Reconnect it on the Integrations page to allow editing.";

function googleBody(fields: Partial<TaskFields>, tz: string) {
    const body: Record<string, unknown> = {};
    if (fields.title !== undefined) body.title = fields.title;
    if (fields.notes !== undefined) body.notes = fields.notes ?? "";
    if (fields.done !== undefined) {
        body.status = fields.done ? "completed" : "needsAction";
        if (!fields.done) body.completed = null;
    }
    if (fields.due !== undefined) body.due = fields.due ? `${day(fields.due, tz)}T00:00:00.000Z` : null;
    return body;
}

const googleWriter: Writer = {
    async update(token, ref, fields, tz) {
        const g = await send(
            `${GOOGLE}/lists/${encodeURIComponent(ref.listId)}/tasks/${encodeURIComponent(ref.id)}`,
            "PATCH",
            { Authorization: `Bearer ${token}` },
            googleBody(fields, tz),
            "Google Tasks",
            googleDenied
        );
        return { updatedAt: stamp(g?.updated), url: g?.webViewLink ?? undefined };
    },
    async create(token, listId, parentId, fields, tz) {
        const q = parentId ? `?parent=${encodeURIComponent(parentId)}` : "";
        const g = await send(
            `${GOOGLE}/lists/${encodeURIComponent(listId)}/tasks${q}`,
            "POST",
            { Authorization: `Bearer ${token}` },
            googleBody(fields, tz),
            "Google Tasks",
            googleDenied
        );
        return { id: g.id, updatedAt: stamp(g.updated), url: g.webViewLink ?? null };
    },
    async remove(token, ref) {
        await send(`${GOOGLE}/lists/${encodeURIComponent(ref.listId)}/tasks/${encodeURIComponent(ref.id)}`, "DELETE", { Authorization: `Bearer ${token}` }, undefined, "Google Tasks", googleDenied);
    },
};

const GRAPH = "https://graph.microsoft.com/v1.0";
const msDenied = "Microsoft To Do is connected read-only. Reconnect it on the Integrations page to allow editing.";

function msTaskUrl(listId: string, taskId: string) {
    return `${GRAPH}/me/todo/lists/${encodeURIComponent(listId)}/tasks/${encodeURIComponent(taskId)}`;
}

function splitStep(id: string): { task: string; step: string | null } {
    const i = id.indexOf(":");
    return i === -1 ? { task: id, step: null } : { task: id.slice(0, i), step: id.slice(i + 1) };
}

function msTaskBody(fields: Partial<TaskFields>, tz: string) {
    const body: Record<string, unknown> = {};
    if (fields.title !== undefined) body.title = fields.title;
    if (fields.notes !== undefined) body.body = { content: fields.notes ?? "", contentType: "text" };
    if (fields.done !== undefined) body.status = fields.done ? "completed" : "notStarted";
    if (fields.due !== undefined) body.dueDateTime = fields.due ? { dateTime: `${day(fields.due, tz)}T00:00:00.0000000`, timeZone: "UTC" } : null;
    if (fields.priority !== undefined) body.importance = fields.priority === "HIGH" ? "high" : fields.priority === "LOW" ? "low" : "normal";
    return body;
}

function msStepBody(fields: Partial<TaskFields>) {
    const body: Record<string, unknown> = {};
    if (fields.title !== undefined) body.displayName = fields.title;
    if (fields.done !== undefined) body.isChecked = fields.done;
    return body;
}

const microsoftWriter: Writer = {
    async update(token, ref, fields, tz) {
        const { task, step } = splitStep(ref.id);
        const auth = { Authorization: `Bearer ${token}` };
        if (step) {
            const body = msStepBody(fields);
            if (Object.keys(body).length) {
                await send(`${msTaskUrl(ref.listId, task)}/checklistItems/${encodeURIComponent(step)}`, "PATCH", auth, body, "Microsoft To Do", msDenied);
            }
            return {};
        }
        const body = msTaskBody(fields, tz);
        if (!Object.keys(body).length) return {};
        const t = await send(msTaskUrl(ref.listId, task), "PATCH", auth, body, "Microsoft To Do", msDenied);
        return { updatedAt: stamp(t?.lastModifiedDateTime) };
    },
    async create(token, listId, parentId, fields, tz) {
        const auth = { Authorization: `Bearer ${token}` };
        if (parentId) {
            if (splitStep(parentId).step) return null;
            const c = await send(`${msTaskUrl(listId, parentId)}/checklistItems`, "POST", auth, msStepBody(fields), "Microsoft To Do", msDenied);
            return { id: `${parentId}:${c.id}` };
        }
        const t = await send(`${GRAPH}/me/todo/lists/${encodeURIComponent(listId)}/tasks`, "POST", auth, msTaskBody(fields, tz), "Microsoft To Do", msDenied);
        return { id: t.id, updatedAt: stamp(t.lastModifiedDateTime), url: `https://to-do.office.com/tasks/id/${encodeURIComponent(t.id)}/details` };
    },
    async remove(token, ref) {
        const { task, step } = splitStep(ref.id);
        const url = step ? `${msTaskUrl(ref.listId, task)}/checklistItems/${encodeURIComponent(step)}` : msTaskUrl(ref.listId, task);
        await send(url, "DELETE", { Authorization: `Bearer ${token}` }, undefined, "Microsoft To Do", msDenied);
    },
};

const NOTION = "https://api.notion.com/v1";
const notionDenied =
    "Notion didn't allow the change. In your Notion connection settings, turn on Read, Update and Insert content, make sure the page is shared with TaskTrove, then reconnect.";

function notionHeaders(token: string) {
    return { Authorization: `Bearer ${token}`, "Notion-Version": "2022-06-28" };
}

function notionCall(token: string, path: string, method: string, body?: unknown) {
    return send(`${NOTION}${path}`, method, notionHeaders(token), body, "Notion", notionDenied);
}

function richTitle(title: string, date: string | null) {
    const rich: unknown[] = [{ type: "text", text: { content: title } }];
    if (date) rich.push({ type: "text", text: { content: " " } }, { type: "mention", mention: { type: "date", date: { start: date } } });
    return rich;
}

async function databaseOf(token: string, listId: string): Promise<any | null> {
    try {
        return await notionCall(token, `/databases/${listId}`, "GET");
    } catch (e) {
        if (e instanceof Gone || (e instanceof Error && /Notion error 400/.test(e.message))) return null;
        throw e;
    }
}

function statusOption(prop: any, done: boolean): string | null {
    const options: { id: string; name: string }[] = prop?.status?.options ?? [];
    const groups: { name: string; option_ids: string[] }[] = prop?.status?.groups ?? [];
    const group = groups.find((g) => (done ? /complete|done/i : /to-?do|not started|backlog/i).test(g.name));
    const pickId = group?.option_ids?.[0];
    const option = options.find((o) => o.id === pickId) ?? options.find((o) => (done ? /^(done|complete|completed)$/i : /not started|to ?do/i).test(o.name));
    return option?.name ?? null;
}

function pageProperties(db: any, fields: Partial<TaskFields>, tz: string) {
    const map = mapProperties(db);
    if (!map) throw new Error("this Notion database has no title, date or done column TaskTrove can write to");
    const props: Record<string, unknown> = {};
    if (fields.title !== undefined) props[map.title] = { title: [{ type: "text", text: { content: fields.title } }] };
    if (fields.notes !== undefined && map.notes) props[map.notes] = { rich_text: fields.notes ? [{ type: "text", text: { content: fields.notes.slice(0, 2000) } }] : [] };
    if (fields.due !== undefined && map.due) props[map.due] = { date: fields.due ? { start: day(fields.due, tz) } : null };
    if (fields.done !== undefined && map.done) {
        if (map.done.kind === "checkbox") props[map.done.name] = { checkbox: fields.done };
        else {
            const name = statusOption(db.properties[map.done.name], fields.done);
            if (name) props[map.done.name] = { status: { name } };
        }
    }
    return props;
}

const notionWriter: Writer = {
    async update(token, ref, fields, tz) {
        const block = await notionCall(token, `/blocks/${ref.id}`, "GET");
        if (block?.type === "to_do") {
            const to_do: Record<string, unknown> = {};
            if (fields.done !== undefined) to_do.checked = fields.done;
            if (fields.title !== undefined || fields.due !== undefined) {
                const current = todoText(block.to_do?.rich_text ?? []);
                const title = fields.title ?? current.title;
                const date = fields.due !== undefined ? (fields.due ? day(fields.due, tz) : null) : current.date ?? null;
                to_do.rich_text = richTitle(title, date);
            }
            if (!Object.keys(to_do).length) return {};
            const b = await notionCall(token, `/blocks/${ref.id}`, "PATCH", { to_do });
            return { updatedAt: stamp(b?.last_edited_time) };
        }
        const page = await notionCall(token, `/pages/${ref.id}`, "GET");
        const dbId = page?.parent?.database_id;
        if (!dbId) return {};
        const db = await notionCall(token, `/databases/${dbId}`, "GET");
        const properties = pageProperties(db, fields, tz);
        if (!Object.keys(properties).length) return {};
        const p = await notionCall(token, `/pages/${ref.id}`, "PATCH", { properties });
        return { updatedAt: stamp(p?.last_edited_time) };
    },
    async create(token, listId, parentId, fields, tz) {
        const db = parentId ? null : await databaseOf(token, listId);
        if (db) {
            const properties = pageProperties(db, { ...fields, done: fields.done || undefined }, tz);
            const p = await notionCall(token, "/pages", "POST", { parent: { database_id: db.id }, properties });
            return { id: p.id, updatedAt: stamp(p.last_edited_time), url: p.url ?? null };
        }
        if (parentId) {
            const parent = await notionCall(token, `/blocks/${parentId}`, "GET");
            if (parent?.type !== "to_do") return null;
        }
        const res = await notionCall(token, `/blocks/${parentId ?? listId}/children`, "PATCH", {
            children: [{ object: "block", type: "to_do", to_do: { rich_text: richTitle(fields.title, fields.due ? day(fields.due, tz) : null), checked: fields.done } }],
        });
        const b = res?.results?.[0];
        if (!b?.id) throw new Error("Notion didn't return the new to-do");
        let url: string | null = null;
        try {
            const page = await notionCall(token, `/pages/${listId}`, "GET");
            if (page?.url) url = `${page.url}#${String(b.id).replace(/-/g, "")}`;
        } catch {}
        return { id: b.id, updatedAt: stamp(b.last_edited_time), url };
    },
    async remove(token, ref) {
        await notionCall(token, `/blocks/${ref.id}`, "DELETE");
    },
};

const WRITERS: Partial<Record<ProviderKey, Writer>> = {
    google_tasks: googleWriter,
    microsoft_todo: microsoftWriter,
    notion: notionWriter,
};

export async function canWrite(email: string, source: string): Promise<boolean> {
    const row = await prisma.integration.findUnique({ where: { userId_provider: { userId: email, provider: source } }, select: { scope: true } });
    if (!row) return false;
    if (source === "google_tasks") {
        const acct = await prisma.account.findFirst({ where: { provider: "google", user: { email } }, select: { scope: true } });
        return hasGoogleWriteScope(acct?.scope);
    }
    if (source === "microsoft_todo") return !!row.scope && /Tasks\.ReadWrite/i.test(row.scope);
    if (source === "notion") return row.scope !== "read-only";
    return false;
}

export async function writableSources(email: string): Promise<string[]> {
    if (isDemoEmail(email)) return ["google_tasks", "microsoft_todo", "notion"];
    const rows = await prisma.integration.findMany({ where: { userId: email }, select: { provider: true } });
    const out: string[] = [];
    for (const r of rows) if (await canWrite(email, r.provider)) out.push(r.provider);
    return out;
}

async function tokenFor(email: string, source: string): Promise<string> {
    if (source === "google_tasks") return getGoogleAccessToken(email);
    if (source === "microsoft_todo") return getAccessToken(email, microsoftOAuth);
    if (source === "notion") return getAccessToken(email, notionOAuth);
    throw new Error("Unsupported app");
}

async function timezone(email: string): Promise<string> {
    const u = await prisma.user.findUnique({ where: { email }, select: { timezone: true } });
    return u?.timezone ?? "Asia/Kolkata";
}

type Context = { writer: Writer; token: string; tz: string; name: string };

async function contextFor(email: string, source: string): Promise<Context | PushResult> {
    const writer = WRITERS[source as ProviderKey];
    const name = providerInfo(source)?.name ?? "the other app";
    if (!writer) return {};
    const connected = await prisma.integration.findUnique({ where: { userId_provider: { userId: email, provider: source } }, select: { id: true } });
    if (!connected) return {};
    if (!(await canWrite(email, source))) {
        return { warning: `Saved in TaskTrove only. Reconnect ${name} on the Integrations page to send changes back.` };
    }
    return { writer, token: await tokenFor(email, source), tz: await timezone(email), name };
}

function failure(name: string, e: unknown, what: string): PushResult {
    const reason = e instanceof Error ? e.message : "unknown error";
    return { warning: `${what} in TaskTrove, but ${name} wasn't updated: ${reason}` };
}

async function markDenied(email: string, source: string, e: unknown) {
    if (e instanceof WriteDenied && source === "notion") {
        await prisma.integration.updateMany({ where: { userId: email, provider: source }, data: { scope: "read-only" } });
    }
}

async function run(email: string, source: string, what: string, fn: (ctx: Context) => Promise<void>): Promise<PushResult> {
    let ctx: Context | PushResult;
    try {
        ctx = await contextFor(email, source);
    } catch (e) {
        return failure(providerInfo(source)?.name ?? "the other app", e, what);
    }
    if (!("writer" in ctx)) return ctx;
    try {
        await fn(ctx);
        return {};
    } catch (e) {
        await markDenied(email, source, e);
        return failure(ctx.name, e, what);
    }
}

export async function pushTaskUpdate(email: string, taskId: number, fields: Partial<TaskFields>): Promise<PushResult> {
    const task = await prisma.task.findFirst({
        where: { id: taskId, userId: email },
        select: { externalSource: true, externalId: true, Collection: { select: { externalSource: true, externalId: true } } },
    });
    if (!task?.externalSource || !task.externalId) return {};
    const listId = task.Collection.externalSource === task.externalSource ? task.Collection.externalId : null;
    if (!listId) return {};
    const source = task.externalSource;
    const ref = { id: task.externalId, listId };

    return run(email, source, "Saved", async ({ writer, token, tz }) => {
        const pushed = await writer.update(token, ref, fields, tz).catch((e) => {
            if (e instanceof Gone) throw new Error(e.message);
            throw e;
        });
        if (pushed.updatedAt || pushed.url) {
            await prisma.task.update({
                where: { id: taskId },
                data: { ...(pushed.updatedAt ? { externalUpdatedAt: pushed.updatedAt } : {}), ...(pushed.url ? { externalUrl: pushed.url } : {}) },
            });
        }
    });
}

export async function pushTaskCreate(email: string, taskId: number): Promise<PushResult> {
    const task = await prisma.task.findFirst({
        where: { id: taskId, userId: email },
        select: {
            content: true,
            description: true,
            done: true,
            expiresAt: true,
            priority: true,
            Collection: { select: { externalSource: true, externalId: true } },
            parentTask: { select: { externalSource: true, externalId: true } },
        },
    });
    if (!task) return {};
    const source = task.Collection.externalSource;
    const listId = task.Collection.externalId;
    if (!source || !listId) return {};
    if (task.parentTask && (task.parentTask.externalSource !== source || !task.parentTask.externalId)) return {};
    const parentId = task.parentTask?.externalId ?? null;
    const name = providerInfo(source)?.name ?? "the other app";

    return run(email, source, "Added", async ({ writer, token, tz }) => {
        const pushed = await writer.create(
            token,
            listId,
            parentId,
            { title: task.content, notes: task.description, done: task.done, due: task.expiresAt, priority: task.priority },
            tz
        );
        if (!pushed?.id) throw new Error(`${name} doesn't support this kind of subtask, so it stays in TaskTrove`);
        await prisma.task.update({
            where: { id: taskId },
            data: { externalSource: source, externalId: pushed.id, externalUrl: pushed.url ?? null, externalUpdatedAt: pushed.updatedAt ?? null },
        });
    });
}

export interface DeleteTarget {
    source: string;
    ref: Ref;
}

export async function deleteTarget(email: string, taskId: number): Promise<DeleteTarget | null> {
    const task = await prisma.task.findFirst({
        where: { id: taskId, userId: email },
        select: { externalSource: true, externalId: true, Collection: { select: { externalSource: true, externalId: true } } },
    });
    if (!task?.externalSource || !task.externalId) return null;
    if (task.Collection.externalSource !== task.externalSource || !task.Collection.externalId) return null;
    return { source: task.externalSource, ref: { id: task.externalId, listId: task.Collection.externalId } };
}

export async function pushTaskDelete(email: string, target: DeleteTarget): Promise<PushResult> {
    return run(email, target.source, "Deleted", async ({ writer, token }) => {
        try {
            await writer.remove(token, target.ref);
        } catch (e) {
            if (!(e instanceof Gone)) throw e;
        }
    });
}
