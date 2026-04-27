"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

const REASONS = [
  "Privacy violation",
  "Faces without consent",
  "Poor quality",
  "Dangerous content",
  "Personal info visible",
  "Not ambient content",
] as const;

export interface RejectionModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm?: (reason: string) => void;
}

export function RejectionModal({ open, onClose, onConfirm }: RejectionModalProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState("");

  const toggle = (r: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(r)) n.delete(r);
      else n.add(r);
      return n;
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Reject this video">
      <p className="text-sm text-text-sec">Select reasons (multi-select)</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {REASONS.map((r) => {
          const on = selected.has(r);
          return (
            <button
              key={r}
              type="button"
              onClick={() => toggle(r)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                on
                  ? "border-danger-border bg-danger-light text-danger"
                  : "border-border-default bg-bg-subtle text-text-sec hover:text-text-pri"
              }`}
            >
              {r}
            </button>
          );
        })}
      </div>
      <div className="mt-6">
        <label className="mb-1.5 block text-sm font-medium text-text-pri">
          Additional notes for creator (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          className="w-full rounded-xl border border-border-default bg-bg-subtle px-4 py-3 text-sm text-text-pri focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-ring"
        />
      </div>
      <div className="mt-8 flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="danger"
          disabled={selected.size === 0}
          onClick={() => {
            const reason = Array.from(selected).join("; ") + (notes ? ` — ${notes}` : "");
            onConfirm?.(reason);
            setSelected(new Set());
            setNotes("");
            onClose();
          }}
        >
          Confirm rejection
        </Button>
      </div>
    </Modal>
  );
}
