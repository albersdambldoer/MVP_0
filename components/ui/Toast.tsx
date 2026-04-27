"use client";

import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useEffect } from "react";
import { useToastStore, type ToastItem } from "@/lib/stores/toast-store";

function ToastView({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((s) => s.dismiss);

  useEffect(() => {
    const t = window.setTimeout(() => dismiss(item.id), 4000);
    return () => window.clearTimeout(t);
  }, [dismiss, item.id]);

  const border =
    item.variant === "success"
      ? "border-l-accent"
      : item.variant === "error"
        ? "border-l-danger"
        : "border-l-border-strong";

  const Icon =
    item.variant === "success"
      ? CheckCircle2
      : item.variant === "error"
        ? XCircle
        : Info;

  return (
    <div
      className={`flex translate-y-0 items-center gap-3 rounded-2xl border border-border-default bg-bg-surface p-4 opacity-100 shadow-none transition-all duration-200 border-l-4 ${border}`}
      role="status"
    >
      <Icon
        className={`h-5 w-5 shrink-0 ${
          item.variant === "success"
            ? "text-accent"
            : item.variant === "error"
              ? "text-danger"
              : "text-text-ter"
        }`}
        aria-hidden
      />
      <p className="flex-1 text-sm text-text-pri">{item.message}</p>
      <button
        type="button"
        className="rounded-lg p-1 text-text-ter hover:bg-bg-subtle hover:text-text-pri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Dismiss"
        onClick={() => dismiss(item.id)}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Mount once in root layout; renders stacked toasts (max 3). */
export function ToastViewport() {
  const items = useToastStore((s) => s.items);
  return (
    <div
      className="pointer-events-none fixed bottom-6 left-1/2 z-[200] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col-reverse gap-3"
      aria-live="polite"
    >
      {items.map((item) => (
        <div key={item.id} className="pointer-events-auto">
          <ToastView item={item} />
        </div>
      ))}
    </div>
  );
}

/** @deprecated legacy name — use ToastViewport + pushToast */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ToastViewport />
    </>
  );
}

export function useToast() {
  const push = useToastStore((s) => s.push);
  return {
    push: (message: string, variant: ToastItem["variant"] = "info") =>
      push({ variant, message }),
  };
}
