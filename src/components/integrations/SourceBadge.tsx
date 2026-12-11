import { providerInfo } from "@/src/lib/integrations/providers";
import { cn } from "@/src/lib/utils";

/** Small "where this came from" chip. Renders nothing for native TaskTrove items. */
export function SourceBadge({ source, className }: { source: string | null | undefined; className?: string }) {
    const info = providerInfo(source);
    if (!info) return null;
    return (
        <span
            className={cn("inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset", info.badgeClass, className)}
            title={`Imported from ${info.name}`}
        >
            {info.shortName}
        </span>
    );
}
