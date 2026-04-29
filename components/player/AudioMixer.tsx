"use client";

import {
  Music,
  Pause,
  Play,
  Shuffle,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/cn";

export interface AudioMixerProps {
  value?: number;
  onChange?: (value: number) => void;
}

/** Original minimal slider (used by fullscreen /watch VideoPlayer). */
export function AudioMixer({ value = 0.8, onChange }: AudioMixerProps) {
  return (
    <div className="flex items-center gap-3 text-white/80">
      <Volume2 className="h-5 w-5 shrink-0 opacity-80" aria-hidden />
      <label className="sr-only" htmlFor="ambient-volume">
        Volume
      </label>
      <input
        id="ambient-volume"
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange?.(Number(e.target.value))}
        className="h-1 w-28 cursor-pointer accent-white"
      />
    </div>
  );
}

export type AmbientAudioMode = "original" | "ambient" | "both";

export const AMBIENT_TRACK_NAMES = [
  "Calm Morning",
  "Forest Rain",
  "Ocean Waves",
  "Deep Focus",
  "Evening Wind",
  "Mountain Stream",
  "Soft Piano",
  "Night Crickets",
] as const;

/** Public folder uses a single optional bed for MVP; all rows map to `/ambient/calm.mp3` if present. */
export function ambientTrackSrc(trackIndex: number): string {
  return trackIndex === 0 ? "/ambient/calm.mp3" : "/ambient/calm.mp3";
}

export interface AmbientMixerPanelProps {
  mode: AmbientAudioMode;
  onModeChange: (m: AmbientAudioMode) => void;
  videoVolume: number;
  onVideoVolumeChange: (n: number) => void;
  musicVolume: number;
  onMusicVolumeChange: (n: number) => void;
  selectedTrackIndex: number;
  onSelectTrack: (index: number) => void;
  onShuffle: () => void;
  ambientPlaying: boolean;
  onToggleAmbientPlay: () => void;
}

/** Full home player audio panel (slide-up from bottom-right region). */
export function AmbientMixerPanel({
  mode,
  onModeChange,
  videoVolume,
  onVideoVolumeChange,
  musicVolume,
  onMusicVolumeChange,
  selectedTrackIndex,
  onSelectTrack,
  onShuffle,
  ambientPlaying,
  onToggleAmbientPlay,
}: AmbientMixerPanelProps) {
  const showVideoSlider = mode === "original" || mode === "both";
  const showMusicSection = mode === "ambient" || mode === "both";

  return (
    <div
      className="w-[280px] rounded-2xl border border-white/10 bg-[#1A1A1A]/95 p-5 backdrop-blur-md"
      role="dialog"
      aria-label="Audio mixer"
    >
      <p className="mb-4 text-xs uppercase tracking-widest text-white/40">
        Audio
      </p>

      <div className="mb-5 flex gap-2">
        {(["original", "ambient", "both"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onModeChange(m)}
            className={cn(
              "cursor-pointer rounded-xl px-3 py-1.5 text-sm transition-colors",
              mode === m
                ? "bg-white/15 text-white"
                : "bg-white/5 text-white/50 hover:bg-white/10",
            )}
          >
            {m === "original"
              ? "Original"
              : m === "ambient"
                ? "Ambient"
                : "Both"}
          </button>
        ))}
      </div>

      {showVideoSlider ? (
        <div className="mb-4">
          <p className="text-xs text-white/40">Video</p>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={videoVolume}
            onChange={(e) => onVideoVolumeChange(Number(e.target.value))}
            className="mt-2 h-1 w-full cursor-pointer rounded-full accent-[#2D6A4F]"
            aria-label="Video volume"
          />
        </div>
      ) : null}

      {showMusicSection ? (
        <div>
          <p className="text-xs text-white/40">Music</p>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={musicVolume}
            onChange={(e) => onMusicVolumeChange(Number(e.target.value))}
            className="mt-2 h-1 w-full cursor-pointer rounded-full accent-[#2D6A4F]"
            aria-label="Ambient music volume"
          />
          <div className="scrollbar-none mt-3 max-h-40 overflow-y-auto pr-1">
            {AMBIENT_TRACK_NAMES.map((name, i) => {
              const active = i === selectedTrackIndex;
              return (
                <div
                  key={name}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/5",
                    active ? "text-white" : "text-white/50",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTrack(i)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <span className="relative flex w-2 shrink-0 justify-center">
                      {active ? (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#2D6A4F]" />
                      ) : null}
                    </span>
                    <span className="truncate text-sm">{name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      if (!active) onSelectTrack(i);
                      onToggleAmbientPlay();
                    }}
                    className="shrink-0 cursor-pointer p-1 opacity-80 hover:opacity-100"
                    aria-label={
                      active && ambientPlaying ? "Pause ambient music" : "Play ambient music"
                    }
                  >
                    {active && ambientPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onShuffle}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs text-white/40 transition-colors hover:bg-white/5 hover:text-white/60"
          >
            <Music className="h-4 w-4 shrink-0" aria-hidden />
            Shuffle
          </button>
        </div>
      ) : null}
    </div>
  );
}
