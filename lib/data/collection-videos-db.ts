import { applyClientFilters } from "@/lib/data/collections-catalog";
import { enrichVideo } from "@/lib/data/video-helpers";
import { mapVideoRowFromDb } from "@/lib/data/video-map-db";
import { getServiceClient } from "@/lib/supabase/service";
import type { VideoWithRelations } from "@/types";

export type CollectionApiVideo = VideoWithRelations & { serverLocked: boolean };

const FREE_UNLOCKED_FIRST = 4;

/**
 * Approved videos for a category slug from Supabase.
 * Returns `null` when the service client is unavailable (caller may fall back to mock).
 */
export async function fetchCollectionVideosFromDb(
  slug: string,
  opts: {
    userPlan: "free" | "premium";
    sort: string;
    duration: string;
    country: string;
    q: string;
    page: number;
    limit: number;
  },
): Promise<{ videos: CollectionApiVideo[]; total: number; rawTotal: number } | null> {
  const service = getServiceClient();
  if (!service) return null;

  const { data: cat, error: catErr } = await service
    .from("categories")
    .select("id, slug, premium_only, name")
    .eq("slug", slug)
    .maybeSingle();

  if (catErr || !cat) {
    return { videos: [], total: 0, rawTotal: 0 };
  }

  if (opts.userPlan === "free" && cat.premium_only) {
    return { videos: [], total: 0, rawTotal: 0 };
  }

  const { data: rows, error: vErr } = await service
    .from("videos")
    .select(
      `
      id,
      creator_id,
      category_id,
      title,
      description,
      city,
      country,
      status,
      raw_url,
      hls_url,
      thumbnail_url,
      duration_seconds,
      rejection_reason,
      view_count,
      created_at,
      category:categories(id, name, slug, premium_only),
      creator:profiles(display_name)
    `,
    )
    .eq("status", "approved")
    .eq("category_id", cat.id)
    .order("created_at", { ascending: false });

  if (vErr) {
    console.error("fetchCollectionVideosFromDb", vErr);
    return null;
  }

  const list = (rows ?? []).map((r) =>
    enrichVideo(mapVideoRowFromDb(r as Record<string, unknown>)),
  );

  const q = opts.q.trim().toLowerCase();
  const searched = q
    ? list.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          (v.description && v.description.toLowerCase().includes(q)),
      )
    : list;

  const forFilters = searched.map((v) => ({ ...v, serverLocked: false }));
  const sorted = applyClientFilters(forFilters, {
    sort: opts.sort === "a-z" ? "a-z" : opts.sort,
    duration: opts.duration,
    country: opts.country,
  });

  if (opts.sort === "latest" || opts.sort === "") {
    sorted.sort((a, b) => {
      const ac = (a as VideoWithRelations & { created_at?: string }).created_at ?? "";
      const bc = (b as VideoWithRelations & { created_at?: string }).created_at ?? "";
      return bc.localeCompare(ac);
    });
  }

  const rawTotal = sorted.length;
  const start = (opts.page - 1) * opts.limit;
  const pageItems = sorted.slice(start, start + opts.limit);

  const premium = opts.userPlan === "premium";
  const videos: CollectionApiVideo[] = pageItems.map((v, idx) => {
    const globalIndex = start + idx;
    const serverLocked = !premium && globalIndex >= FREE_UNLOCKED_FIRST;
    return { ...v, serverLocked };
  });

  return { videos, total: rawTotal, rawTotal };
}
