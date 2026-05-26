import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../lib/utils";

/**
 * Spinner — tiny inline loader for buttons + per-row "working" state.
 * Prefer Skeleton for full-region loading (per design.md §3.14).
 *
 * Honors prefers-reduced-motion via globals.css.
 */
const SIZE_MAP = {
  sm: "h-3 w-3",
  default: "h-4 w-4",
  lg: "h-5 w-5",
} as const;

export interface SpinnerProps {
  size?: keyof typeof SIZE_MAP;
  className?: string;
  /** Accessible label (default "Loading") */
  label?: string;
}

export function Spinner({
  size = "default",
  className,
  label = "Loading",
}: SpinnerProps) {
  return (
    <Loader2
      role="status"
      aria-label={label}
      className={cn("animate-spin", SIZE_MAP[size], className)}
      strokeWidth={2}
    />
  );
}
