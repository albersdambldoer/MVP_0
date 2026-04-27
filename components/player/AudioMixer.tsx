"use client";

import { Volume2 } from "lucide-react";

export interface AudioMixerProps {
  value?: number;
  onChange?: (value: number) => void;
}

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
