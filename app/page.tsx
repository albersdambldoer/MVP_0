import { headers } from "next/headers";
import { HomePlayer } from "@/components/player/HomePlayer";
import { fetchApprovedVideoById } from "@/lib/data/fetch-public-video";
import { getFeaturedVideo, getCategoriesWithCounts } from "@/lib/data/videos";
import { getServerAuth } from "@/lib/auth/session";
import { getServiceClient } from "@/lib/supabase/service";
import type { Category } from "@/types";
import type { VideoWithRelations } from "@/types";

async function fetchHomeCategories(): Promise<
  Pick<Category, "id" | "name" | "slug" | "premium_only">[]
> {
  const service = getServiceClient();
  if (!service) {
    const rows = await getCategoriesWithCounts();
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      premium_only: r.premium_only,
    }));
  }
  const { data, error } = await service
    .from("categories")
    .select("id, name, slug, premium_only")
    .order("sort_order", { ascending: true });

  if (error || !data?.length) {
    const rows = await getCategoriesWithCounts();
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      premium_only: r.premium_only,
    }));
  }
  return data;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: { v?: string };
}) {
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? `${proto}://${host}`;
  const cookieHeader = h.get("cookie") ?? "";

  const pickId = searchParams?.v?.trim();

  const randomPromise = pickId
    ? Promise.resolve(null)
    : fetch(`${base}/api/videos/random`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
        body: JSON.stringify({}),
        cache: "no-store",
      })
        .then(async (res) => {
          if (!res.ok) return null;
          const json = (await res.json()) as { video?: VideoWithRelations };
          return json.video ?? null;
        })
        .catch(() => null);

  const chosenPromise = pickId ? fetchApprovedVideoById(pickId) : Promise.resolve(null);

  const [auth, categories, rnd, chosen] = await Promise.all([
    getServerAuth(),
    fetchHomeCategories(),
    randomPromise,
    chosenPromise,
  ]);

  let initialVideo = chosen ?? rnd ?? (await getFeaturedVideo());
  if (!initialVideo.hls_url && !initialVideo.raw_url) {
    initialVideo = {
      ...initialVideo,
      raw_url:
        "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    };
  }

  const isPremium = auth?.profile?.plan === "premium";
  const isLoggedIn = Boolean(auth?.user);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      <HomePlayer
        initialVideo={initialVideo}
        categories={categories}
        isPremium={isPremium}
        isLoggedIn={isLoggedIn}
      />
    </div>
  );
}
