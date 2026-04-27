"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

function initial(name: string | null) {
  const t = (name ?? "C").trim();
  return t.charAt(0).toUpperCase() || "C";
}

export function CreatorCard({
  displayName,
  city,
}: {
  displayName: string;
  city: string | null;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="rounded-2xl border border-border-default bg-bg-surface p-6">
        <div className="flex gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-light font-display text-lg text-accent"
            aria-hidden
          >
            {initial(displayName)}
          </div>
          <div>
            <p className="text-sm font-medium text-text-pri">{displayName}</p>
            {city ? (
              <p className="text-xs text-text-sec">Studio based in {city}</p>
            ) : null}
          </div>
        </div>
        <Button
          type="button"
          className="mt-5 w-full"
          size="md"
          variant="primary"
          onClick={() => setOpen(true)}
        >
          Buy them a coffee
        </Button>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Support the creator">
        <p className="text-sm text-text-sec">
          Direct tips are almost here — for now, favorite their videos and share the calm
          with a friend.
        </p>
      </Modal>
    </>
  );
}
