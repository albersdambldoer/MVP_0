"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CloudRain,
  Dog,
  Heart,
  Key,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  Repeat,
  Search,
  Shuffle,
  Share2,
  SlidersHorizontal,
  Snowflake,
  Sofa,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  Waves,
  X,
} from "lucide-react";
import {
  AmbientMixerPanel,
  ambientTrackSrc,
  type AmbientAudioMode,
} from "@/components/player/AudioMixer";
import type { Category, VideoWithRelations } from "@/types";
import { cn } from "@/lib/cn";
import { pushToast } from "@/lib/stores/toast-store";

export type HomeCategoryPill = Pick<
  Category,
  "id" | "name" | "slug" | "premium_only"
>;

const FALLBACK_SRC =
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

/** Free home: show this many collection rows before the key “more” row. */
const FREE_HOME_CATEGORY_LIMIT = 3;

const CHROME_IDLE_MS = 2800;

function categoryIconForSlug(slug: string): LucideIcon {
  const s = slug.toLowerCase();
  if (s.includes("interior") || s.includes("room") || s.includes("home"))
    return Sofa;
  if (s.includes("city") || s.includes("urban")) return Building2;
  if (
    s.includes("nature") ||
    s.includes("forest") ||
    s.includes("tree") ||
    s.includes("field")
  )
    return Trees;
  if (s.includes("rain") || s.includes("storm")) return CloudRain;
  if (s.includes("animal") || s.includes("pet") || s.includes("wild"))
    return Dog;
  if (s.includes("snow") || s.includes("winter")) return Snowflake;
  if (s.includes("night") || s.includes("dark")) return Moon;
  if (
    s.includes("water") ||
    s.includes("ocean") ||
    s.includes("sea") ||
    s.includes("wave") ||
    s.includes("river")
  )
    return Waves;
  return Sparkles;
}

export interface HomePlayerProps {
  initialVideo: VideoWithRelations;
  categories: HomeCategoryPill[];
  isPremium: boolean;
  isLoggedIn: boolean;
}

