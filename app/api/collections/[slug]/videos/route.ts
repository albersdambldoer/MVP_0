import { NextResponse } from "next/server";
import {
  applyClientFilters,
  getVideosForCollectionSlug,
} from "@/lib/data/collections-catalog";
import { fetchCollectionVideosFromDb } from "@/lib/data/collection-videos-db";
import { getServerAuth } from "@/lib/auth/session";

export async function GET(
  request: Request,
  { params }: { params: { slug: string } },
) {
  const slug = params.slug;
  const { searchParams } = new URL(request.url);
  const sort = searchParams.get("sort") ?? "latest";
  const duration = searchParams.get("duration") ?? "any";
  const country = searchParams.get("country") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") ?? "12")));
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();

  const auth = await getServerAuth();
  const plan = auth?.profile?.plan ?? "free";
  const userPlan = plan === "premium" ? "premium" : "free";

  const fromDb = await fetchCollectionVideosFromDb(slug, {
    userPlan,
    sort: sort === "a-z" ? "a-z" : sort,
    duration,
    country,
    q,
    page,
    limit,
  });

  if (fromDb !== null) {
    const videos = fromDb.videos.map((v) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      city: v.city,
      country: v.country,
      view_count: v.view_count,
      duration_seconds: v.duration_seconds,
      thumbnail_url: v.thumbnail_url,
      hls_url: v.hls_url,
      raw_url: v.raw_url,
      status: v.status,
      positive_count: v.positive_count,
      negative_count: v.negative_count,
      serverLocked: v.serverLocked,
      category: v.category,
      creator: v.creator,
    }));
    return NextResponse.json({
      videos,
      total: fromDb.total,
      page,
      limit,
      rawTotal: fromDb.rawTotal,
    });
  }

  const { items: raw, total: rawTotal } = getVideosForCollectionSlug(slug, { userPlan });
  const searched = q
    ? raw.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          (v.description && v.description.toLowerCase().includes(q)),
      )
    : raw;
  const sorted = applyClientFilters(searched, {
    sort: sort === "a-z" ? "a-z" : sort,
    duration: duration,
    country,
  });
  const total = sorted.length;
  const start = (page - 1) * limit;
  const pageItems = sorted.slice(start, start + limit);

  const videos = pageItems.map((v) => ({
    id: v.id,
    title: v.title,
    description: v.description,
    city: v.city,
    country: v.country,
    view_count: v.view_count,
    duration_seconds: v.duration_seconds,
    thumbnail_url: v.thumbnail_url,
    hls_url: v.hls_url,
    raw_url: v.raw_url,
    status: v.status,
    positive_count: v.positive_count,
    negative_count: v.negative_count,
    serverLocked: v.serverLocked,
    category: v.category,
    creator: v.creator,
  }));

  return NextResponse.json({ videos, total, page, limit, rawTotal });
}
