import { toast } from "../ui/use-toast";
import { play } from "@/src/lib/sounds";

export function syncNotice(result: unknown): boolean {
    const r = (result ?? {}) as { warning?: string; error?: string };
    if (r.error) {
        play("error");
        toast({ title: "Can't do that", description: r.error, variant: "destructive" });
        return true;
    }
    if (r.warning) toast({ title: "Not synced", description: r.warning, duration: 7000 });
    return false;
}
