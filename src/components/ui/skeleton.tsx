import { cn } from "@/src/lib/utils"

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-neutral-200/70 dark:bg-neutral-800/60",
        "before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/50 before:to-transparent motion-safe:before:animate-shimmer dark:before:via-white/5",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
