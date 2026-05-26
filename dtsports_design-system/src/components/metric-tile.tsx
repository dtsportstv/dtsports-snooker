import * as React from "react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "../lib/utils";

/**
 * MetricTile — per design.md §10
 *
 * Three lines exactly: label / value / delta.
 *  - label: text-xs uppercase muted
 *  - value: text-2xl semibold tabular
 *  - delta: text-xs forest (up) / danger (down) / muted (flat)
 *
 * Use 3–4 across in dashboard rows.
 */
export interface MetricTileProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: React.ReactNode;
  /** Numeric delta vs prior period. Sign and direction are derived. */
  delta?: number;
  /** Human-readable suffix appended to the delta, e.g. "vs last week" */
  deltaLabel?: string;
  /** Override the delta direction (e.g. when "up" is bad like refunds) */
  invertDelta?: boolean;
}

export function MetricTile({
  label,
  value,
  delta,
  deltaLabel = "vs last week",
  invertDelta = false,
  className,
  ...props
}: MetricTileProps) {
  const direction: "up" | "down" | "flat" =
    delta === undefined || delta === 0 ? "flat" : delta > 0 ? "up" : "down";

  const positive =
    direction === "up" ? !invertDelta : direction === "down" ? invertDelta : null;

  return (
    <div
      className={cn(
        "rounded border border-border bg-background p-4",
        className
      )}
      {...props}
    >
      <div className="text-xs font-medium uppercase tracking-[0.04em] text-text-muted">
        {label}
      </div>
      <div className="tabular mt-1 text-2xl font-semibold tracking-[-0.01em] text-foreground">
        {value}
      </div>
      {delta !== undefined && (
        <div
          className={cn(
            "mt-1 inline-flex items-center gap-1 text-xs",
            positive === null
              ? "text-text-muted"
              : positive
                ? "text-brand-forest"
                : "text-danger"
          )}
        >
          {direction === "up" ? (
            <ArrowUp className="h-3 w-3" strokeWidth={2} />
          ) : direction === "down" ? (
            <ArrowDown className="h-3 w-3" strokeWidth={2} />
          ) : (
            <Minus className="h-3 w-3" strokeWidth={2} />
          )}
          <span className="tabular">{Math.abs(delta)}%</span>
          <span className="text-text-muted">{deltaLabel}</span>
        </div>
      )}
    </div>
  );
}
