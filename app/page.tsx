import { Suspense, type ReactNode } from "react";
import { headers } from "next/headers";
import { Navbar } from "@/components/layout/Navbar";
import { HomePlayer } from "@/components/player/HomePlayer";
import { getFeaturedVideo, getCategoriesWithCounts } from "@/lib/data/videos";
import { getServerAuth } from "@/lib/auth/session";
import { getServiceClient } from "@/lib/supabase/service";
import type { Category } from "@/types";
import type { VideoWithRelations } from "@/types";

function navbarFallback(): ReactNode {
  return (
    <div
      className="fixed inset-x-0 top-0 z-[70] h-16 bg-transparent"
      aria-hidden
    />
  );
}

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

export default async function HomePage() {
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? `${proto}://${host}`;
  const cookieHeader = h.get("cookie") ?? "";

  const randomPromise = fetch(`${base}/api/videos/random`, {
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

  const [auth, categories, rnd] = await Promise.all([
    getServerAuth(),
    fetchHomeCategories(),
    randomPromise,
  ]);

  let initialVideo = rnd ?? (await getFeaturedVideo());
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
      <Suspense fallback={navbarFallback()}>
        <Navbar />
      </Suspense>
      <HomePlayer
        initialVideo={initialVideo}
        categories={categories}
        isPremium={isPremium}
        isLoggedIn={isLoggedIn}
      />
    </div>
  );
}
