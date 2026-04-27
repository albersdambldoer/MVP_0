"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { buttonVariants, Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { pushToast } from "@/lib/stores/toast-store";

type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  premium_only: boolean;
  sort_order: number;
  videoCount: number;
};

export default function AdminCollectionsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [load, setLoad] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", premium: false, sort: 0 });

  const loadRows = useCallback(async () => {
    setLoad(true);
    const res = await fetch("/api/admin/collections");
    if (res.ok) {
      const j = (await res.json()) as { collections: Row[] };
      setRows(j.collections);
    } else {
      pushToast("error", "Failed to load collections");
    }
    setLoad(false);
  }, []);

  useEffect(() => {
    void loadRows();
  }, [loadRows]);

  async function create() {
    const res = await fetch("/api/admin/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        description: form.description || null,
        premium_only: form.premium,
        sort_order: form.sort,
      }),
    });
    if (res.ok) {
      pushToast("success", "Collection created");
      setCreateOpen(false);
      setForm({ name: "", description: "", premium: false, sort: 0 });
      void loadRows();
    } else {
      const t = await res.text();
      pushToast("error", t);
    }
  }

  return (
    <div>
      <div className="mb-10 flex items-center justify-between">
        <h1 className="font-display text-3xl text-text-pri">Collections</h1>
        <Button type="button" variant="primary" onClick={() => setCreateOpen(true)}>
          New Collection
        </Button>
      </div>
      {load ? (
        <p className="text-sm text-text-sec">Loading…</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border-default bg-bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-default bg-bg-subtle text-text-ter">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Videos</th>
                <th className="px-4 py-3 font-medium">Tier</th>
                <th className="px-4 py-3 font-medium">Sort</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-border-default last:border-0">
                  <td className="px-4 py-3 font-display text-sm font-normal text-text-pri">
                    {r.name}
                  </td>
                  <td className="px-4 py-3 text-text-sec">{r.videoCount}</td>
                  <td className="px-4 py-3">
                    {r.premium_only ? (
                      <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-white">Premium</span>
                    ) : (
                      <span className="text-text-sec">Free</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-text-sec">{r.sort_order}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <span className="text-xs text-text-ter" title="Manage videos: use API or DB for now">
                        Manage
                      </span>
                      <button type="button" className="rounded-lg p-2 text-text-ter hover:bg-bg-subtle">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="rounded-lg p-2 text-danger hover:bg-danger-light"
                        onClick={async () => {
                          if (!confirm("Delete this collection?")) return;
                          const res = await fetch(`/api/admin/collections/${r.id}`, {
                            method: "DELETE",
                          });
                          if (res.ok) {
                            void loadRows();
                            pushToast("success", "Deleted");
                          } else {
                            pushToast("error", await res.text());
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New collection"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-pri">Description</label>
            <textarea
              className="w-full min-h-[80px] rounded-xl border border-border-default bg-bg-subtle px-4 py-3 text-sm"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-text-sec">
            <input
              type="checkbox"
              checked={form.premium}
              onChange={(e) => setForm((f) => ({ ...f, premium: e.target.checked }))}
            />
            Premium only
          </label>
          <div className="flex gap-2">
            <Button type="button" variant="primary" onClick={() => void create()}>
              Save collection
            </Button>
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
