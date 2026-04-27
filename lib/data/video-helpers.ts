import { mockFeatured, mockRows } from "@/lib/mock-videos";
import type { VideoWithRelations } from "@/types";

const defaultCreator = {
  id: "creator-demo",
  display_name: "Studio North",
  avatar_url: null as string | null,
};

function seedFromId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h + id.charCodeAt(i) * (i + 1)) % 1000;
  return h;
}

export function enrichVideo(v: VideoWithRelations): VideoWithRelations {
  const s = seedFromId(v.id);
  return {
    ...v,
    creator: v.creator ?? defaultCreator,
    category: v.category
      ? { ...v.category, premium_only: v.category.premium_only ?? false }
      : null,
    positive_count: v.positive_count ?? 420 + (s % 500),
    negative_count: v.negative_count ?? 6 + (s % 32),
  };
}

export function getAllVideosFlat(): VideoWithRelations[] {
  const list: VideoWithRelations[] = [mockFeatured, ...mockRows.flatMap((r) => r.videos)];
  const map = new Map<string, VideoWithRelations>();
  for (const v of list) {
    if (!map.has(v.id)) {
      map.set(v.id, enrichVideo({ ...v }));
    }
  }
  return Array.from(map.values());
}
