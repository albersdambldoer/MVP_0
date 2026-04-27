import type { VideoWithRelations } from "@/types";
import { mockRows } from "@/lib/mock-videos";

/** Pending queue sample until Supabase query is wired. */
export async function getPendingVideos(): Promise<VideoWithRelations[]> {
  return mockRows.flatMap((r, ri) =>
    r.videos.slice(0, 2).map((v, vi) => ({
      ...v,
      id: `${v.id}-pending-${ri}-${vi}`,
      status: "pending" as const,
      category: v.category
        ? { ...v.category, premium_only: v.category.premium_only ?? false }
        : null,
      creator: {
        id: "c-demo",
        display_name: "Studio North",
      },
    })),
  );
}
