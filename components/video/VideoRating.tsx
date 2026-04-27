"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

export interface VideoRatingProps {
  videoId: string;
  initialUp: number;
  initialDown: number;
  initialUserRating: 1 | -1 | null;
}

export function VideoRating({
  videoId,
  initialUp,
  initialDown,
  initialUserRating,
}: VideoRatingProps) {
  const [up, setUp] = useState(initialUp);
  const [down, setDown] = useState(initialDown);
  const [userRating, setUserRating] = useState<1 | -1 | null>(initialUserRating);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/videos/${videoId}/rating`, { method: "GET" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          positive_count: number;
          negative_count: number;
          user_rating: 1 | -1 | null;
        };
        if (cancelled) return;
        setUp(data.positive_count);
        setDown(data.negative_count);
        if (data.user_rating === 1 || data.user_rating === -1) {
          setUserRating(data.user_rating);
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [videoId]);

  async function submit(next: 1 | -1) {
    if (pending) return;
    setPending(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: next }),
      });
      if (!res.ok) throw new Error("rate failed");
      const data = (await res.json()) as { positive_count: number; negative_count: number };
      setUp(data.positive_count);
      setDown(data.negative_count);
      setUserRating(next);
    } catch {
      /* quiet */
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <p className="text-sm font-medium text-text-pri">Was this video relaxing?</p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="secondary"
          size="md"
          disabled={pending}
          onClick={() => void submit(1)}
          className={`!justify-center gap-2 border border-accent/40 ${
            userRating === 1
              ? "bg-accent text-white hover:bg-accent"
              : "text-accent"
          }`}
        >
          <span aria-hidden>👍</span>
          Yes, loved it
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="md"
          disabled={pending}
          onClick={() => void submit(-1)}
          className={`!justify-center gap-2 border border-border-default ${
            userRating === -1 ? "bg-bg-overlay text-text-pri" : "text-text-sec"
          }`}
        >
          <span aria-hidden>👎</span>
          Not for me
        </Button>
        <p className="text-xs text-text-ter sm:col-span-2">
          {up.toLocaleString("en-US")} found this relaxing &middot; {down.toLocaleString("en-US")}{" "}
          did not
        </p>
      </div>
    </div>
  );
}
