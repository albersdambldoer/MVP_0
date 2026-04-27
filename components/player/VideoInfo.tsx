import type { VideoWithRelations } from "@/types";
import { ViewCount } from "@/components/ui/ViewCount";

export interface VideoInfoProps {
  video: VideoWithRelations;
  className?: string;
}

export function VideoInfo({ video, className = "" }: VideoInfoProps) {
  const location = [video.city, video.country].filter(Boolean).join(" · ");
  const category = video.category?.name ?? "Ambient";

  return (
    <div className={`space-y-2 ${className}`.trim()}>
      <h1 className="font-display text-3xl font-light text-white md:text-4xl">
        {video.title}
      </h1>
      {location ? (
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-white/60">
          {location}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3 text-white/80">
        <span className="inline-flex rounded-full border border-white/30 bg-white/20 px-3 py-1 text-xs text-white backdrop-blur">
          {category}
        </span>
        <ViewCount
          count={video.view_count}
          className="!text-white/80"
          showIcon
        />
      </div>
    </div>
  );
}
