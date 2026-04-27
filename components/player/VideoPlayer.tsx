"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { VideoWithRelations } from "@/types";
import { AudioMixer } from "@/components/player/AudioMixer";
import { CategorySidebar } from "@/components/player/CategorySidebar";
import { Controls } from "@/components/player/Controls";
import { VideoInfo } from "@/components/player/VideoInfo";

const DEMO_SRC =
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export interface VideoPlayerProps {
  video: VideoWithRelations;
  /** Light “browse” chrome vs immersive dark chrome */
  variant?: "browse" | "immersive";
  showSidebar?: boolean;
  /** Title stack on the video (hide when the page provides its own hero copy) */
  showTopOverlay?: boolean;
  className?: string;
}

export function VideoPlayer({
  video,
  variant = "browse",
  showSidebar = false,
  showTopOverlay = true,
  className = "",
}: VideoPlayerProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.85);

  const syncProgress = useCallback(() => {
    const el = ref.current;
    if (!el || !el.duration) return;
    setProgress(el.currentTime / el.duration);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const k = `ambient.viewed.${video.id}`;
    try {
      if (window.sessionStorage.getItem(k)) return;
      window.sessionStorage.setItem(k, "1");
    } catch {
      return;
    }
    void fetch(`/api/videos/${video.id}/view`, { method: "POST" });
  }, [video.id]);

  const togglePlay = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  }, []);

  const onSeek = useCallback((ratio: number) => {
    const el = ref.current;
    if (!el || !el.duration) return;
    el.currentTime = ratio * el.duration;
    setProgress(ratio);
  }, []);

  const enterFs = useCallback(() => {
    const el = ref.current;
    if (!el?.requestFullscreen) return;
    void el.requestFullscreen();
  }, []);

  const isBrowse = variant === "browse";
  const showChrome = isBrowse ? hover || !playing : true;

  return (
    <div
      className={`flex h-full min-h-0 w-full overflow-hidden ${isBrowse ? "rounded-3xl border border-border-default bg-black" : "min-h-0 flex-1 rounded-none border-0"} ${className}`.trim()}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative min-h-0 flex-1 bg-[#0D0D0D]">
        <video
          ref={ref}
          className="h-full w-full object-cover"
          poster={video.thumbnail_url ?? undefined}
          playsInline
          onTimeUpdate={syncProgress}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={togglePlay}
        >
          <source src={DEMO_SRC} type="video/mp4" />
        </video>
        {showTopOverlay ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent p-8">
            <VideoInfo video={video} className="pointer-events-none max-w-xl" />
          </div>
        ) : null}
        <Controls
          playing={playing}
          onTogglePlay={togglePlay}
          onToggleFullscreen={enterFs}
          progress={progress}
          onSeek={onSeek}
          visible={showChrome}
        />
        <div className="pointer-events-none absolute bottom-20 right-6 hidden md:block">
          <div className="pointer-events-auto">
            <AudioMixer value={volume} onChange={setVolume} />
          </div>
        </div>
      </div>
      {showSidebar ? <CategorySidebar /> : null}
    </div>
  );
}
