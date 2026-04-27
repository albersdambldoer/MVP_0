import { NextResponse } from "next/server";
import { getAdminOrNull } from "@/lib/auth/admin";
import { getServiceClient } from "@/lib/supabase/service";
import { z } from "zod";

const bodySchema = z.object({ videoIds: z.array(z.string().min(1)) });

export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  if (!(await getAdminOrNull())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const service = getServiceClient();
  if (!service) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }
  const p = bodySchema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) {
    return NextResponse.json({ error: p.error.flatten() }, { status: 400 });
  }
  const rows = p.data.videoIds.map((video_id, i) => ({
    collection_id: params.id,
    video_id,
    sort_order: i,
  }));
  const { error } = await service.from("collection_videos").upsert(rows, {
    onConflict: "collection_id, video_id",
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
