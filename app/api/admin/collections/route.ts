import { NextResponse } from "next/server";
import { getAdminOrNull } from "@/lib/auth/admin";
import { listAllCollections } from "@/lib/data/collections-catalog";
import { getServiceClient } from "@/lib/supabase/service";
import { slugify } from "@/lib/slugify";
import { z } from "zod";

const postSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional().nullable(),
  premium_only: z.boolean().optional().default(false),
  sort_order: z.number().int().optional().default(0),
});

export async function GET() {
  if (!(await getAdminOrNull())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const service = getServiceClient();
  if (service) {
    const { data, error } = await service
      .from("categories")
      .select("id, name, slug, description, premium_only, sort_order")
      .order("sort_order", { ascending: true });
    if (!error && data?.length) {
      const withCounts = await Promise.all(
        data.map(async (c) => {
          const { count } = await service
            .from("collection_videos")
            .select("*", { count: "exact", head: true })
            .eq("collection_id", c.id);
          return { ...c, videoCount: count ?? 0 };
        }),
      );
      return NextResponse.json({ collections: withCounts });
    }
  }
  return NextResponse.json({
    collections: listAllCollections().map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      premium_only: c.premium_only,
      sort_order: c.sort_order,
      videoCount: c.displayVideoCount,
    })),
  });
}

export async function POST(req: Request) {
  if (!(await getAdminOrNull())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const j = await req.json().catch(() => ({}));
  const p = postSchema.safeParse(j);
  if (!p.success) {
    return NextResponse.json({ error: p.error.flatten() }, { status: 400 });
  }
  const service = getServiceClient();
  if (!service) {
    return NextResponse.json(
      { error: "Server configuration missing for DB writes" },
      { status: 503 },
    );
  }
  const slug = `${slugify(p.data.name)}-${Date.now()}`;
  const { data, error } = await service
    .from("categories")
    .insert({
      name: p.data.name,
      slug,
      description: p.data.description ?? null,
      premium_only: p.data.premium_only,
      sort_order: p.data.sort_order,
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id: data?.id });
}
