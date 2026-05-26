import * as React from "react";
import { cn } from "../lib/utils";

/**
 * LivePill — per design.md §10 & §12
 * The ONE continuously animated element in the system.
 * Renders a lime pill with a pulsing dot and "LIVE" label.
 *
 * Accessibility:
 *  - aria-live="polite" so SR users hear "Live" without interrupting
 *  - The pulse animation honors prefers-reduced-motion via globals.css
 */
export function LivePill({
  className,
  label = "Live",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { label?: string }) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-brand-lime px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-brand-lime-foreground",
        className
      )}
      {...props}
    >
      <span
        className="block h-1.5 w-1.5 rounded-full bg-brand-lime-foreground animate-live-pulse"
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
