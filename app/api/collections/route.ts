import { NextResponse } from "next/server";
import { CATALOG } from "@/lib/data/collections-catalog";
import { getCollectionBySlug } from "@/lib/data/videos";

export async function GET() {
  const body = CATALOG.map((c) => {
    const row = getCollectionBySlug(c.slug);
    const count =
      (row?.videos?.length ?? 0) > 0 ? row!.videos.length : c.displayVideoCount;
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      premium_only: c.premium_only,
      sort_order: c.sort_order,
      videoCount: count,
    };
  });
  return NextResponse.json({ collections: body });
}
