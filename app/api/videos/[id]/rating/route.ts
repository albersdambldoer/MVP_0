import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { devGetCurrentVote, devGetRatingTally } from "@/lib/dev-video-stats";
import { isValidUuid } from "@/lib/format-views";
import { getVideoById } from "@/lib/data/videos";
import { getServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

const SESSION_COOKIE = "al_session";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  const video = getVideoById(id);
  const baseP = video?.positive_count ?? 0;
  const baseN = video?.negative_count ?? 0;

  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value ?? null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isValidUuid(id)) {
    const service = getServiceClient();
    if (service) {
      const { data: summary } = await service
        .from("video_rating_summary")
        .select("positive_count, negative_count")
        .eq("video_id", id)
        .maybeSingle();

      let userRating: 1 | -1 | null = null;
      if (user) {
        const { data: row } = await service
          .from("video_ratings")
          .select("rating")
          .eq("video_id", id)
          .eq("user_id", user.id)
          .maybeSingle();
        if (row?.rating === 1 || row?.rating === -1) userRating = row.rating;
      } else if (sessionId) {
        const { data: row } = await service
          .from("video_ratings")
          .select("rating")
          .eq("video_id", id)
          .eq("session_id", sessionId)
          .maybeSingle();
        if (row?.rating === 1 || row?.rating === -1) userRating = row.rating;
      }

      return NextResponse.json({
        positive_count: summary?.positive_count ?? baseP,
        negative_count: summary?.negative_count ?? baseN,
        user_rating: userRating,
      });
    }
  }

  const t = devGetRatingTally(id, baseP, baseN);
  const actor = user?.id ?? sessionId ?? "anon";
  const vote = devGetCurrentVote(id, actor);
  return NextResponse.json({
    positive_count: t.positive,
    negative_count: t.negative,
    user_rating: vote,
  });
}
