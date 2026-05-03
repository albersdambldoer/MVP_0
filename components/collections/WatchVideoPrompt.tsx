"use client";

import Image from "next/image";
import { Clock, Eye, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Plan, VideoWithRelations } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ReportVideoLink } from "@/components/video/ReportVideoLink";

function formatDuration(sec: number | null) {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function WatchVideoPrompt({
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
  const router = useRouter();

  if (!video) return null;

  const loc = [video.city, video.country].filter(Boolean).join(", ");
  const creator = video.creator?.display_name ?? "—";
  const isLocked = userPlan === "free" && video.category?.premium_only;

  const onYes = () => {
    if (isLocked) return;
    onClose();
    router.push(`/?v=${encodeURIComponent(video.id)}`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Watch this video?"
      panelClassName="max-w-2xl"
    >
      <div className="flex flex-col gap-6 md:flex-row">
        <div className="aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-bg-subtle md:w-[280px]">
          {video.thumbnail_url ? (
            <Image
              src={video.thumbnail_url}
              alt=""
              width={560}
              height={315}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[120px] items-center justify-center text-sm text-text-ter">
              No thumbnail
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-3 text-sm">
          {video.category?.name ? (
            <Badge variant="category" className="text-[10px]">
              {video.category.name}
            </Badge>
          ) : null}
          <p className="font-display text-xl font-light text-text-pri">{video.title}</p>
          {loc ? (
            <p className="flex items-center gap-1.5 text-text-sec">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {loc}
            </p>
          ) : null}
          <p>
            <span className="text-text-ter">Creator:</span>{" "}
            <span className="text-text-pri">{creator}</span>
          </p>
          <div className="flex flex-wrap gap-4 text-text-sec">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              Duration {formatDuration(video.duration_seconds)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" aria-hidden />
              {video.view_count.toLocaleString()} views
            </span>
            {video.category?.slug ? (
              <span>
                <span className="text-text-ter">Collection slug:</span>{" "}
                <span className="font-mono text-xs text-text-pri">{video.category.slug}</span>
              </span>
            ) : null}
          </div>
          {video.description ? (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-text-ter">
                Description
              </p>
              <p className="mt-1 leading-relaxed text-text-sec">{video.description}</p>
            </div>
          ) : (
            <p className="text-text-ter">No description provided.</p>
          )}
          <p className="text-xs text-text-ter">
            Status: <span className="text-text-pri">{video.status}</span>
            {video.hls_url ? (
              <>
                {" "}
                · HLS ready
              </>
            ) : video.raw_url ? (
              <>
                {" "}
                · Source file
              </>
            ) : null}
          </p>
          {isLocked ? (
            <p className="rounded-xl bg-accent-light px-3 py-2 text-xs text-accent-text">
              This collection is premium-only. Upgrade to watch on the home player.
            </p>
          ) : null}
          <div className="border-t border-border-default pt-4">
            <ReportVideoLink videoId={video.id} />
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onClose}>
          No
        </Button>
        <Button type="button" variant="primary" onClick={onYes} disabled={Boolean(isLocked)}>
          Yes, watch on home
        </Button>
      </div>
    </Modal>
  );
}
