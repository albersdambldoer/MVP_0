"use client";

import { Lock, Search, SlidersHorizontal, Wind, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Plan, VideoWithRelations } from "@/types";
import { buttonVariants, Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { VideoCard } from "@/components/ui/VideoCard";
import { CATALOG, getFreeSidebarSlugs } from "@/lib/data/collections-catalog";
import { WatchVideoPrompt } from "./WatchVideoPrompt";

type ApiVideo = VideoWithRelations & { serverLocked: boolean };

type SortUiValue = "latest" | "most-viewed" | "a-z";

function toApiSort(v: SortUiValue): string {
  if (v === "most-viewed") return "views";
  if (v === "a-z") return "a-z";
  return "latest";
}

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
  const [sort, setSort] = useState<SortUiValue>("latest");
  const [filterOpen, setFilterOpen] = useState(false);
  const [duration, setDuration] = useState<"any" | "under30" | "30-60" | "hour+">("any");
  const [country, setCountry] = useState("");
  const [page, setPage] = useState(1);
  const [load, setLoad] = useState<ApiVideo[] | null>(null);
  const [total, setTotal] = useState(0);
  const [fetching, setFetching] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoWithRelations | null>(null);

  const sidebarItems = useMemo(
    () => (isPremium ? CATALOG : getFreeSidebarSlugs()),
    [isPremium],
  );
  const activeCollection = CATALOG.find((c) => c.slug === slug);

  const fetchPage = useCallback(
    async (p: number, replace = false) => {
      setFetching(true);
      const params = new URLSearchParams();
      params.set("sort", toApiSort(sort));
      params.set("page", String(p));
      params.set("limit", "12");
      if (duration !== "any") params.set("duration", duration);
      if (country.trim()) params.set("country", country.trim());
      if (query.trim()) params.set("q", query.trim());
      const res = await fetch(`/api/collections/${slug}/videos?${params.toString()}`);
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

  const SidebarList = ({
    orientation,
  }: {
    orientation: "vertical" | "horizontal";
  }) => (
    <>
      {sidebarItems.map((c) => {
        const inNav = CATALOG.find((x) => x.slug === c.slug) ?? c;
        const isActive = slug === c.slug;
        if (orientation === "horizontal") {
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => onSelectSlug(c.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors duration-200 ${
                isActive
                  ? "bg-[#2D6A4F] font-medium text-white"
                  : "border border-[#E8E8E4] bg-[#F4F4F1] text-[#6B6B63]"
              }`}
            >
              <span className="line-clamp-1">{inNav.name}</span>
              {isPremium && inNav.premium_only ? (
                <span className="ml-1.5 shrink-0 text-[10px] text-white/90">PRO</span>
              ) : null}
            </button>
          );
        }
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
          {orientation === "horizontal" ? (
            <Link
              href="/pricing"
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#E8E8E4] bg-[#F4F4F1] px-4 py-2 text-sm text-[#6B6B63]"
            >
              <span aria-hidden>🔒</span> Premium
            </Link>
          ) : (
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
          )}
        </>
      ) : null}
    </>
  );

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full max-w-full flex-col lg:flex-row">
      {/* Mobile: horizontal scrollable pills */}
      <div className="scrollbar-none sticky top-16 z-[5] shrink-0 border-b border-border-default bg-bg-surface lg:hidden">
        <div className="flex gap-2 overflow-x-auto px-4 py-4">
          <SidebarList orientation="horizontal" />
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden h-[calc(100vh-4rem)] w-64 flex-shrink-0 flex-col overflow-hidden border-border-default bg-bg-surface lg:sticky lg:top-16 lg:flex lg:border-r">
        <div className="px-6 pb-4 pt-8">
          <h1 className="font-display text-xl font-normal text-text-pri">Collections</h1>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SidebarList orientation="vertical" />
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

      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg-base p-5 md:p-8">
        <div className="sticky top-0 z-10 -mx-2 mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border-default bg-bg-base/90 px-2 py-4 backdrop-blur">
          <div className="min-w-0">
            <span className="font-display text-2xl font-light text-text-pri">{collectionName}</span>
            <span className="ml-3 text-sm text-text-ter">{total} videos</span>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-ter" />
              <input
                type="search"
                className="w-full min-w-0 max-w-[12rem] rounded-xl border border-border-default bg-bg-subtle py-2 pl-8 pr-8 text-sm text-text-pri sm:max-w-[16rem]"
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
            <Select
              options={[
                { value: "latest", label: "Latest" },
                { value: "most-viewed", label: "Most viewed" },
                { value: "a-z", label: "A–Z" },
              ]}
              value={sort}
              onChange={(v) => setSort(v as SortUiValue)}
            />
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
                    {(["any", "under30", "30-60", "hour+"] as const).map((d) => (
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
            <p className="mt-2 text-sm text-text-sec">
              Be the first to upload to this collection.
            </p>
            <Link href="/upload" className={`${buttonVariants({ variant: "primary" })} mt-6`}>
              Upload a video
            </Link>
          </div>
        ) : (
          <div className="grid max-md:[&_h3.line-clamp-2]:line-clamp-none grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {(load ?? []).map((v) => (
              <div key={v.id} className="min-w-0">
                <VideoCard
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
              </div>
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
      <WatchVideoPrompt
        open={!!activeVideo}
        video={activeVideo}
        onClose={() => setActiveVideo(null)}
        userPlan={userPlan}
      />
    </div>
  );
}
