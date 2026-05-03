"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  labelledBy?: string;
  /** Replaces default `max-w-lg` on the dialog panel */
  panelClassName?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  labelledBy,
  panelClassName,
}: ModalProps) {
  const titleId = labelledBy ?? "ambient-modal-title";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn(
          "relative w-full rounded-3xl border border-border-default bg-bg-surface p-10 shadow-none",
          panelClassName ?? "max-w-lg",
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute right-4 top-4 !px-2 !py-2"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" aria-hidden />
        </Button>
        {title ? (
          <h2
            id={titleId}
            className="font-display text-2xl font-normal text-text-pri"
          >
            {title}
          </h2>
        ) : null}
        <div className={title ? "mt-6" : ""}>{children}</div>
      </div>
    </div>
  );
}
