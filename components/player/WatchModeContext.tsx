"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { VideoWithRelations } from "@/types";

interface WatchModeValue {
  queue: VideoWithRelations[];
  open: boolean;
  index: number;
  current: VideoWithRelations | null;
  openAt: (video: VideoWithRelations) => void;
  close: () => void;
  next: () => void;
  prev: () => void;
}

const WatchModeContext = createContext<WatchModeValue | null>(null);

export function WatchModeProvider({
  children,
  queue,
}: {
  children: ReactNode;
  queue: VideoWithRelations[];
}) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const openAt = useCallback(
    (video: VideoWithRelations) => {
      const i = queue.findIndex((v) => v.id === video.id);
      setIndex(i >= 0 ? i : 0);
      setOpen(true);
    },
    [queue],
  );

  const close = useCallback(() => setOpen(false), []);

  const next = useCallback(() => {
    setIndex((i) => Math.min(i + 1, Math.max(queue.length - 1, 0)));
  }, [queue.length]);

  const prev = useCallback(() => {
    setIndex((i) => Math.max(i - 1, 0));
  }, []);

  const current = open ? (queue[index] ?? null) : null;

  const value = useMemo(
    () => ({
      queue,
      open,
      index,
      current,
      openAt,
      close,
      next,
      prev,
    }),
    [queue, open, index, current, openAt, close, next, prev],
  );

  return (
    <WatchModeContext.Provider value={value}>{children}</WatchModeContext.Provider>
  );
}

export function useWatchMode(): WatchModeValue {
  const ctx = useContext(WatchModeContext);
  if (!ctx) {
    throw new Error("useWatchMode must be used within WatchModeProvider");
  }
  return ctx;
}

export function useWatchModeOptional(): WatchModeValue | null {
  return useContext(WatchModeContext);
}
