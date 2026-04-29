"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Heart,
  Lock,
  MapPin,
  MoreVertical,
  Repeat,
  Share2,
  Flag,
  SlidersHorizontal,
  Volume2,
  VolumeX,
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

  const [controlsVisible, setControlsVisible] = useState(true);
  const hideControlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [mixerOpen, setMixerOpen] = useState(false);
  const [audioMode, setAudioMode] = useState<AmbientAudioMode>("original");
  const [videoVol, setVideoVol] = useState(0.85);
  const [musicVol, setMusicVol] = useState(0.5);
  const [ambientTrackIndex, setAmbientTrackIndex] = useState(0);
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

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

  const bumpControlsVisibility = useCallback(() => {
    setControlsVisible(true);
    if (hideControlsTimerRef.current) clearTimeout(hideControlsTimerRef.current);
    hideControlsTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3000);
  }, []);

  useEffect(() => {
    bumpControlsVisibility();
    const handler = () => bumpControlsVisibility();
    window.addEventListener("mousemove", handler);
    window.addEventListener("touchmove", handler, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handler);
      window.removeEventListener("touchmove", handler);
      if (hideControlsTimerRef.current) clearTimeout(hideControlsTimerRef.current);
    };
  }, [bumpControlsVisibility]);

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
    setMoreOpen(false);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
    bumpControlsVisibility();
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartXRef.current;
    const end = e.changedTouches[0]?.clientX;
    touchStartXRef.current = null;
    if (start == null || end == null) return;
    if (end - start < -60) void handleNextVideo();
  };

  const categorySlugUpper = (
    currentVideo.category?.slug ?? "ambient"
  ).toUpperCase();
  const locLine = [currentVideo.city, currentVideo.country]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className="fixed inset-0 z-0 bg-[#0D0D0D]"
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

      {/* Controls overlay */}
      <div
        className={cn(
          "absolute inset-0 z-10 transition-opacity duration-500",
          controlsVisible
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
        aria-hidden={!controlsVisible}
      >
        <div className="pointer-events-auto absolute right-6 top-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            aria-label={isMuted ? "Unmute" : "Mute"}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition-opacity duration-200 hover:opacity-100"
            onClick={() => setIsMuted((m) => !m)}
          >
            {isMuted ? (
              <VolumeX className="h-[18px] w-[18px] text-white opacity-80" />
            ) : (
              <Volume2 className="h-[18px] w-[18px] text-white opacity-80" />
            )}
          </button>
          <button
            type="button"
            aria-label="Loop toggle"
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition-opacity duration-200 hover:opacity-100",
              loopEnabled ? "opacity-100" : "opacity-70",
            )}
            onClick={() => setLoopEnabled((l) => !l)}
          >
            <Repeat className="h-[18px] w-[18px] text-white opacity-80" />
          </button>
          <button
            type="button"
            aria-label="Audio mixer"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition-opacity duration-200 hover:opacity-100"
            onClick={() => setMixerOpen((o) => !o)}
          >
            <SlidersHorizontal className="h-[18px] w-[18px] text-white opacity-80" />
          </button>
          {isLoggedIn ? (
            <button
              type="button"
              aria-label="Favorite"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition-opacity duration-200 hover:opacity-100"
              onClick={() => void toggleFavorite()}
            >
              <Heart
                className={cn(
                  "h-[18px] text-white opacity-80",
                  isFavorite && "fill-white",
                )}
              />
            </button>
          ) : null}
          {isLoggedIn ? (
            <div className="relative">
              <button
                type="button"
                aria-label="More actions"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition-opacity duration-200 hover:opacity-100"
                onClick={() => setMoreOpen((m) => !m)}
              >
                <MoreVertical className="h-[18px] w-[18px] text-white opacity-80" />
              </button>
              {moreOpen ? (
                <div className="absolute right-0 top-12 min-w-[10rem] rounded-xl border border-white/15 bg-black/80 py-2 text-sm text-white shadow-lg backdrop-blur-md">
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2 text-left hover:bg-white/10"
                    onClick={() => void shareClip()}
                  >
                    <Share2 className="h-4 w-4" aria-hidden /> Share video
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2 text-left hover:bg-white/10"
                    onClick={() => {
                      pushToast(
                        "info",
                        "Use the feedback bubble to report this video.",
                      );
                      setMoreOpen(false);
                    }}
                  >
                    <Flag className="h-4 w-4" aria-hidden /> Report video
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Next */}
      <div className="pointer-events-auto absolute right-6 top-1/2 z-20 flex -translate-y-1/2 items-center">
        <button
          type="button"
          className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/30 backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-black/50 hover:border-white/35 active:scale-95"
          aria-label="Next video"
          onClick={() => void handleNextVideo()}
        >
          <ChevronRight size={24} className="text-white" />
        </button>
      </div>

      {/* Mixer panel */}
      <div
        className={cn(
          "pointer-events-auto absolute bottom-24 right-6 z-30 transition-all duration-300",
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

      {/* Suggestion */}
      {suggestion && (
        <div
          className={cn(
            "pointer-events-auto absolute right-20 top-1/2 z-30 max-w-[220px] -translate-y-1/2 transition-transform duration-300 ease-out",
            suggestionVisible
              ? "translate-x-0"
              : "translate-x-[220px]",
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
      )}

      {/* Bottom */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 to-transparent pb-6 pt-16">
        <div className="pointer-events-auto px-6">
          <div className="mb-6 flex flex-col gap-1">
            <div className="mb-4 max-w-[60%]">
              <span className="inline-flex rounded-full bg-white/20 px-3 py-1 font-medium uppercase tracking-widest text-white backdrop-blur text-xs font-[500]">
                {categorySlugUpper}
              </span>
              <h2 className="font-display mt-2 max-w-xl text-2xl font-light tracking-tight text-white drop-shadow-lg line-clamp-2">
                {currentVideo.title}
              </h2>
              {locLine ? (
                <p className="mt-1 flex flex-wrap items-center gap-1 text-sm uppercase tracking-[0.1em] text-white/70">
                  <MapPin className="h-3 w-3 shrink-0 opacity-90" aria-hidden />
                  {locLine}
                </p>
              ) : null}
              <p className="mt-2 text-xs text-white/50">
                by{" "}
                <span suppressHydrationWarning>
                  {currentVideo.creator?.display_name || "Ambient creator"}
                </span>
              </p>
            </div>

            <div className="-mx-1 flex gap-3 overflow-x-auto pb-1 scrollbar-none">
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
                className={
                  selectedSlug === "all"
                    ? "cursor-pointer whitespace-nowrap rounded-full border border-white bg-white px-4 py-2 text-sm font-medium text-[#0D0D0D] transition-all duration-200"
                    : "cursor-pointer whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/65 backdrop-blur-sm transition-all duration-200 hover:border-white/25 hover:bg-white/20 hover:text-white"
                }
              >
                All
              </button>
              {categories
                .filter((cat) => cat && cat.name && cat.name.trim() !== "")
                .map((c) => {
                  const active = selectedSlug === c.slug;
                  const locked = c.premium_only && !isPremium;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        if (locked) {
                          router.push("/pricing");
                          return;
                        }
                        setSelectedSlug(c.slug);
                        void (async () => {
                          const nv = await fetchRandomVideo({
                            slug: c.slug,
                            excludeId: currentVideo.id,
                          });
                          if (nv) setCurrentVideo(nv);
                        })();
                      }}
                      className={
                        locked
                          ? "flex cursor-not-allowed items-center gap-1.5 whitespace-nowrap rounded-full border border-dashed border-white/15 bg-white/5 px-4 py-2 text-sm text-white/35"
                          : active
                            ? "cursor-pointer whitespace-nowrap rounded-full border border-white bg-white px-4 py-2 text-sm font-medium text-[#0D0D0D] transition-all duration-200"
                            : "cursor-pointer whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/65 backdrop-blur-sm transition-all duration-200 hover:border-white/25 hover:bg-white/20 hover:text-white"
                      }
                    >
                      {locked ? (
                        <Lock size={11} className="shrink-0 text-white/35" aria-hidden />
                      ) : null}
                      {c.name}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
