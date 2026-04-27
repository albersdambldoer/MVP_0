import type { HTMLAttributes } from "react";

export type BadgeVariant =
  | "category"
  | "status-pending"
  | "status-approved"
  | "status-rejected"
  | "pro";

const styles: Record<BadgeVariant, string> = {
  category:
    "bg-accent-light text-accent-text text-xs font-medium uppercase tracking-wide",
  "status-pending": "bg-warning-light text-warning text-xs font-medium",
  "status-approved": "bg-accent-light text-accent-text text-xs font-medium",
  "status-rejected":
    "bg-danger-light text-danger text-xs font-medium border border-danger-border",
  pro: "bg-accent text-white text-xs font-medium",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className = "",
  variant = "category",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 ${styles[variant]} ${variant === "pro" ? "px-2.5 py-0.5" : ""} ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  );
}
