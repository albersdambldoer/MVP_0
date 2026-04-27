import type { VideoWithRelations } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export interface VideoReviewProps {
  video: VideoWithRelations;
  onReject?: () => void;
  onApprove?: () => void;
}

export function VideoReview({ video, onReject, onApprove }: VideoReviewProps) {
  return (
    <div className="rounded-2xl border border-border-default bg-bg-surface p-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <Badge variant="status-pending">Pending</Badge>
          <h2 className="mt-3 font-display text-2xl text-text-pri">{video.title}</h2>
          <p className="mt-2 text-sm text-text-sec">
            {video.description ?? "No description provided."}
          </p>
        </div>
        <div className="flex gap-3">
          <Button type="button" variant="danger" onClick={onReject}>
            Reject
          </Button>
          <Button type="button" variant="primary" onClick={onApprove}>
            Approve
          </Button>
        </div>
      </div>
    </div>
  );
}
