import { NextResponse } from "next/server";
import { z } from "zod";
import { getAllVideos } from "@/lib/data/videos";
import { getServerAuth } from "@/lib/auth/session";
import { getServiceClient } from "@/lib/supabase/service";
import type { VideoWithRelations } from "@/types";

const bodySchema = z.object({
  categorySlug: z.string().min(1).max(120).optional(),
  currentVideoId: z.string().min(1).max(120).optional(),
});

function mapDbVideo(
  row: Record<string, unknown> & {
    creator?: { display_name?: string | null } | null;
  },
): VideoWithRelations {
  const { creator: cr, ...rest } = row;
  const base = rest as Omit<VideoWithRelations, "creator">;
  return {
    ...base,
    creator: base.creator_id
      ? {
          id: String(base.creator_id),
          display_name: cr?.display_name ?? null,
        }
      : null,
  };
}

/** Mock catalog when Service Role / DB is unavailable (dev). */
function randomFromMock(opts: {
  categorySlug?: string;
  excludeId?: string;
  premiumUser: boolean;
}): VideoWithRelations | null {
  let list = getAllVideos().filter((v) => v.status === "approved");
  if (!opts.premiumUser) {
    list = list.filter((v) => !v.category?.premium_only);
  }
  const slug = opts.categorySlug?.toLowerCase();
  if (slug && slug !== "all") {
    list = list.filter((v) => v.category?.slug === slug);
  }
  if (opts.excludeId) {
    list = list.filter((v) => v.id !== opts.excludeId);
  }
  if (!list.length) return null;
  return list[Math.floor(Math.random() * list.length)] ?? null;
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    json = {};
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { categorySlug, currentVideoId } = parsed.data;
  const auth = await getServerAuth();
  const premiumUser = auth?.profile?.plan === "premium";

  const service = getServiceClient();
  if (!service) {
    const v = randomFromMock({
      categorySlug,
      excludeId: currentVideoId,
      premiumUser,
    });
    if (!v) {
      return NextResponse.json({ error: "No videos found" }, { status: 404 });
    }
    return NextResponse.json({ video: v });
  }

  const { data: categories, error: catErr } = await service
    .from("categories")
    .select("id, slug, premium_only");

  if (catErr || !categories?.length) {
    const v = randomFromMock({
      categorySlug,
      excludeId: currentVideoId,
      premiumUser,
    });
    if (!v) {
      return NextResponse.json({ error: "No videos found" }, { status: 404 });
    }
    return NextResponse.json({ video: v });
  }

  const slugFilter = categorySlug?.toLowerCase();
  const isAll = !slugFilter || slugFilter === "all";

  let allowedCatIds: string[] = categories
    .filter((c) => {
      if (!premiumUser && c.premium_only) return false;
      return true;
    })
    .map((c) => c.id);

  if (!isAll) {
    const match = categories.find((c) => c.slug === slugFilter);
    if (!match) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    if (!premiumUser && match.premium_only) {
      return NextResponse.json({ error: "Premium required" }, { status: 403 });
    }
    allowedCatIds = [match.id];
  }

  if (!allowedCatIds.length) {
    return NextResponse.json({ error: "No videos found" }, { status: 404 });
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
      category:categories(id, name, slug, premium_only),
      creator:profiles(display_name)
    `,
    )
    .eq("status", "approved")
    .in("category_id", allowedCatIds);

  if (vErr) {
    return NextResponse.json({ error: vErr.message }, { status: 500 });
  }

  let list = (rows ?? []).map((r) =>
    mapDbVideo(r as Record<string, unknown> & { creator?: { display_name?: string | null } }),
  );

  if (currentVideoId) {
    list = list.filter((v) => v.id !== currentVideoId);
  }

  if (!list.length) {
    const v = randomFromMock({
      categorySlug,
      excludeId: currentVideoId,
      premiumUser,
    });
    if (!v) {
      return NextResponse.json({ error: "No videos found" }, { status: 404 });
    }
    return NextResponse.json({ video: v });
  }

  const pick = list[Math.floor(Math.random() * list.length)];
  return NextResponse.json({ video: pick });
}
