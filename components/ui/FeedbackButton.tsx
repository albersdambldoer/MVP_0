"use client";

import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { FeedbackModal } from "@/components/ui/FeedbackModal";

export function FeedbackButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-border-default bg-bg-surface text-text-sec shadow-none transition-colors hover:border-border-strong"
        aria-label="Send feedback"
      >
        <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />
      </button>
      <FeedbackModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