export function HomePlayer({
  initialVideo,
  categories,
  isPremium,
  isLoggedIn,
}: HomePlayerProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const ambientAudioRef = useRef<HTMLAudioElement>(null);

  const [currentVideo, setCurrentVideo] =
    useState<VideoWithRelations>(initialVideo);
  const [selectedSlug, setSelectedSlug] = useState<string>("all");

  const [isMuted, setIsMuted] = useState(true);
  const [loopEnabled, setLoopEnabled] = useState(true);

  const [mixerOpen, setMixerOpen] = useState(false);
  const [audioMode, setAudioMode] = useState<AmbientAudioMode>("original");
  const [videoVol, setVideoVol] = useState(0.85);
  const [musicVol, setMusicVol] = useState(0.5);
  const [ambientTrackIndex, setAmbientTrackIndex] = useState(0);
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);

  const [clock, setClock] = useState(() => new Date());
  const [fullscreen, setFullscreen] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);

  const [chromeVisible, setChromeVisible] = useState(true);
  const chromeIdleRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [freeLimitOverlay, setFreeLimitOverlay] = useState(false);
  const freeWatchSecsRef = useRef(0);
  const freeLimitedRef = useRef(false);
  const playbackTickerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [suggestion, setSuggestion] = useState<VideoWithRelations | null>(null);
  const [suggestionVisible, setSuggestionVisible] = useState(false);
  const suggestionDismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const suggestSecsRef = useRef(0);
  const suggestionArmedRef = useRef(true);

  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const bumpChrome = useCallback(() => {
    setChromeVisible(true);
    if (chromeIdleRef.current) clearTimeout(chromeIdleRef.current);
    chromeIdleRef.current = setTimeout(() => {
      setChromeVisible(false);
      setMixerOpen(false);
    }, CHROME_IDLE_MS);
  }, []);

  useEffect(() => {
    bumpChrome();
    return () => {
      if (chromeIdleRef.current) clearTimeout(chromeIdleRef.current);
    };
  }, [bumpChrome]);

  const cleanedCategories = useMemo(
    () => categories.filter((cat) => cat && cat.name && cat.name.trim() !== ""),
    [categories],
  );

  const { railCategories, extraBehindKey } = useMemo(() => {
    if (isPremium) {
      return { railCategories: cleanedCategories, extraBehindKey: 0 };
    }
    const free = cleanedCategories.filter((c) => !c.premium_only);
    const locked = cleanedCategories.filter((c) => c.premium_only);
    const shownFree = free.slice(0, FREE_HOME_CATEGORY_LIMIT);
    const unseenFree = Math.max(0, free.length - shownFree.length);
    const extraBehindKey = locked.length + unseenFree;
    return { railCategories: shownFree, extraBehindKey };
  }, [cleanedCategories, isPremium]);

  const videoSrc =
    currentVideo.hls_url ?? currentVideo.raw_url ?? FALLBACK_SRC;

  /** Record view once per loaded video id. */
  const viewRecordedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!currentVideo?.id || viewRecordedRef.current === currentVideo.id) return;
    viewRecordedRef.current = currentVideo.id;
    fetch(`/api/videos/${currentVideo.id}/view`, { method: "POST" }).catch(
      () => undefined,
    );
  }, [currentVideo.id]);

  useEffect(() => {
    async function fav() {
      if (!isLoggedIn) {
        setIsFavorite(false);
        return;
      }
      const res = await fetch(`/api/favorites/${currentVideo.id}`);
      const j = (await res.json().catch(() => ({}))) as {
        isFavorited?: boolean;
      };
      setIsFavorite(Boolean(j.isFavorited));
    }
    void fav();
  }, [currentVideo.id, isLoggedIn]);

  const dismissSuggestion = useCallback(() => {
    setSuggestionVisible(false);
    suggestSecsRef.current = 0;
    suggestionArmedRef.current = true;
    setSuggestion(null);
    if (suggestionDismissTimerRef.current) {
      clearTimeout(suggestionDismissTimerRef.current);
      suggestionDismissTimerRef.current = null;
    }
  }, []);

  const loadSuggestion = useCallback(async () => {
    const res = await fetch("/api/videos/random", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categorySlug: selectedSlug === "all" ? undefined : selectedSlug,
        currentVideoId: currentVideo.id,
      }),
    });
    if (!res.ok) return;
    const j = (await res.json()) as { video?: VideoWithRelations };
    if (!j.video || j.video.id === currentVideo.id) return;
    setSuggestion(j.video);
    setSuggestionVisible(true);
    if (suggestionDismissTimerRef.current)
      clearTimeout(suggestionDismissTimerRef.current);
    suggestionDismissTimerRef.current = setTimeout(() => {
      dismissSuggestion();
    }, 8000);
  }, [currentVideo.id, selectedSlug, dismissSuggestion]);

  useEffect(() => {
    freeWatchSecsRef.current = 0;
    freeLimitedRef.current = false;
    suggestSecsRef.current = 0;
    suggestionArmedRef.current = true;
    setFreeLimitOverlay(false);
    setSuggestionVisible(false);
    setSuggestion(null);
    if (suggestionDismissTimerRef.current) {
      clearTimeout(suggestionDismissTimerRef.current);
      suggestionDismissTimerRef.current = null;
    }
  }, [currentVideo.id]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const clearTicker = () => {
      if (playbackTickerRef.current) {
        clearInterval(playbackTickerRef.current);
        playbackTickerRef.current = null;
      }
    };

    const tick = () => {
      if (v.paused) return;
      suggestSecsRef.current += 1;
      if (suggestionArmedRef.current && suggestSecsRef.current >= 120) {
        suggestionArmedRef.current = false;
        void loadSuggestion();
      }
      if (!isPremium && !freeLimitedRef.current) {
        freeWatchSecsRef.current += 1;
        if (freeWatchSecsRef.current >= 180) {
          freeLimitedRef.current = true;
          v.pause();
          setFreeLimitOverlay(true);
        }
      }
    };

    const onPlaying = () => {
      clearTicker();
      playbackTickerRef.current = setInterval(tick, 1000);
    };
    const onPause = () => {
      clearTicker();
    };

    v.addEventListener("playing", onPlaying);
    v.addEventListener("pause", onPause);
    return () => {
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("pause", onPause);
      clearTicker();
    };
  }, [videoSrc, isPremium, loadSuggestion]);

  const fetchRandomVideo = useCallback(
    async (opts?: {
      slug?: string;
      excludeId?: string;
    }) => {
      const excludeId = opts?.excludeId ?? currentVideo.id;
      const slugPick = opts?.slug ?? selectedSlug;
      const categorySlug =
        !slugPick || slugPick === "all" ? undefined : slugPick;
      const res = await fetch("/api/videos/random", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug,
          currentVideoId: excludeId,
        }),
      });
      if (!res.ok) {
        pushToast("error", "Could not load another video.");
        return null;
      }
      const json = (await res.json()) as { video?: VideoWithRelations };
      let v = json.video ?? null;
      if (v && !v.hls_url && !v.raw_url) v = { ...v, raw_url: FALLBACK_SRC };
      return v;
    },
    [currentVideo.id, selectedSlug],
  );

  const handleNextVideo = useCallback(async () => {
    const nv = await fetchRandomVideo({
      excludeId: currentVideo.id,
    });
    if (nv) setCurrentVideo(nv);
    freeWatchSecsRef.current = 0;
    freeLimitedRef.current = false;
    setFreeLimitOverlay(false);
  }, [fetchRandomVideo, currentVideo.id]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.loop = loopEnabled;
    if (audioMode === "ambient") {
      v.volume = 0;
      v.muted = true;
    } else {
      v.muted = isMuted;
      v.volume = videoVol;
    }
  }, [loopEnabled, audioMode, isMuted, videoVol]);

  useEffect(() => {
    const a = ambientAudioRef.current;
    if (!a) return;
    a.loop = true;
    a.volume = musicVol;
    a.src = ambientTrackSrc(ambientTrackIndex);
    if (audioMode === "original" || !ambientPlaying) {
      a.pause();
      return;
    }
    void a.play().catch(() => undefined);
  }, [ambientTrackIndex, musicVol, audioMode, ambientPlaying]);

  const onVideoEnded = useCallback(() => {
    if (!loopEnabled) void handleNextVideo();
  }, [loopEnabled, handleNextVideo]);

  const toggleFavorite = useCallback(async () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    if (!isPremium) {
      pushToast("info", "Premium required to favorite videos.");
      return;
    }
    const meth = isFavorite ? "DELETE" : "POST";
    const res = await fetch(`/api/favorites/${currentVideo.id}`, {
      method: meth,
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      pushToast("error", j.error ?? "Could not update favorites.");
      return;
    }
    setIsFavorite(!isFavorite);
  }, [currentVideo.id, isFavorite, isLoggedIn, isPremium, router]);

  const shareClip = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) await navigator.share({ title: document.title, url });
      else {
        await navigator.clipboard.writeText(url);
        pushToast("success", "Link copied");
      }
    } catch {
      pushToast("info", "Could not share");
    }
  };

  const toggleFullscreen = useCallback(() => {
    const el = shellRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen().catch(() => undefined);
    } else {
      void document.exitFullscreen().catch(() => undefined);
    }
  }, []);

  const onTouchStart = (e: React.TouchEvent) => {
    bumpChrome();
    touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartXRef.current;
    const end = e.changedTouches[0]?.clientX;
    touchStartXRef.current = null;
    if (start == null || end == null) return;
    if (end - start < -60) void handleNextVideo();
  };

  const locLine = [currentVideo.city, currentVideo.country]
    .filter(Boolean)
    .join(", ");
  const locLineCaps = locLine.toUpperCase();
  const windowTitle = (currentVideo.title || "Ambient window").toUpperCase();
  const timeLine = `${clock
    .toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    })
    .toUpperCase()}, ${clock
    .toLocaleDateString(undefined, { month: "long", year: "numeric" })
    .toUpperCase()}`;

  const chromeWrap = cn(
    "transition-opacity duration-300 ease-out",
    chromeVisible ? "opacity-100" : "pointer-events-none opacity-0",
  );

  return (
    <div
      ref={shellRef}
      className="fixed inset-0 z-0 bg-[#0D0D0D]"
      onMouseMove={bumpChrome}
      onPointerDownCapture={bumpChrome}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: "manipulation" }}
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src={videoSrc}
        autoPlay
        muted={audioMode === "ambient" ? true : isMuted}
        playsInline
        loop={loopEnabled}
        onEnded={onVideoEnded}
      />

      <audio ref={ambientAudioRef} preload="none" />

      {/* Free limit */}
      {!isPremium && freeLimitOverlay ? (
        <div className="absolute inset-0 z-[25] flex items-center justify-center bg-black/50 p-6">
          <div className="flex max-w-sm flex-col items-center rounded-3xl bg-black/80 p-8 text-center backdrop-blur-sm">
            <Lock className="h-9 w-9 text-white" aria-hidden />
            <p className="mt-4 font-[family-name:var(--font-inter)] text-lg font-medium text-white">
              Free limit reached
            </p>
            <p className="mt-2 text-sm text-white/60">
              You&apos;ve watched 3 minutes on the free plan.
            </p>
            <button
              type="button"
              className="mt-6 rounded-xl bg-white px-6 py-3 font-medium text-[#2D6A4F]"
              onClick={() => router.push("/pricing")}
            >
              Get Premium →
            </button>
            <button
              type="button"
              className="mt-3 cursor-pointer text-sm text-white/40 underline"
              onClick={() => {
                setFreeLimitOverlay(false);
                freeWatchSecsRef.current = 0;
                void handleNextVideo();
              }}
            >
              Skip to next video
            </button>
          </div>
        </div>
      ) : null}

      {/* Top bar */}
      <header
        className={cn(
          "absolute left-0 right-0 top-0 z-40 px-5 pt-6 md:px-8 md:pt-8",
          chromeWrap,
        )}
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-4 md:gap-6">
          <div className="min-w-0 pr-2 text-left">
            <p className="font-display text-[11px] font-light uppercase leading-snug tracking-[0.12em] text-white/95 md:text-xs">
              {windowTitle}
            </p>
          </div>
          <Link
            href="/"
            className="font-display shrink-0 text-center text-2xl font-medium tracking-tight drop-shadow-md md:text-3xl lg:text-4xl"
          >
            <span className="text-white">Ambient</span>
            <span className="text-[#86efac]">Life</span>
          </Link>
          <div className="flex min-w-0 flex-col items-end gap-1 pl-2 text-right">
            {locLineCaps ? (
              <p className="max-w-[14rem] font-[family-name:var(--font-inter)] text-[10px] font-medium uppercase leading-snug tracking-[0.14em] text-white/90 md:text-[11px]">
                {locLineCaps}
              </p>
            ) : (
              <p className="font-[family-name:var(--font-inter)] text-[10px] font-medium uppercase tracking-[0.14em] text-white/50 md:text-[11px]">
                Somewhere calm
              </p>
            )}
            <p
              className="font-[family-name:var(--font-inter)] text-[10px] font-medium uppercase tracking-[0.14em] text-white/70 md:text-[11px]"
              suppressHydrationWarning
            >
              {timeLine}
            </p>
            {isLoggedIn ? (
              <Link
                href="/profile"
                className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white/50 transition-colors hover:text-white"
              >
                Account
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      {/* Category rail — flush right, vertically centered stack with capped scroll height */}
      <aside
        className={cn(
          "absolute inset-y-0 right-0 z-40 flex min-h-0 w-[5.25rem] flex-col justify-center overflow-hidden pt-14 pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] md:w-[5.5rem]",
          chromeWrap,
        )}
      >
        <nav
          className="flex w-full max-h-[min(900px,calc(100dvh-7rem))] min-h-0 shrink-0 flex-col gap-0.5 overflow-y-auto overflow-x-hidden rounded-bl-2xl rounded-tl-2xl border-l border-white/10 bg-black/40 px-2 py-3 shadow-[0_0_24px_rgba(0,0,0,0.25)] backdrop-blur-md scrollbar-none"
          aria-label="Collections"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedSlug("all");
              void (async () => {
                const nv = await fetchRandomVideo({
                  slug: "all",
                  excludeId: currentVideo.id,
                });
                if (nv) setCurrentVideo(nv);
              })();
            }}
            className={cn(
              "flex w-full shrink-0 flex-col items-center gap-1.5 rounded-l-lg py-2.5 text-center transition-colors",
              selectedSlug === "all"
                ? "bg-white/12 text-white"
                : "text-white/55 hover:bg-white/8 hover:text-white",
            )}
          >
            <Sparkles className="h-5 w-5" strokeWidth={1.25} />
            <span className="font-[family-name:var(--font-inter)] text-[8.5px] font-semibold uppercase leading-tight tracking-[0.06em]">
              All
            </span>
          </button>
          {railCategories.map((c) => {
            const active = selectedSlug === c.slug;
            const Icon = categoryIconForSlug(c.slug);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedSlug(c.slug);
                  void (async () => {
                    const nv = await fetchRandomVideo({
                      slug: c.slug,
                      excludeId: currentVideo.id,
                    });
                    if (nv) setCurrentVideo(nv);
                  })();
                }}
                className={cn(
                  "flex w-full shrink-0 flex-col items-center gap-1.5 rounded-l-lg py-2.5 text-center transition-colors",
                  active && "bg-white/12 text-white",
                  !active && "text-white/55 hover:bg-white/8 hover:text-white",
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={1.25} aria-hidden />
                <span className="max-w-full px-0.5 font-[family-name:var(--font-inter)] text-[8.5px] font-semibold uppercase leading-tight tracking-[0.05em]">
                  {c.name}
                </span>
              </button>
            );
          })}
          {!isPremium && extraBehindKey > 0 ? (
            <button
              type="button"
              className="flex w-full shrink-0 flex-col items-center gap-1 rounded-l-lg py-2.5 text-center text-white/45 transition-colors hover:bg-white/8 hover:text-white/80"
              onClick={() => router.push("/pricing")}
              aria-label={`Unlock ${extraBehindKey} more collections`}
            >
              <Key className="h-5 w-5" strokeWidth={1.25} aria-hidden />
              <span className="font-[family-name:var(--font-inter)] text-[8.5px] font-semibold uppercase leading-tight tracking-[0.06em]">
                +{extraBehindKey}
              </span>
            </button>
          ) : null}
        </nav>
      </aside>

      {/* Mixer panel */}
      <div
        className={cn(
          "absolute bottom-24 right-4 z-[45] md:bottom-28 md:right-6",
          chromeWrap,
        )}
      >
        <div
          className={cn(
            "transition-all duration-300",
            mixerOpen
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0",
          )}
        >
          <AmbientMixerPanel
            mode={audioMode}
            onModeChange={(m) => {
              setAudioMode(m);
              if (m === "original") {
                ambientAudioRef.current?.pause();
                setAmbientPlaying(false);
              } else {
                setAmbientPlaying(true);
              }
            }}
            videoVolume={videoVol}
            onVideoVolumeChange={setVideoVol}
            musicVolume={musicVol}
            onMusicVolumeChange={setMusicVol}
            selectedTrackIndex={ambientTrackIndex}
            onSelectTrack={(i) => {
              setAmbientTrackIndex(i);
              setAmbientPlaying(true);
              const a = ambientAudioRef.current;
              if (a) {
                a.src = ambientTrackSrc(i);
                if (audioMode !== "original") void a.play().catch(() => undefined);
              }
            }}
            onShuffle={() => {
              setAmbientTrackIndex(Math.floor(Math.random() * 8));
              setAmbientPlaying(true);
            }}
            ambientPlaying={ambientPlaying}
            onToggleAmbientPlay={() => {
              const a = ambientAudioRef.current;
              if (!a) return;
              if (a.paused) {
                void a.play().catch(() => undefined);
                setAmbientPlaying(true);
              } else {
                a.pause();
                setAmbientPlaying(false);
              }
            }}
          />
        </div>
      </div>

      {/* Suggestion */}
      {suggestion && (
        <div
          className={cn(
            "absolute bottom-36 left-5 z-30 max-w-[220px] md:left-8",
            chromeWrap,
          )}
        >
        <div
          className={cn(
            "transition-all duration-300 ease-out",
            suggestionVisible
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0",
          )}
          style={{ transitionDuration: suggestionVisible ? "500ms" : "300ms" }}
        >
          <button
            type="button"
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white/60 transition-colors hover:text-white"
            aria-label="Dismiss suggestion"
            onClick={dismissSuggestion}
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className={cn(
              "w-[200px] cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1A]/90 text-left backdrop-blur-md",
            )}
            onClick={() => {
              if (!suggestion) return;
              setCurrentVideo(suggestion);
              dismissSuggestion();
            }}
          >
            {suggestion.thumbnail_url ? (
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <Image
                  src={suggestion.thumbnail_url}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="200px"
                />
              </div>
            ) : (
              <div className="aspect-video w-full bg-black/80" aria-hidden />
            )}
            <div className="p-3">
              <p className="text-[10px] font-normal uppercase tracking-widest text-white/40">
                Up next
              </p>
              <p className="mt-1 line-clamp-2 text-sm font-light text-white">
                {suggestion.title}
              </p>
              <p className="mt-1 text-xs text-white/50">
                {[suggestion.city, suggestion.country].filter(Boolean).join(" · ") ||
                  "—"}
              </p>
            </div>
          </button>
        </div>
        </div>
      )}

      {/* Bottom bar — full width, centered content row above safe area */}
      <div
        className={cn(
          "absolute bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom,0px)]",
          chromeWrap,
        )}
      >
        <div className="w-full rounded-t-2xl border-t border-white/10 bg-black/50 shadow-[0_-4px_32px_rgba(0,0,0,0.4)] backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[90rem] flex-col items-center gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-6 md:py-3.5">
            <div className="flex w-full flex-wrap items-center justify-center gap-2 md:w-auto md:justify-start md:gap-3">
            {!isPremium ? (
              <Link
                href="/pricing"
                className="rounded-full bg-white px-4 py-2 font-[family-name:var(--font-inter)] text-xs font-semibold uppercase tracking-wide text-[#0f172a] transition-colors hover:bg-white/90"
              >
                Upgrade
              </Link>
            ) : null}
            <Link
              href="/upload"
              className="rounded-full bg-white px-4 py-2 font-[family-name:var(--font-inter)] text-xs font-semibold uppercase tracking-wide text-[#0f172a] transition-colors hover:bg-white/90"
            >
              Submit yours
            </Link>
            <button
              type="button"
              aria-label="Share"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
              onClick={() => void shareClip()}
            >
              <Share2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              aria-label={isFavorite ? "Remove bookmark" : "Bookmark"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
              onClick={() => void toggleFavorite()}
            >
              <Heart
                className={cn(
                  "h-[18px] w-[18px]",
                  isFavorite && "fill-white text-white",
                )}
                strokeWidth={1.5}
              />
            </button>
            </div>

            <div className="flex min-w-0 w-full flex-1 flex-wrap items-center justify-center gap-2 md:w-auto md:max-w-2xl lg:max-w-3xl">
            <button
              type="button"
              className="font-display max-w-full rounded-full border border-white/35 bg-transparent px-5 py-2.5 text-center text-sm font-normal leading-snug tracking-tight text-white transition-colors hover:border-white/55 hover:bg-white/5 sm:text-left md:px-8 md:text-base"
              onClick={() => void handleNextVideo()}
            >
              Open a window somewhere in the world
            </button>
            <Link
              href="/collections"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white/10"
              aria-label="Search collections"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </Link>
            </div>

            <div className="flex w-full flex-wrap items-center justify-center gap-2 md:w-auto md:justify-end md:gap-2.5">
            <button
              type="button"
              aria-label="Shuffle to another window"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
              onClick={() => void handleNextVideo()}
            >
              <Shuffle className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              aria-label={loopEnabled ? "Loop on" : "Loop off"}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10",
                !loopEnabled && "opacity-50",
              )}
              onClick={() => setLoopEnabled((l) => !l)}
            >
              <Repeat className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              aria-label={fullscreen ? "Exit full screen" : "Full screen"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
              onClick={() => void toggleFullscreen()}
            >
              {fullscreen ? (
                <Minimize2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
              ) : (
                <Maximize2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
              )}
            </button>
            <button
              type="button"
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
              onClick={() => setIsMuted((m) => !m)}
            >
              {isMuted ? (
                <VolumeX className="h-[18px] w-[18px]" strokeWidth={1.5} />
              ) : (
                <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
              )}
            </button>
            <button
              type="button"
              aria-label="Audio mixer"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10",
                mixerOpen && "bg-white/10",
              )}
              onClick={() => setMixerOpen((o) => !o)}
            >
              <SlidersHorizontal className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
