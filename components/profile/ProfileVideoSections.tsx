import Image from "next/image";
import Link from "next/link";
import { VideoCard } from "@/components/ui/VideoCard";
import { Badge } from "@/components/ui/Badge";
import type { Plan, VideoWithRelations } from "@/types";
import type { BadgeVariant } from "@/components/ui/Badge";

function statusMeta(s: VideoWithRelations["status"]): { label: string; variant: BadgeVariant } {
  switch (s) {
    case "pending":
      return { label: "Pending review", variant: "status-pending" };
    case "processing":
      return { label: "Processing", variant: "status-pending" };
    case "approved":
      return { label: "Live", variant: "status-approved" };
    case "rejected":
      return { label: "Rejected", variant: "status-rejected" };
    default:
      return { label: s, variant: "category" };
  }
}

function ProfileVideoRow({
  video,
  showRejection,
}: {
  video: VideoWithRelations;
  showRejection?: boolean;
}) {
  const status = statusMeta(video.status);
  return (
    <div className="flex gap-4 rounded-2xl border border-border-default bg-bg-surface p-3 sm:p-4">
      <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-bg-subtle sm:h-24 sm:w-40">
        {video.thumbnail_url ? (
          <Image
            src={video.thumbnail_url}
            alt=""
            fill
            className="object-cover"
            sizes="160px"
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={status.variant} className="text-[10px] font-medium">
            {status.label}
          </Badge>
          {video.category?.name ? (
            <span className="text-[11px] text-text-ter">{video.category.name}</span>
          ) : null}
        </div>
        <p className="mt-1 font-display text-base text-text-pri">{video.title}</p>
        {showRejection && video.rejection_reason ? (
          <p className="mt-2 text-sm leading-relaxed text-text-sec">{video.rejection_reason}</p>
        ) : null}
        {video.status === "approved" ? (
          <Link
            href={`/watch?v=${video.id}`}
            className="mt-2 inline-block text-sm font-medium text-accent hover:underline"
          >
            Watch on Ambient →
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function ProfileVideoSections({
  buckets,
  userPlan,
}: {
  buckets: {
    inReview: VideoWithRelations[];
    approved: VideoWithRelations[];
    rejected: VideoWithRelations[];
  };
  userPlan: Plan;
}) {
  const { inReview, approved, rejected } = buckets;

  return (
    <div className="space-y-16">
      <section>
        <h2 className="font-display text-2xl font-light text-text-pri">In review & processing</h2>
        <p className="mt-2 max-w-2xl text-sm text-text-sec">
          Uploads you have submitted that are waiting for editorial review or are still being
          processed.
        </p>
        {inReview.length === 0 ? (
          <p className="mt-6 text-sm text-text-ter">No uploads in this stage.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {inReview.map((v) => (
              <li key={v.id}>
                <ProfileVideoRow video={v} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl font-light text-text-pri">Live on Ambient</h2>
        <p className="mt-2 max-w-2xl text-sm text-text-sec">
          Videos approved by our team and available on the site.
        </p>
        {approved.length === 0 ? (
          <p className="mt-6 text-sm text-text-ter">Nothing published yet.</p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {approved.map((v) => (
              <VideoCard key={v.id} video={v} userPlan={userPlan} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl font-light text-text-pri">Rejected submissions</h2>
        <p className="mt-2 max-w-2xl text-sm text-text-sec">
          These uploads were not approved. Reasons from the moderation team appear below when
          provided.
        </p>
        {rejected.length === 0 ? (
          <p className="mt-6 text-sm text-text-ter">No rejected submissions.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {rejected.map((v) => (
              <li key={v.id}>
                <ProfileVideoRow video={v} showRejection />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
