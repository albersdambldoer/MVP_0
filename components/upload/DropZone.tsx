"use client";

import { Upload } from "lucide-react";
import type { DragEvent } from "react";

export interface DropZoneProps {
  onFiles?: (files: FileList | null) => void;
}

export function DropZone({ onFiles }: DropZoneProps) {
  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    onFiles?.(e.dataTransfer.files);
  };

  return (
    <label
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-bg-subtle px-8 py-16 text-center transition-colors duration-200 hover:border-accent hover:bg-bg-overlay"
    >
      <input
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={(e) => onFiles?.(e.target.files)}
      />
      <Upload className="h-10 w-10 text-text-ter" strokeWidth={1.25} aria-hidden />
      <p className="mt-4 font-medium text-text-pri">Drop a video file</p>
      <p className="mt-1 text-sm text-text-sec">or click to browse (MP4, MOV)</p>
    </label>
  );
}
