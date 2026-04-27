import Image from "next/image";
import Link from "next/link";
import type { VideoWithRelations } from "@/types";

export function RelatedVideos({ videos, currentId }: { videos: VideoWithRelations[]; currentId: string }) {
  const list = videos.filter((v) => v.id !== currentId).slice(0, 5);
  if (list.length === 0) return null;
  return (
    <ul className="space-y-1">
      {list.map((v) => {
        const loc = [v.city, v.country].filter(Boolean).join(" · ");
        return (
          <li key={v.id}>
            <Link
              href={`/watch?v=${v.id}`}
              className="group flex gap-3 rounded-xl p-2 transition-colors hover:bg-bg-subtle"
            >
              <div className="relative h-[52px] w-20 shrink-0 overflow-hidden rounded-lg bg-bg-subtle">
                {v.thumbnail_url ? (
                  <Image
                    src={v.thumbnail_url}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 font-display text-sm font-normal text-text-pri group-hover:text-accent">
                  {v.title}
                </p>
                {loc ? (
                  <p className="mt-0.5 line-clamp-1 text-xs text-text-ter">{loc}</p>
                ) : null}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
