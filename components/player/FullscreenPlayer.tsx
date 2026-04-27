"use client";

import {
  Heart,
  ListMusic,
  Maximize2,
  Menu,
  Minimize2,
  Repeat,
  Share2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useWatchMode } from "@/components/player/WatchModeContext";

const DEMO_SRC =
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export function FullscreenPlayer() {
  const { open, current, close, next, prev } = useWatchMode();
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [chrome, setChrome] = useState(true);
  const [muted, setMuted] = useState(true);
  const [loop, setLoop] = useState(true);
  const [progress, setProgress] = useState(0);
  const [sidebar, setSidebar] = useState(false);
  const [audioPanel, setAudioPanel] = useState(false);
  const [audioTab, setAudioTab] = useState<"original" | "ambient" | "both">("original");
  const ambientRef = useRef<HTMLAudioElement | null>(null);

  const bumpChrome = useCallback(() => {
    setChrome(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setChrome(false), 3000);
  }, []);

  useEffect(() => {
    if (!open) return;
    bumpChrome();
    const el = videoRef.current;
    if (el) {
      el.muted = muted;
      void el.play().catch(() => {});
    }
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [open, current?.id, bumpChrome, muted]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const v = videoRef.current;
      if (e.key === "Escape") close();
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        setMuted((m) => !m);
      }
      if (e.key === "n" || e.key === "N") next();
      if (e.key === "l" || e.key === "L") setLoop((l) => !l);
      if (e.key === "f" || e.key === "F") {
        const el = videoRef.current;
        if (!document.fullscreenElement && el?.requestFullscreen) void el.requestFullscreen();
        else void document.exitFullscreen();
      }
      if (v && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        const d = e.key === "ArrowUp" ? 0.1 : -0.1;
        v.volume = Math.min(1, Math.max(0, v.volume + d));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, next]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.loop = loop;
    v.muted = muted;
  }, [loop, muted]);

  useEffect(() => {
    if (audioTab === "ambient" || audioTab === "both") {
      if (!ambientRef.current) {
        const a = new Audio("/ambient/calm.mp3");
        a.loop = true;
        ambientRef.current = a;
      }
      void ambientRef.current?.play().catch(() => {});
    } else {
      ambientRef.current?.pause();
    }
  }, [audioTab]);

  if (!open || !current) return null;

  const onTime = () => {
    const el = videoRef.current;
    if (!el?.duration) return;
    setProgress(el.currentTime / el.duration);
  };

  const seek = (ratio: number) => {
    const el = videoRef.current;
    if (!el?.duration) return;
    el.currentTime = ratio * el.duration;
    setProgress(ratio);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex bg-[#0D0D0D] text-white"
      role="presentation"
      onMouseMove={bumpChrome}
    >
      <video
        key={current.id}
        ref={videoRef}
        className="h-full w-full object-cover"
        src={DEMO_SRC}
        poster={current.thumbnail_url ?? undefined}
        playsInline
        onTimeUpdate={onTime}
        onClick={() => {
          const el = videoRef.current;
          if (!el) return;
          if (el.paused) void el.play();
          else el.pause();
        }}
      />

      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
          chrome ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="pointer-events-auto absolute left-4 top-4 flex items-center gap-2">
          <button
            type="button"
            className="rounded-xl border border-white/20 bg-white/10 p-2 text-white/80 hover:text-white"
            aria-label="Categories"
            onClick={() => setSidebar((s) => !s)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="rounded-xl border border-white/20 bg-white/10 p-2 text-white/80 hover:text-white"
            aria-label="Close"
            onClick={close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 text-center">
          <p className="font-display text-lg font-light text-white">{current.title}</p>
        </div>
        <div className="pointer-events-auto absolute right-4 top-4">
          <button
            type="button"
            className="rounded-xl border border-white/20 px-3 py-2 text-xs text-white/90 hover:bg-white/10"
            onClick={() => {
              void navigator.clipboard.writeText(
                `${window.location.origin}/watch?v=${current.id}`,
              );
            }}
          >
            Support Creator
          </button>
        </div>

        <div className="pointer-events-auto absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/85 to-transparent px-6 pb-6 pt-12">
          <div
            className="mb-4 h-0.5 w-full cursor-pointer rounded-full bg-white/20"
            role="slider"
            aria-valuenow={Math.round(progress * 100)}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              seek((e.clientX - r.left) / r.width);
            }}
          >
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="rounded-xl border border-white/20 p-2 text-white/80 hover:text-white"
                aria-label={muted ? "Unmute" : "Mute"}
                onClick={() => setMuted((m) => !m)}
              >
                {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                className="hidden w-24 accent-white sm:block"
                aria-label="Volume"
                onChange={(e) => {
                  const v = videoRef.current;
                  if (v) v.volume = Number(e.target.value);
                }}
              />
              <button
                type="button"
                className="rounded-xl border border-white/20 p-2 text-white/80 hover:text-white"
                aria-label="Previous"
                onClick={prev}
              >
                <span className="text-lg">«</span>
              </button>
              <button
                type="button"
                className={`rounded-xl border p-2 ${
                  loop ? "border-accent bg-accent/30 text-white" : "border-white/20 text-white/80"
                }`}
                aria-pressed={loop}
                aria-label="Toggle loop"
                onClick={() => setLoop((l) => !l)}
              >
                <Repeat className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="rounded-xl border border-white/20 p-2 text-white/80 hover:text-white"
                aria-label="Next"
                onClick={next}
              >
                <span className="text-lg">»</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-xl border border-white/20 p-2 text-white/80 hover:text-white"
                aria-label="Audio mixer"
                onClick={() => setAudioPanel((a) => !a)}
              >
                <ListMusic className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="rounded-xl border border-white/20 p-2 text-white/80 hover:text-white"
                aria-label="Favorite"
              >
                <Heart className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="rounded-xl border border-white/20 p-2 text-white/80 hover:text-white"
                aria-label="Share"
                onClick={() =>
                  void navigator.clipboard.writeText(window.location.href)
                }
              >
                <Share2 className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="rounded-xl border border-white/20 p-2 text-white/80 hover:text-white"
                aria-label="Fullscreen"
                onClick={() => {
                  const el = videoRef.current;
                  if (!document.fullscreenElement && el?.requestFullscreen)
                    void el.requestFullscreen();
                  else void document.exitFullscreen();
                }}
              >
                {document.fullscreenElement ? (
                  <Minimize2 className="h-5 w-5" />
                ) : (
                  <Maximize2 className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {sidebar ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[55] bg-black/40 lg:hidden"
            aria-label="Close categories"
            onClick={() => setSidebar(false)}
          />
          <aside className="fixed bottom-0 left-0 right-0 z-[60] max-h-[80vh] overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0D0D0D]/95 p-6 backdrop-blur lg:bottom-auto lg:left-0 lg:right-auto lg:top-0 lg:h-full lg:max-h-none lg:w-[260px] lg:rounded-none lg:border-r lg:border-t-0">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 lg:hidden" />
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-widest text-white/40">
                Categories
              </p>
              <button type="button" className="text-white/60 lg:hidden" onClick={() => setSidebar(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul>
              {["Rain", "Fireplace", "Walks", "Cooking", "Nature"].map((name) => (
                <li key={name}>
                  <a
                    href={`/watch?category=${name.toLowerCase().replace(/\s+/g, "-")}`}
                    className="block border-b border-white/5 py-3.5 text-sm text-white/60 hover:text-white"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </>
      ) : null}

      {audioPanel ? (
        <div className="fixed bottom-20 right-6 z-[65] w-[280px] rounded-2xl border border-white/10 bg-[#1A1A1A] p-6">
          <p className="text-xs uppercase tracking-widest text-white/40">Audio</p>
          <div className="mt-4 flex gap-2">
            {(["original", "ambient", "both"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setAudioTab(t)}
                className={`rounded-xl px-3 py-2 text-sm capitalize ${
                  audioTab === t ? "bg-white/10 text-white" : "text-white/60"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-white/40">
            Ambient bed uses <code className="text-white/60">/public/ambient/calm.mp3</code> when present.
          </p>
        </div>
      ) : null}
    </div>
  );
}
