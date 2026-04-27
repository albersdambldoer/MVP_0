"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import type { CategoryWithCount } from "@/lib/data/home";
import type { VideoWithRelations } from "@/types";
import { Button } from "@/components/ui/Button";
import { useWatchMode } from "@/components/player/WatchModeContext";

const HERO_SRC =
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export interface HeroSectionProps {
  featuredVideo: VideoWithRelations;
  categories: CategoryWithCount[];
}

export function HeroSection({ featuredVideo, categories: _categories }: HeroSectionProps) {
  void _categories;
  const { openAt, queue } = useWatchMode();
  const [muted, setMuted] = useState(true);
  const v = featuredVideo;
  const location = [v.city, v.country].filter(Boolean).join(" · ").toUpperCase();
  const cat = v.category?.name ?? "Ambient";

  return (
    <section className="relative w-full max-h-[75vh] overflow-hidden rounded-3xl border border-border-default bg-black">
      <div className="aspect-video max-h-[75vh] w-full">
        <video
          className="h-full w-full object-cover"
          src={HERO_SRC}
          poster={v.thumbnail_url ?? undefined}
          autoPlay
          muted={muted}
          loop
          playsInline
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-6 md:p-10">
        <div className="pointer-events-auto flex justify-end">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-full border border-white/30 bg-white/10 p-2.5 text-white backdrop-blur hover:bg-white/20"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
        <div className="pointer-events-auto flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex rounded-full border border-white/30 bg-white/20 px-3 py-1 text-xs text-white backdrop-blur">
              {cat}
            </span>
            <h2 className="font-display text-3xl font-light text-white md:text-4xl">
              {v.title}
            </h2>
            {location ? (
              <p className="text-sm uppercase tracking-widest text-white/70">{location}</p>
            ) : null}
            <p className="text-xs text-white/50">
              by {v.creator?.display_name ?? "Ambient creator"}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="primary" onClick={() => openAt(v)}>
              Watch fullscreen
            </Button>
            <button
              type="button"
              className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/20"
              onClick={() => {
                const i = Math.max(0, queue.findIndex((x) => x.id === v.id));
                const nextV = queue[Math.min(i + 1, queue.length - 1)] ?? v;
                openAt(nextV);
              }}
            >
              Next video
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
