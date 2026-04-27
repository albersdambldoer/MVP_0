import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getServiceClient } from "@/lib/supabase/service";
import { slugify } from "@/lib/slugify";

const schema = z
  .object({
    title: z.string().min(1).max(200),
    category_id: z.string().min(1).max(80),
    city: z.string().max(120).optional().nullable(),
    country: z.string().max(120).optional().nullable(),
    description: z.string().max(4000).optional().nullable(),
    raw_url: z.string().url(),
    collectionId: z.string().min(1).max(100).optional(),
    newCollection: z
      .object({
        name: z.string().min(1).max(200),
        premiumOnly: z.boolean(),
      })
      .optional(),
  })
  .refine(
    (d) => !(d.collectionId && d.newCollection),
    { message: "Use either collectionId or newCollection, not both" },
  );

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const service = getServiceClient();
    let targetCollectionId: string | null = parsed.data.collectionId ?? null;

    if (parsed.data.newCollection) {
      const name = parsed.data.newCollection.name.trim();
      const slug = slugify(name);
      if (service) {
        const { data: cat, error: ce } = await service
          .from("categories")
          .insert({
            name,
            slug: `${slug}-${Date.now()}`,
            description: null,
            premium_only: parsed.data.newCollection.premiumOnly,
            sort_order: 900,
          })
          .select("id")
          .single();
        if (ce) throw ce;
        if (cat?.id) targetCollectionId = cat.id;
      } else {
        // Dev without DB: keep category_id only, skip join
        targetCollectionId = null;
      }
    }

    const { data, error } = await supabase
      .from("videos")
      .insert({
        creator_id: user.id,
        category_id: parsed.data.category_id,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        city: parsed.data.city ?? null,
        country: parsed.data.country ?? null,
        status: "pending",
        raw_url: parsed.data.raw_url,
        hls_url: null,
        thumbnail_url: null,
        duration_seconds: null,
        rejection_reason: null,
        view_count: 0,
      })
      .select("id")
      .single();

    if (error) throw error;
    const videoId = data?.id;
    if (!videoId) throw new Error("No video id");

    if (targetCollectionId && service) {
      const { error: jerr } = await service.from("collection_videos").insert({
        collection_id: targetCollectionId,
        video_id: videoId,
        sort_order: 0,
      });
      if (jerr) {
        console.error(jerr);
      }
    }

    return NextResponse.json({ id: videoId });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Insert failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
