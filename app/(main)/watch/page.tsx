import { mockFeatured, mockRows } from "@/lib/mock-videos";
import { VideoPlayer } from "@/components/player/VideoPlayer";

export const metadata = {
  title: "Watch",
};

export default function WatchPage({
  searchParams,
}: {
  searchParams?: { v?: string; category?: string };
}) {
  const id = searchParams?.v;
  const all = [mockFeatured, ...mockRows.flatMap((r) => r.videos)];
  const video = all.find((x) => x.id === id) ?? mockFeatured;

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      <div className="overflow-hidden rounded-3xl border border-border-default bg-bg-surface">
        <div className="aspect-video min-h-[240px]">
          <VideoPlayer video={video} variant="browse" className="h-full" />
        </div>
      </div>
      <div className="mt-10 max-w-2xl space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-ter">
          {video.category?.name ?? "Ambient"}
        </p>
        <h1 className="font-display text-4xl font-light text-text-pri">
          {video.title}
        </h1>
        <p className="text-sm text-text-sec">
          {video.description ?? "Slow, high-bitrate ambient streams will appear here."}
        </p>
      </div>
    </div>
  );
}
