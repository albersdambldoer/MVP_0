"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Tab = "issue" | "category" | "support";

export interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  videoId?: string | null;
}

export function FeedbackModal({ open, onClose, videoId }: FeedbackModalProps) {
  const [tab, setTab] = useState<Tab>("issue");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const subject = String(fd.get("subject") ?? "");
    const message = String(fd.get("message") ?? "");
    setPending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: tab,
          subject,
          message,
          video_id: videoId,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setDone(true);
      window.setTimeout(() => {
        setDone(false);
        onClose();
      }, 2800);
    } catch {
      setDone(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Send feedback">
      {!done ? (
        <>
          <p className="text-sm text-text-sec">
            We read every message — bugs, ideas, and gentle notes.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {(
              [
                ["issue", "Report issue"],
                ["category", "Suggest a category"],
                ["support", "Contact support"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  tab === id
                    ? "bg-accent-light text-accent-text"
                    : "bg-bg-subtle text-text-sec hover:text-text-pri"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <Input label="Subject" name="subject" required />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-pri">
                Message
              </label>
              <textarea
                name="message"
                required
                rows={5}
                className="w-full min-h-[140px] resize-none rounded-xl border border-border-default bg-bg-subtle px-4 py-3.5 text-sm text-text-pri placeholder:text-text-ter transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-ring"
                placeholder="Tell us what you noticed…"
              />
            </div>
            <Button type="submit" variant="primary" className="w-full" disabled={pending}>
              {pending ? "Sending…" : "Send feedback"}
            </Button>
          </form>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-light text-accent">
            <Check className="h-6 w-6" />
          </div>
          <p className="font-display text-xl text-text-pri">Thank you!</p>
          <p className="text-sm text-text-sec">We read every message.</p>
        </div>
      )}
    </Modal>
  );
}
