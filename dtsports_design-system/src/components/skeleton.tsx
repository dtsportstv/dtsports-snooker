import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Skeleton — per design.md §12
 * Use over spinners. Pulse opacity 0.5 → 1, 1.5s. Respects prefers-reduced-motion.
 */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded bg-bg-muted", className)}
      aria-hidden="true"
      {...props}
    />
  );
}
