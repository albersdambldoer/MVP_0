import { enrichVideo } from "@/lib/data/video-helpers";
import { getVideoById } from "@/lib/data/videos";
import { mapVideoRowFromDb } from "@/lib/data/video-map-db";
import { getServiceClient } from "@/lib/supabase/service";
import type { VideoWithRelations } from "@/types";

/**
 * Loads a single approved catalog video by id (service role).
 * Falls back to mock catalog when Supabase is not configured.
 */
export async function fetchApprovedVideoById(
  id: string,
): Promise<VideoWithRelations | null> {
  const service = getServiceClient();
  if (!service) {
    return getVideoById(id);
  }

  const { data, error } = await service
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
      category:categories(id, name, slug, premium_only),
      creator:profiles(display_name)
    `,
    )
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (error || !data) return null;
  return enrichVideo(mapVideoRowFromDb(data as Record<string, unknown>));
}
