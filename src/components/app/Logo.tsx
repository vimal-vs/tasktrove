import Link from "next/link";
import { Righteous } from "next/font/google";
import { cn } from "@/src/lib/utils";

const font = Righteous({ subsets: ["latin"], weight: ["400"] });

export default function Logo({ href = "/", className }: { href?: string; className?: string }) {
    return (
        <Link href={href} className={cn("inline-flex items-center", className)}>
            <span className={cn("text-2xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-red-500 bg-[length:200%_auto] bg-clip-text text-transparent motion-safe:animate-gradient-x", font.className)}>
                TaskTrove
            </span>
        </Link>
    );
}
