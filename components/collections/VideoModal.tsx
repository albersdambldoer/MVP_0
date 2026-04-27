"use client";

import { Clock, MapPin, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Plan, VideoWithRelations } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants, Button } from "@/components/ui/Button";
import { ReportVideoLink } from "@/components/video/ReportVideoLink";

const PREVIEW = "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
const LIMIT_SEC = 180;

function formatDuration(sec: number | null) {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VideoModal({
  video,
  open,
  onClose,
  userPlan,
}: {
  video: VideoWithRelations | null;
  open: boolean;
  onClose: () => void;
  userPlan: Plan;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [limited, setLimited] = useState(false);
  const [donate, setDonate] = useState(false);

  const isFree = userPlan === "free";

  useEffect(() => {
    if (!open) {
      setLimited(false);
      const el = ref.current;
      if (el) {
        el.currentTime = 0;
        el.pause();
      }
    }
  }, [open]);

  const onTime = useCallback(() => {
    const el = ref.current;
    if (!el || !isFree || limited) return;
    if (el.currentTime >= LIMIT_SEC) {
      el.pause();
      setLimited(true);
    }
  }, [isFree, limited]);

  if (!open || !video) return null;
  const loc = [video.city, video.country].filter(Boolean).join(", ");
  const creator = video.creator?.display_name ?? "Creator";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-border-default bg-bg-surface shadow-none lg:max-h-[min(90vh,860px)] lg:flex-row">
        <div className="relative min-h-0 flex-1 bg-black lg:min-w-0">
          <video
            ref={ref}
            className="h-full w-full object-cover lg:min-h-[320px] lg:rounded-tl-3xl lg:rounded-bl-3xl"
            src={PREVIEW}
            poster={video.thumbnail_url ?? undefined}
            autoPlay
            controls
            playsInline
            onTimeUpdate={onTime}
          />
          {limited && isFree ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-8 text-center lg:rounded-tl-3xl lg:rounded-bl-3xl">
              <p className="font-medium text-lg text-white">You&apos;ve reached the free limit</p>
              <p className="mt-2 text-sm text-white/70">
                Upgrade to Premium to keep watching
              </p>
              <Link
                href="/pricing"
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-medium text-accent"
              >
                Get Premium &rarr;
              </Link>
              <Button
                type="button"
                variant="ghost"
                className="mt-3 text-white/80 hover:bg-white/10"
                onClick={onClose}
              >
                Close
              </Button>
            </div>
          ) : null}
        </div>
        <div className="relative flex w-full flex-col border-border-default p-6 lg:max-w-[20rem] lg:border-l">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-2 text-text-ter hover:bg-bg-subtle"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          {video.category?.name ? (
            <Badge variant="category" className="w-fit text-[10px]">
              {video.category.name}
            </Badge>
          ) : null}
          <h2 className="mt-2 pr-8 font-display text-xl font-light text-text-pri">
            {video.title}
          </h2>
          {loc ? (
            <p className="mt-1 flex items-center gap-1 text-sm text-text-sec">
              <MapPin className="h-3.5 w-3.5" /> {loc}
            </p>
          ) : null}
          <div className="mt-3 flex items-center gap-2">
            <div className="h-7 w-7 overflow-hidden rounded-full bg-accent-light text-center text-xs font-medium leading-7 text-accent">
              {creator[0] ?? "C"}
            </div>
            <span className="text-sm text-text-sec">{creator}</span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-text-ter">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(video.duration_seconds)}
          </p>
          {video.description ? (
            <p className="mt-4 text-sm leading-relaxed text-text-sec">
              {video.description}
            </p>
          ) : null}
          <div className="my-4 h-px w-full bg-border-default" />
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="w-full"
            onClick={() => setDonate(true)}
          >
            Support creator
          </Button>
          {donate ? (
            <p className="mt-2 text-xs text-text-ter">
              Tips are coming soon — for now, share a calm link with a friend.
            </p>
          ) : null}
          <div className="my-4 h-px w-full bg-border-default" />
          <Link
            href={`/watch?v=${video.id}`}
            className={buttonVariants({ variant: "ghost", size: "md", class: "w-full" })}
            onClick={onClose}
          >
            Watch fullscreen &rarr;
          </Link>
          <div className="mt-4">
            <ReportVideoLink videoId={video.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
