import type { HTMLAttributes } from "react";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  rounded?: "xl" | "2xl" | "3xl" | "full";
}

export function Skeleton({
  className = "",
  rounded = "xl",
  ...props
}: SkeletonProps) {
  const r =
    rounded === "2xl"
      ? "rounded-2xl"
      : rounded === "3xl"
        ? "rounded-3xl"
        : rounded === "full"
          ? "rounded-full"
          : "rounded-xl";
  return (
    <div
      className={`animate-pulse bg-bg-subtle ${r} ${className}`.trim()}
      style={{ animationDuration: "1.5s" }}
      {...props}
    />
  );
}

/** Skeleton matching a video card (16:9 thumb + text lines). */
export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`w-[280px] shrink-0 overflow-hidden rounded-2xl border border-border-default bg-bg-surface ${className}`.trim()}
    >
      <Skeleton className="aspect-video w-full rounded-none rounded-t-2xl" rounded="2xl" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-20 rounded-full" rounded="full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[85%]" />
        <div className="flex items-center gap-2 pt-1">
          <Skeleton className="h-6 w-6 rounded-full" rounded="full" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    </div>
  );
}

/** Horizontal row of four video-card skeletons (browse rail). */
export function SkeletonRow({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex gap-5 overflow-x-auto pb-4 scrollbar-none ${className}`.trim()}
    >
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
