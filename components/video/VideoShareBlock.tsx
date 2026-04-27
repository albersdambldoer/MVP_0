"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { pushToast } from "@/lib/stores/toast-store";

export function VideoShareBlock() {
  const [busy, setBusy] = useState(false);
  async function copy() {
    if (typeof window === "undefined") return;
    setBusy(true);
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast("success", "Link copied to clipboard");
    } catch {
      pushToast("error", "Could not copy link");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-text-pri">Share this moment</p>
      <Button
        type="button"
        size="md"
        variant="secondary"
        className="w-full"
        onClick={() => void copy()}
        disabled={busy}
      >
        Copy link
      </Button>
    </div>
  );
}
