import { Heart, Lock } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/Button";
import { VideoCard } from "@/components/ui/VideoCard";
import { getServerAuth } from "@/lib/auth/session";
import { mockRows } from "@/lib/mock-videos";

export const metadata = {
  title: "Favorites",
};

export default async function FavoritesPage() {
  const auth = await getServerAuth();
  if (!auth) redirect("/login?next=/favorites");

  const plan = auth.profile?.plan ?? "free";

  if (plan === "free") {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-32 text-center">
        <Lock className="h-10 w-10 text-text-ter" strokeWidth={1.25} aria-hidden />
        <h1 className="mt-4 font-display text-2xl text-text-pri">Favorites are a Premium feature</h1>
        <p className="mt-2 text-sm text-text-sec">
          Save videos you love and return to them anytime.
        </p>
        <Link href="/pricing" className={`${buttonVariants({ variant: "primary", size: "md" })} mt-6`}>
          Upgrade to Premium →
        </Link>
      </div>
    );
  }

  const favorites = mockRows[0]?.videos.slice(0, 3) ?? [];

  if (favorites.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-32 text-center">
        <Heart className="h-10 w-10 text-text-ter" strokeWidth={1.25} aria-hidden />
        <h1 className="mt-4 font-display text-xl text-text-pri">Nothing saved yet</h1>
        <p className="mt-2 text-sm text-text-sec">
          Heart any video while watching to save it here.
        </p>
        <Link href="/" className={`${buttonVariants({ variant: "ghost", size: "md" })} mt-8`}>
          Start watching →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
      <h1 className="font-display text-4xl font-light text-text-pri">
        Your favorites{" "}
        <span className="text-lg font-normal text-text-ter">({favorites.length})</span>
      </h1>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {favorites.map((v) => (
          <VideoCard key={v.id} video={v} userPlan="premium" />
        ))}
      </div>
    </div>
  );
}
