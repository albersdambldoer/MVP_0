import { ThumbsDown, ThumbsUp } from "lucide-react";

export interface RatingCompactProps {
  positive: number;
  negative: number;
  className?: string;
}

export function RatingCompact({
  positive,
  negative,
  className = "",
}: RatingCompactProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-xs text-text-ter ${className}`.trim()}
    >
      <span className="inline-flex items-center gap-0.5">
        <ThumbsUp className="h-3 w-3 text-accent" strokeWidth={2} aria-hidden />
        {positive.toLocaleString("en-US")}
      </span>
      <span className="text-border-default">|</span>
      <span className="inline-flex items-center gap-0.5">
        <ThumbsDown className="h-3 w-3" strokeWidth={2} aria-hidden />
        {negative.toLocaleString("en-US")}
      </span>
    </span>
  );
}
