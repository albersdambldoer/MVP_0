"use client";

import { Lock, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Plan, VideoWithRelations } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { RatingCompact } from "@/components/ui/RatingCompact";
import { ViewCount } from "@/components/ui/ViewCount";
import { useWatchModeOptional } from "@/components/player/WatchModeContext";

const PREVIEW_SRC =
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

function formatDuration(sec: number | null): string {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function initial(name: string | null) {
  const t = (name ?? "C").trim();
  return t.charAt(0).toUpperCase() || "C";
}

export interface VideoCardProps {
  video: VideoWithRelations;
  /** Overrides default /watch link */
  href?: string;
  userPlan?: Plan;
  variant?: "default" | "featured";
  className?: string;
  /** Free-tier grid lock from API — card leads to /pricing */
  gridLocked?: boolean;
  /** Opens modal or custom handler instead of navigation */
  onOpen?: () => void;
}

export function VideoCard({
  video,
  href: hrefProp,
  userPlan = "free",
  variant = "default",
  className = "",
  gridLocked = false,
  onOpen,
}: VideoCardProps) {
  const href = hrefProp ?? `/watch?v=${video.id}`;
  const watch = useWatchModeOptional();
  const categoryName = video.category?.name ?? "Ambient";
  const location = [video.city, video.country].filter(Boolean).join(", ") || "";
  const creator = video.creator?.display_name ?? "Creator";
  const categoryLocked = Boolean(video.category?.premium_only) && userPlan === "free";
  const [preview, setPreview] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const p = video.positive_count ?? 0;
  const n = video.negative_count ?? 0;
  const visualLocked = gridLocked || categoryLocked;

  useEffect(() => {
    return () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    };
  }, []);

  const onEnter = () => {
    if (gridLocked) return;
    hoverTimer.current = setTimeout(() => {
      setPreview(true);
      void videoRef.current?.play().catch(() => {});
    }, 800);
  };

  const onLeave = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setPreview(false);
    const el = videoRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  };

  const isFeatured = variant === "featured";
  const aspectClass = isFeatured ? "aspect-[4/3]" : "aspect-video";
  const titleClass = isFeatured
    ? "font-display text-xl font-normal text-text-pri"
    : "font-display text-[15px] font-normal text-text-pri";

  const shellClass = `group relative block w-full min-w-0 max-w-full cursor-pointer overflow-hidden rounded-2xl border border-border-default bg-bg-surface transition-all duration-300 ease-card-lift hover:-translate-y-0.5 hover:border-border-strong ${
    isFeatured ? "hover:border-accent/40" : ""
  } ${className}`.trim();

  const cardInner = (
    <>
      <div
        className={`relative w-full overflow-hidden rounded-t-2xl bg-black ${aspectClass}`}
      >
        {video.thumbnail_url ? (
          <Image
            src={video.thumbnail_url}
            alt=""
            fill
            loading="lazy"
            sizes={isFeatured ? "min(50vw, 720px)" : "min(25vw, 400px)"}
            className={`object-cover transition-transform duration-700 group-hover:scale-105 ${
              visualLocked ? "blur-sm" : ""
            } ${preview && !gridLocked ? "opacity-0" : "opacity-100"}`}
          />
        ) : (
          <div className="h-full w-full bg-bg-subtle" />
        )}
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            preview && !gridLocked ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          src={PREVIEW_SRC}
          muted
          playsInline
          loop
        />
        <div className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-xs text-white backdrop-blur">
          {formatDuration(video.duration_seconds)}
        </div>
        {visualLocked ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-white backdrop-blur-[2px]">
            <Lock className={gridLocked ? "h-5 w-5" : "h-6 w-6"} strokeWidth={1.5} aria-hidden />
            <span className="text-sm font-medium">Premium</span>
          </div>
        ) : null}
      </div>
      <div className="space-y-2 p-4">
        <Badge variant="category" className="text-[10px] font-medium uppercase">
          {categoryName}
        </Badge>
        <h3 className={`line-clamp-2 ${titleClass}`.trim()}>{video.title}</h3>
        {location ? (
          <p className="flex items-center gap-1 text-xs text-text-ter">
            <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden />
            {location}
          </p>
        ) : null}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <ViewCount count={video.view_count} />
          <RatingCompact positive={p} negative={n} />
        </div>
        <div className="flex items-center gap-2 pt-0.5">
          <div
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-light text-[10px] font-semibold text-accent"
            aria-hidden
          >
            {initial(creator)}
          </div>
          <span className="truncate text-xs text-text-sec">{creator}</span>
          <span className="ml-auto text-xs text-text-ter">
            {formatDuration(video.duration_seconds)}
          </span>
        </div>
      </div>
    </>
  );

  if (gridLocked) {
    return (
      <Link
        href="/pricing"
        className={shellClass}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        aria-label="Upgrade to access this video"
      >
        {cardInner}
      </Link>
    );
  }

  if (onOpen) {
    return (
      <button
        type="button"
        className={`text-left ${shellClass}`}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onClick={onOpen}
      >
        {cardInner}
      </button>
    );
  }

  return (
    <Link
      href={href}
      className={shellClass}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={(e) => {
        if (watch) {
          e.preventDefault();
          watch.openAt(video);
        }
      }}
    >
      {cardInner}
    </Link>
  );
}
