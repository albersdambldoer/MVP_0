"use client";

import { Maximize2, Pause, Play } from "lucide-react";

export interface ControlsProps {
  playing: boolean;
  onTogglePlay: () => void;
  onToggleFullscreen?: () => void;
  progress: number;
  onSeek?: (ratio: number) => void;
  visible: boolean;
}

const iconBtn =
  "inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 p-2.5 text-white opacity-80 transition-opacity duration-200 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]";

export function Controls({
  playing,
  onTogglePlay,
  onToggleFullscreen,
  progress,
  onSeek,
  visible,
}: ControlsProps) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-6 pb-6 pt-24 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="pointer-events-auto mb-4 h-0.5 w-full cursor-pointer rounded-full bg-white/20"
        role="slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / rect.width;
          onSeek?.(Math.min(1, Math.max(0, ratio)));
        }}
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          className={`${iconBtn} pointer-events-auto`}
          onClick={onTogglePlay}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? (
            <Pause className="h-5 w-5" aria-hidden />
          ) : (
            <Play className="h-5 w-5" aria-hidden />
          )}
        </button>
        {onToggleFullscreen ? (
          <button
            type="button"
            className={`${iconBtn} pointer-events-auto`}
            onClick={onToggleFullscreen}
            aria-label="Enter fullscreen"
          >
            <Maximize2 className="h-5 w-5" aria-hidden />
          </button>
        ) : null}
      </div>
    </div>
  );
}
