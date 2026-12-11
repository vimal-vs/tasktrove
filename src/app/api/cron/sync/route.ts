import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { runSync } from "@/src/lib/integrations/sync";
import type { ProviderKey } from "@/src/lib/integrations/providers";
import { cleanupDemoUsers } from "@/src/lib/demo";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
    if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
        return new Response("Unauthorized", { status: 401 });
    }
    const integrations = await prisma.integration.findMany({
        where: { status: "ACTIVE" },
        select: { userId: true, provider: true },
    });
    let ok = 0;
    let failed = 0;
    for (const i of integrations) {
        const out = await runSync(i.userId, i.provider as ProviderKey);
        out.ok ? ok++ : failed++;
    }
    const demosRemoved = await cleanupDemoUsers(1000).catch(() => 0);
    return Response.json({ success: failed === 0, total: integrations.length, ok, failed, demosRemoved });
}
