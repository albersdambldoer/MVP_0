import type { HTMLAttributes } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {}

export function Card({ className = "", children, ...props }: CardProps) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-border-default bg-bg-surface transition-all duration-300 hover:border-border-strong ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
