import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { devApplyRating } from "@/lib/dev-video-stats";
import { isValidUuid } from "@/lib/format-views";
import { getVideoById } from "@/lib/data/videos";
import { getServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  rating: z.union([z.literal(1), z.literal(-1)]),
  sessionId: z.string().min(1).optional(),
});

const SESSION_COOKIE = "al_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 400;

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  const json = await request.json().catch(() => ({}));
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { rating } = parsed.data;
  const video = getVideoById(id);
  const baseP = video?.positive_count ?? 0;
  const baseN = video?.negative_count ?? 0;

  const cookieStore = await cookies();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let sessionId = parsed.data.sessionId ?? cookieStore.get(SESSION_COOKIE)?.value;
  if (!user && !sessionId) {
    sessionId = crypto.randomUUID();
  }

  if (isValidUuid(id)) {
    const service = getServiceClient();
    if (service) {
      if (user) {
        const { error } = await service.from("video_ratings").upsert(
          {
            video_id: id,
            user_id: user.id,
            session_id: null,
            rating,
          },
          { onConflict: "video_id,user_id" },
        );
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 500 });
        }
      } else if (sessionId) {
        const { error } = await service.from("video_ratings").upsert(
          {
            video_id: id,
            user_id: null,
            session_id: sessionId,
            rating,
          },
          { onConflict: "video_id,session_id" },
        );
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 500 });
        }
      }

      const { data: summary } = await service
        .from("video_rating_summary")
        .select("positive_count, negative_count")
        .eq("video_id", id)
        .maybeSingle();

      const res = NextResponse.json({
        positive_count: summary?.positive_count ?? 0,
        negative_count: summary?.negative_count ?? 0,
      });
      if (!user && sessionId) {
        res.cookies.set(SESSION_COOKIE, sessionId, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: COOKIE_MAX_AGE,
        });
      }
      return res;
    }
  }

  const actor = user?.id ?? sessionId ?? "anonymous";
  const tall = devApplyRating(id, baseP, baseN, actor, rating);
  const res = NextResponse.json({
    positive_count: tall.positive,
    negative_count: tall.negative,
  });
  if (!user && sessionId) {
    res.cookies.set(SESSION_COOKIE, sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: COOKIE_MAX_AGE,
    });
  }
  return res;
}
