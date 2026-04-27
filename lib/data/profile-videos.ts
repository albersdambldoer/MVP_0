import { enrichVideo } from "@/lib/data/video-helpers";
import { mockRows } from "@/lib/mock-videos";
import { createClient } from "@/lib/supabase/server";
import type { VideoWithRelations } from "@/types";

export interface ProfileVideosBuckets {
  /** Submitted uploads still in review or transcoding */
  inReview: VideoWithRelations[];
  /** Approved and eligible to appear on the site */
  approved: VideoWithRelations[];
  rejected: VideoWithRelations[];
}

function emptyBuckets(): ProfileVideosBuckets {
  return { inReview: [], approved: [], rejected: [] };
}

function normalizeCategory(
  row: Record<string, unknown>,
): VideoWithRelations["category"] {
  const c = row.category ?? row.categories;
  if (c == null) return null;
  if (Array.isArray(c)) return (c[0] as VideoWithRelations["category"]) ?? null;
  return c as VideoWithRelations["category"];
}

function rowToVideo(row: Record<string, unknown>): VideoWithRelations {
  const {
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
  } = row;
  return {
    id: String(id),
    creator_id: String(creator_id),
    category_id: String(category_id ?? ""),
    title: String(title ?? ""),
    description: (description as string | null) ?? null,
    city: (city as string | null) ?? null,
    country: (country as string | null) ?? null,
    status: status as VideoWithRelations["status"],
    raw_url: (raw_url as string | null) ?? null,
    hls_url: (hls_url as string | null) ?? null,
    thumbnail_url: (thumbnail_url as string | null) ?? null,
    duration_seconds: (duration_seconds as number | null) ?? null,
    rejection_reason: (rejection_reason as string | null) ?? null,
    view_count: Number(view_count ?? 0),
    category: normalizeCategory(row),
  };
}

/** Creator’s videos from Supabase (RLS must allow select where creator_id = auth.uid()). */
export async function fetchMyProfileVideos(userId: string): Promise<ProfileVideosBuckets> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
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
        category:categories(id, name, slug, premium_only)
      `,
      )
      .eq("creator_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    const rows = (data ?? []) as Record<string, unknown>[];
    const buckets = emptyBuckets();
    for (const r of rows) {
      const v = enrichVideo(rowToVideo(r));
      if (v.status === "pending" || v.status === "processing") {
        buckets.inReview.push(v);
      } else if (v.status === "approved") {
        buckets.approved.push(v);
      } else if (v.status === "rejected") {
        buckets.rejected.push(v);
      }
    }
    return buckets;
  } catch (e) {
    console.error("fetchMyProfileVideos", e);
    return emptyBuckets();
  }
}

/** Sample buckets when running without Supabase (development only). */
export function getDemoProfileVideoBuckets(displayName: string): ProfileVideosBuckets {
  const base = mockRows[0]?.videos[0];
  if (!base) return emptyBuckets();
  const creator = {
    id: "demo-local",
    display_name: displayName,
    avatar_url: null as string | null,
  };
  const mk = (over: Partial<VideoWithRelations>): VideoWithRelations =>
    enrichVideo({
      ...base,
      creator,
      ...over,
    });

  return {
    inReview: [
      mk({
        id: "00000000-0000-4000-8000-000000000001",
        status: "pending",
        title: "Sample: awaiting editorial review",
        rejection_reason: null,
      }),
      mk({
        id: "00000000-0000-4000-8000-000000000002",
        status: "processing",
        title: "Sample: transcoding",
        rejection_reason: null,
      }),
    ],
    approved: [
      mk({
        id: "00000000-0000-4000-8000-000000000003",
        status: "approved",
        title: "Sample: live on Ambient",
        rejection_reason: null,
        view_count: 120,
      }),
    ],
    rejected: [
      mk({
        id: "00000000-0000-4000-8000-000000000004",
        status: "rejected",
        title: "Sample: not accepted",
        rejection_reason:
          "Thumbnail or audio did not meet our calm-content guidelines. You may upload a revised cut.",
      }),
    ],
  };
}
