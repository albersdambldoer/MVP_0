import { mockFeatured, mockRows } from "@/lib/mock-videos";
import { enrichVideo, getAllVideosFlat } from "@/lib/data/video-helpers";
import type { Category, HomeCategoryRow, VideoWithRelations } from "@/types";

export type CategoryWithCount = Pick<
  Category,
  "id" | "name" | "slug" | "premium_only" | "sort_order"
> & { videoCount: number };

function buildHomeCategoryRows(): HomeCategoryRow[] {
  return mockRows.map((row, idx) => {
    const premiumOnly = row.slug === "fire";
    const cat = row.videos[0]?.category;
    return {
      category: {
        id: cat?.id ?? `cat-${row.slug}`,
        name: row.title,
        slug: row.slug,
        premium_only: premiumOnly,
        sort_order: idx,
      },
      description: row.description,
      videos: row.videos.map((v) =>
        enrichVideo({
          ...v,
          category: v.category
            ? { ...v.category, premium_only: premiumOnly }
            : null,
        }),
      ),
      videoCount: 24,
    };
  });
}

export async function getFeaturedVideo(): Promise<VideoWithRelations> {
  return enrichVideo({
    ...mockFeatured,
    category: mockFeatured.category
      ? { ...mockFeatured.category, premium_only: false }
      : null,
  });
}

export async function getCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  const rows = buildHomeCategoryRows();
  return rows.map((r, i) => ({
    id: r.category.id,
    name: r.category.name,
    slug: r.category.slug,
    premium_only: r.category.premium_only,
    sort_order: i,
    videoCount: r.videoCount,
  }));
}

export async function getHomeCategoryRows(): Promise<HomeCategoryRow[]> {
  return buildHomeCategoryRows();
}

export function getAllVideos(): VideoWithRelations[] {
  return getAllVideosFlat();
}

export function getVideoById(id: string): VideoWithRelations | null {
  return getAllVideos().find((v) => v.id === id) ?? null;
}

export function getCollectionBySlug(slug: string): HomeCategoryRow | null {
  return buildHomeCategoryRows().find((r) => r.category.slug === slug) ?? null;
}

export function getHomeStats() {
  const rows = buildHomeCategoryRows();
  return {
    collections: rows.length,
    videosLabel: "200+",
    countries: 40,
  };
}
