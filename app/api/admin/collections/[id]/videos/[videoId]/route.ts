import { NextResponse } from "next/server";
import { getAdminOrNull } from "@/lib/auth/admin";
import { getServiceClient } from "@/lib/supabase/service";

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string; videoId: string } },
) {
  if (!(await getAdminOrNull())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const service = getServiceClient();
  if (!service) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }
  const { error } = await service
    .from("collection_videos")
    .delete()
    .eq("collection_id", params.id)
    .eq("video_id", params.videoId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
