import * as React from "react";
import { cn } from "../lib/utils";

/**
 * MoneyBreakdown — implements design.md §3.15 Money UX.
 *
 * Always shown before any charge. Every line is named, signed, and
 * tabular-aligned. The receipt component should render the same lines
 * in the same order.
 *
 * Usage:
 *   <MoneyBreakdown
 *     lines={[
 *       { label: "Game fee",      cents: 1400 },
 *       { label: "Credit applied", cents: -600, muted: true },
 *       { label: "Sales tax",      cents: 70 },
 *     ]}
 *     totalLabel="Charged to card"
 *     totalCents={870}
 *   />
 */
export interface MoneyLine {
  label: string;
  cents: number;
  /** Render in muted text (for credit applied, taxes, etc.). */
  muted?: boolean;
  /** Optional hint shown under the label. */
  hint?: string;
}

export interface MoneyBreakdownProps {
  lines: MoneyLine[];
  totalLabel?: string;
  totalCents: number;
  /** Currency code; default USD. */
  currency?: string;
  className?: string;
}

function fmt(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function MoneyBreakdown({
  lines,
  totalLabel = "Total",
  totalCents,
  currency = "USD",
  className,
}: MoneyBreakdownProps) {
  return (
    <dl
      className={cn(
        "rounded border border-border bg-background",
        className
      )}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          className="flex items-start justify-between gap-4 px-4 py-2.5 border-b border-border last:border-b-0"
        >
          <dt
            className={cn(
              "text-sm",
              line.muted ? "text-text-muted" : "text-foreground"
            )}
          >
            {line.label}
            {line.hint && (
              <span className="block text-xs text-text-subtle mt-0.5">
                {line.hint}
              </span>
            )}
          </dt>
          <dd
            className={cn(
              "tabular text-sm",
              line.muted ? "text-text-muted" : "text-foreground"
            )}
          >
            {line.cents < 0 ? "−" : ""}
            {fmt(Math.abs(line.cents), currency)}
          </dd>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 px-4 py-3 bg-bg-subtle border-t border-border">
        <dt className="text-sm font-semibold">{totalLabel}</dt>
        <dd className="tabular text-md font-semibold">
          {fmt(totalCents, currency)}
        </dd>
      </div>
    </dl>
  );
}
