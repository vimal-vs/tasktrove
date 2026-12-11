import prisma from "@/src/lib/prisma";
import { getUserEmail } from "@/src/lib/session";

export const dynamic = "force-dynamic";

function csvCell(v: unknown): string {
    if (v === null || v === undefined) return "";
    let s = v instanceof Date ? v.toISOString() : String(v);
    // Neutralize spreadsheet formula injection
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Download all of the signed-in user's tasks as CSV (default) or JSON. */
export async function GET(request: Request) {
    const email = await getUserEmail();
    if (!email) return new Response("Unauthorized", { status: 401 });
    const format = new URL(request.url).searchParams.get("format") === "json" ? "json" : "csv";

    const tasks = await prisma.task.findMany({
        where: { userId: email },
        orderBy: { createdAt: "asc" },
        include: {
            Collection: { select: { name: true } },
            tags: { select: { name: true } },
            attachments: { select: { url: true, fileName: true } },
            parentTask: { select: { id: true } },
        },
    });

    const stamp = new Date().toISOString().slice(0, 10);
    if (format === "json") {
        const body = tasks.map((t) => ({
            id: t.id,
            title: t.content,
            description: t.description,
            collection: t.Collection.name,
            priority: t.priority,
            done: t.done,
            dueAt: t.expiresAt,
            createdAt: t.createdAt,
            completedAt: t.completedAt,
            parentTaskId: t.parentTask?.id ?? null,
            tags: t.tags.map((x) => x.name),
            links: t.attachments,
        }));
        return new Response(JSON.stringify(body, null, 2), {
            headers: {
                "Content-Type": "application/json",
                "Content-Disposition": `attachment; filename="tasktrove-${stamp}.json"`,
            },
        });
    }

    const header = ["id", "title", "description", "collection", "priority", "done", "due_at", "created_at", "completed_at", "parent_task_id", "tags", "links"];
    const rows = tasks.map((t) =>
        [
            t.id,
            t.content,
            t.description,
            t.Collection.name,
            t.priority,
            t.done,
            t.expiresAt,
            t.createdAt,
            t.completedAt,
            t.parentTask?.id,
            t.tags.map((x) => x.name).join(" "),
            t.attachments.map((x) => x.url).join(" "),
        ].map(csvCell).join(",")
    );
    return new Response([header.join(","), ...rows].join("\r\n"), {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="tasktrove-${stamp}.csv"`,
        },
    });
}
