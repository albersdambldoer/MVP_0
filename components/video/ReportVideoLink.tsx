"use client";

import { useState } from "react";
import { FeedbackModal } from "@/components/ui/FeedbackModal";

export function ReportVideoLink({ videoId }: { videoId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs text-text-ter underline-offset-2 hover:underline"
      >
        Report this video
      </button>
      <FeedbackModal open={open} onClose={() => setOpen(false)} videoId={videoId} />
    </>
  );
}
