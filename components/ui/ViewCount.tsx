import { Eye } from "lucide-react";
import { formatViewCount } from "@/lib/format-views";

export interface ViewCountProps {
  count: number;
  className?: string;
  showIcon?: boolean;
}

export function ViewCount({
  count,
  className = "",
  showIcon = true,
}: ViewCountProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs text-text-ter ${className}`.trim()}
    >
      {showIcon ? <Eye className="h-3 w-3" aria-hidden /> : null}
      {formatViewCount(count)}
    </span>
  );
}
