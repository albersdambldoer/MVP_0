import { NextResponse } from "next/server";
import { devIncrementView } from "@/lib/dev-video-stats";
import { isValidUuid } from "@/lib/format-views";
import { getServiceClient } from "@/lib/supabase/service";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  if (isValidUuid(id)) {
    const service = getServiceClient();
    if (service) {
      const { error } = await service.rpc("increment_view_count", { p_video_id: id });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true, success: true });
    }
  }
  devIncrementView(id);
  return NextResponse.json({ ok: true, success: true });
}
