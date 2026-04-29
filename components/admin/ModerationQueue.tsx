"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { VideoWithRelations } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RejectionModal } from "@/components/admin/RejectionModal";

type Tab = "pending" | "approved" | "rejected";

export function ModerationQueue({ initial }: { initial: VideoWithRelations[] }) {
  const [tab, setTab] = useState<Tab>("pending");
  const [rows, setRows] = useState(initial);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (tab === "pending") return rows.filter((r) => r.status === "pending");
    if (tab === "approved") return rows.filter((r) => r.status === "approved");
    return rows.filter((r) => r.status === "rejected");
  }, [rows, tab]);

  async function patch(id: string, status: "approved" | "rejected", reason?: string) {
    await fetch(`/api/admin/videos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, rejection_reason: reason ?? null }),
    });
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status, rejection_reason: reason ?? null } : r)),
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl text-text-pri">Moderation Queue</h1>
        <Badge variant="status-pending">{rows.filter((r) => r.status === "pending").length}</Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["pending", "approved", "rejected"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition-colors ${
              tab === t
                ? "bg-accent-light text-accent-text"
                : "text-text-sec hover:text-text-pri"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border-default bg-bg-surface">
        <div className="min-w-[720px]">
        <div className="grid grid-cols-[88px_1fr_120px_120px_100px_140px] gap-3 border-b border-border-default bg-bg-subtle px-4 py-3 text-[11px] font-medium uppercase tracking-widest text-text-ter md:px-6">
          <span>Thumb</span>
          <span>Title & Creator</span>
          <span>Category</span>
          <span>Location</span>
          <span>Date</span>
          <span className="text-right">Actions</span>
        </div>
        <ul>
          {filtered.map((v) => (
            <li key={v.id} className="border-b border-border-default last:border-0">
              <div className="grid grid-cols-[88px_1fr_120px_120px_100px_140px] items-center gap-3 px-4 py-4 md:px-6">
                <div className="relative h-[45px] w-20 overflow-hidden rounded-lg bg-bg-subtle">
                  {v.thumbnail_url ? (
                    <Image src={v.thumbnail_url} alt="" fill className="object-cover" sizes="80px" />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text-pri">{v.title}</p>
                  <p className="text-xs text-text-sec">{v.creator?.display_name ?? "—"}</p>
                </div>
                <div>
                  <Badge variant="category">{v.category?.name ?? "—"}</Badge>
                </div>
                <p className="text-xs text-text-sec">
                  {[v.city, v.country].filter(Boolean).join(", ") || "—"}
                </p>
                <p className="text-xs text-text-ter">now</p>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    className="rounded-lg bg-[#2D6A4F] px-4 py-1.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#235C42]"
                    onClick={() => void patch(v.id, "approved")}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-[#E8E8E4] px-4 py-1.5 text-sm font-medium text-[#6B6B63] transition-colors duration-200 hover:border-[#C0392B] hover:text-[#C0392B]"
                    onClick={() => setRejectId(v.id)}
                  >
                    Reject
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setExpanded((e) => (e === v.id ? null : v.id))}
                  >
                    ⋯
                  </Button>
                </div>
              </div>
              {expanded === v.id ? (
                <div className="border-t border-border-default bg-bg-subtle px-4 py-4 md:px-6">
                  <p className="text-xs text-text-sec">{v.description}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="rounded-lg bg-[#2D6A4F] px-4 py-1.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#235C42]"
                      onClick={() => void patch(v.id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-[#E8E8E4] px-4 py-1.5 text-sm font-medium text-[#6B6B63] transition-colors duration-200 hover:border-[#C0392B] hover:text-[#C0392B]"
                      onClick={() => setRejectId(v.id)}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
        </div>
      </div>
      <RejectionModal
        open={rejectId !== null}
        onClose={() => setRejectId(null)}
        onConfirm={(reason) => {
          if (rejectId) void patch(rejectId, "rejected", reason);
          setRejectId(null);
        }}
      />
    </div>
  );
}
