import type { VideoWithRelations } from "@/types";

export function normalizeCategory(
  row: Record<string, unknown>,
): VideoWithRelations["category"] {
  const c = row.category ?? row.categories;
  if (c == null) return null;
  if (Array.isArray(c)) return (c[0] as VideoWithRelations["category"]) ?? null;
  return c as VideoWithRelations["category"];
}

/** Map a Supabase `videos` row (+ nested category, creator) to `VideoWithRelations`. */
export function mapVideoRowFromDb(
  row: Record<string, unknown> & {
    creator?: { display_name?: string | null } | null;
  },
): VideoWithRelations {
  const cr = row.creator;
  const cat = normalizeCategory(row);
  const base = row as unknown as Omit<VideoWithRelations, "creator" | "category">;
  return {
    ...base,
    id: String(base.id),
    creator_id: String(base.creator_id),
    category_id: String(base.category_id ?? ""),
    category: cat,
    creator: base.creator_id
      ? {
          id: String(base.creator_id),
          display_name: cr?.display_name ?? null,
        }
      : null,
  };
}
