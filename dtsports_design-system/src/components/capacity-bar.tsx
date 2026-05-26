import * as React from "react";
import { cn } from "../lib/utils";

/**
 * CapacityBar — the spots-filled visualization used everywhere games
 * appear (admin row, public card, game detail aside).
 *
 *   <CapacityBar filled={8} capacity={10} minToRun={6} />
 *
 * Colors:
 *   - foreground   when 100% full
 *   - warning      when filled < minToRun (sub-minimum, needs action)
 *   - brand-forest otherwise
 */
const HEIGHT_MAP = {
  sm: "h-1",
  default: "h-1.5",
  lg: "h-2",
} as const;

export interface CapacityBarProps extends React.HTMLAttributes<HTMLDivElement> {
  filled: number;
  capacity: number;
  /** Below this number, the bar tints warning */
  minToRun?: number;
  /** Show the "8/10" count text next to the bar */
  showCount?: boolean;
  /** Bar thickness */
  size?: keyof typeof HEIGHT_MAP;
  /** Override the accessible label (default: "8 of 10 spots filled") */
  label?: string;
}

export function CapacityBar({
  filled,
  capacity,
  minToRun,
  showCount = true,
  size = "default",
  label,
  className,
  ...props
}: CapacityBarProps) {
  const pct = capacity > 0 ? Math.round((filled / capacity) * 100) : 0;
  const isFull = filled >= capacity;
  const belowMin = minToRun !== undefined && filled < minToRun;

  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <div
        className={cn(
          "flex-1 rounded-full bg-bg-muted overflow-hidden",
          HEIGHT_MAP[size]
        )}
        role="progressbar"
        aria-valuenow={filled}
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-label={label ?? `${filled} of ${capacity} spots filled`}
      >
        <div
          className={cn(
            "h-full transition-all",
            isFull
              ? "bg-foreground"
              : belowMin
                ? "bg-warning"
                : "bg-brand-forest"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showCount && (
        <span className="tabular text-xs text-text-muted shrink-0">
          {filled}/{capacity}
        </span>
      )}
    </div>
  );
}
