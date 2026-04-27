"use client";

import { Lock, Search, SlidersHorizontal, Wind, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Plan, VideoWithRelations } from "@/types";
import { buttonVariants, Button } from "@/components/ui/Button";
import { VideoCard } from "@/components/ui/VideoCard";
import { CATALOG, getFreeSidebarSlugs } from "@/lib/data/collections-catalog";
import { VideoModal } from "./VideoModal";

type ApiVideo = VideoWithRelations & { serverLocked: boolean };

export function CollectionsBrowser({ userPlan }: { userPlan: Plan }) {
  const router = useRouter();
  const sp = useSearchParams();
  const isPremium = userPlan === "premium";
  const [slug, setSlug] = useState(() => {
    const c = sp.get("c");
    if (c) return c;
    const first = isPremium ? CATALOG[0] : getFreeSidebarSlugs()[0];
    return first?.slug ?? CATALOG[0]!.slug;
  });
  const [query, setQuery] = useState(sp.get("q") ?? "");
  const [sort, setSort] = useState<"latest" | "views" | "a-z">("latest");
  const [filterOpen, setFilterOpen] = useState(false);
  const [duration, setDuration] = useState<"any" | "under30" | "30-60" | "hour+">("any");
  const [country, setCountry] = useState("");
  const [page, setPage] = useState(1);
  const [load, setLoad] = useState<ApiVideo[] | null>(null);
  const [total, setTotal] = useState(0);
  const [fetching, setFetching] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoWithRelations | null>(null);

  const showAllCollections = isPremium;
  const sidebarItems = useMemo(
    () => (isPremium ? CATALOG : getFreeSidebarSlugs()),
    [isPremium],
  );
  const activeCollection = CATALOG.find((c) => c.slug === slug);

  const fetchPage = useCallback(
    async (p: number, replace = false) => {
      setFetching(true);
      const params = new URLSearchParams();
      params.set("sort", sort);
      if (sort === "a-z") params.set("sort", "a-z");
      params.set("page", String(p));
      params.set("limit", "12");
      if (duration !== "any") params.set("duration", duration);
      if (country.trim()) params.set("country", country.trim());
      if (query.trim()) params.set("q", query.trim());
      const res = await fetch(
        `/api/collections/${slug}/videos?${params.toString()}`,
      );
      if (!res.ok) {
        setLoad([]);
        setTotal(0);
        setFetching(false);
        return;
      }
      const j = (await res.json()) as { videos: ApiVideo[]; total: number };
      setTotal(j.total);
      if (replace) {
        setLoad(j.videos);
      } else {
        setLoad((prev) => [...(prev ?? []), ...j.videos]);
      }
      setFetching(false);
    },
    [country, duration, query, slug, sort],
  );

  useEffect(() => {
    setPage(1);
    setLoad(null);
    void fetchPage(1, true);
  }, [fetchPage, slug, sort, duration, country, query]);

  const onSelectSlug = (s: string) => {
    setSlug(s);
    setPage(1);
    setLoad(null);
    router.push(`/collections?c=${s}`, { scroll: false });
  };

  const hasMore = load && load.length < total;
  const collectionName = activeCollection?.name ?? "Collections";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full max-w-full">
      <aside className="sticky top-0 flex h-[calc(100vh-4rem)] w-[260px] shrink-0 flex-col border-r border-border-default bg-bg-surface">
        <div className="px-6 pb-4 pt-8">
          <h1 className="font-display text-xl font-normal text-text-pri">Collections</h1>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {sidebarItems.map((c) => {
            const inNav = CATALOG.find((x) => x.slug === c.slug) ?? c;
            const isActive = slug === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => onSelectSlug(c.slug)}
                className={`flex w-full items-center justify-between px-6 py-3.5 text-left text-sm transition-all duration-200 ${
                  isActive
                    ? "border-l-2 border-accent bg-accent-light pl-[22px] font-medium text-accent-text"
                    : "border-l-2 border-transparent pl-6 text-text-sec hover:bg-bg-subtle hover:text-text-pri"
                }`}
              >
                <span className="line-clamp-1">{inNav.name}</span>
                {isPremium && inNav.premium_only ? (
                  <span className="ml-1 shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] text-white">
                    PRO
                  </span>
                ) : null}
              </button>
            );
          })}
          {!isPremium ? (
            <>
              <div className="my-2 h-px bg-border-default" />
              <Link
                href="/pricing"
                className="flex w-full items-center gap-3 rounded-r-xl px-6 py-3 text-left text-sm text-text-ter transition-colors hover:bg-bg-subtle"
              >
                <Lock className="h-4 w-4" strokeWidth={1.5} />
                Premium collections
              </Link>
            </>
          ) : null}
        </div>
        <div className="mt-auto border-t border-border-default px-6 py-6">
          {!isPremium ? (
            <div className="rounded-xl bg-accent-light p-4 text-xs text-accent-text">
              <p className="font-medium">Unlock all collections</p>
              <Link href="/pricing" className="mt-1 inline-block font-medium text-accent underline">
                Get Premium &rarr;
              </Link>
            </div>
          ) : (
            <p className="text-xs text-text-ter">
              <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent" />
              Premium member
            </p>
          )}
        </div>
      </aside>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg-base p-8">
        <div className="sticky top-0 z-10 -mx-2 mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border-default bg-bg-base/90 px-2 py-4 backdrop-blur">
          <div>
            <span className="font-display text-2xl font-light text-text-pri">
              {collectionName}
            </span>
            <span className="ml-3 text-sm text-text-ter">{total} videos</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-ter" />
              <input
                type="search"
                className="w-48 rounded-xl border border-border-default bg-bg-subtle py-2 pl-8 pr-8 text-sm text-text-pri"
                placeholder="Search…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-text-ter"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
            <select
              className="rounded-xl border border-border-default bg-bg-surface py-2 pl-3 pr-8 text-sm"
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
            >
              <option value="latest">Latest</option>
              <option value="views">Most viewed</option>
              <option value="a-z">A–Z</option>
            </select>
            <div className="relative">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="gap-1"
                onClick={() => setFilterOpen((v) => !v)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </Button>
              {filterOpen ? (
                <div className="absolute right-0 top-full z-20 mt-2 w-60 rounded-2xl border border-border-default bg-bg-surface p-5 shadow-none">
                  <p className="text-xs text-text-ter">Duration</p>
                  <div className="mt-2 flex flex-col gap-1 text-sm">
                    {(
                      [
                        "any",
                        "under30",
                        "30-60",
                        "hour+",
                      ] as const
                    ).map((d) => (
                      <label key={d} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="d"
                          checked={duration === d}
                          onChange={() => {
                            setDuration(d);
                            setPage(1);
                          }}
                        />
                        {d === "any"
                          ? "Any"
                          : d === "under30"
                            ? "Under 30 min"
                            : d === "30-60"
                              ? "30–60 min"
                              : "1 hour+"}
                      </label>
                    ))}
                  </div>
                  <p className="mt-4 text-xs text-text-ter">Country</p>
                  <input
                    className="mt-1 w-full rounded-lg border border-border-default px-2 py-1.5 text-sm"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Filter"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {load && load.length === 0 && !fetching ? (
          <div className="mt-20 flex flex-col items-center text-center">
            <Wind className="h-10 w-10 text-text-ter" strokeWidth={1.25} />
            <h2 className="mt-4 font-display text-xl text-text-pri">Nothing here yet</h2>
            <p className="mt-2 text-sm text-text-sec">Be the first to upload to this collection.</p>
            <Link href="/upload" className={`${buttonVariants({ variant: "primary" })} mt-6`}>
              Upload a video
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(load ?? []).map((v) => (
              <VideoCard
                key={v.id}
                video={v}
                userPlan={userPlan}
                gridLocked={v.serverLocked}
                onOpen={
                  v.serverLocked
                    ? undefined
                    : () => {
                        setActiveVideo(v);
                      }
                }
              />
            ))}
          </div>
        )}

        {hasMore && !fetching ? (
          <div className="mt-8 flex justify-center">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                const n = page + 1;
                setPage(n);
                void fetchPage(n, false);
              }}
            >
              Load more videos
            </Button>
          </div>
        ) : null}
      </div>
      <VideoModal
        open={!!activeVideo}
        video={activeVideo}
        onClose={() => setActiveVideo(null)}
        userPlan={userPlan}
      />
    </div>
  );
}
