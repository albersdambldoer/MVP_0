"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";

type Mode = "none" | "existing" | "new";

export type CollectionAssignment = {
  mode: Mode;
  collectionId: string;
  newName: string;
  newPremium: boolean;
};

const initial: CollectionAssignment = {
  mode: "none",
  collectionId: "",
  newName: "",
  newPremium: false,
};

export function CollectionAssignmentField({
  value,
  onChange,
}: {
  value: CollectionAssignment;
  onChange: (v: CollectionAssignment) => void;
}) {
  const [list, setList] = useState<
    { id: string; name: string; slug: string; premium_only: boolean }[]
  >([]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/collections");
      if (!res.ok) return;
      const j = (await res.json()) as {
        collections: { id: string; name: string; slug: string; premium_only: boolean }[];
      };
      setList(j.collections);
    })();
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium text-text-pri">Add to Collection</p>
        <p className="text-xs text-text-ter">
          Assign this video to an existing collection, or create a new one. Optional.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onChange({ ...value, mode: "existing" })}
          className={`rounded-2xl border p-4 text-left text-sm transition-colors ${
            value.mode === "existing"
              ? "border-accent/50 bg-accent-light"
              : "border-border-default bg-bg-subtle hover:border-border-strong"
          }`}
        >
          <span className="font-medium text-text-pri">Add to existing collection</span>
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...value, mode: "new" })}
          className={`rounded-2xl border p-4 text-left text-sm transition-colors ${
            value.mode === "new"
              ? "border-accent/50 bg-accent-light"
              : "border-border-default bg-bg-subtle hover:border-border-strong"
          }`}
        >
          <span className="font-medium text-text-pri">Create new collection</span>
        </button>
      </div>
      {value.mode === "existing" ? (
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-pri">Collection</label>
          <select
            className="w-full rounded-xl border border-border-default bg-bg-subtle px-4 py-3.5 text-sm text-text-pri"
            value={value.collectionId}
            onChange={(e) =>
              onChange({ ...value, collectionId: e.target.value })
            }
          >
            <option value="">Select…</option>
            {list.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {value.mode === "new" ? (
        <div className="space-y-3">
          <Input
            label="New collection name"
            value={value.newName}
            onChange={(e) => onChange({ ...value, newName: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm text-text-sec">
            <input
              type="checkbox"
              checked={value.newPremium}
              onChange={(e) => onChange({ ...value, newPremium: e.target.checked })}
              className="h-4 w-4 rounded border-border-default"
            />
            Premium only
          </label>
        </div>
      ) : null}
    </div>
  );
}

export { initial as defaultCollectionAssignment };
