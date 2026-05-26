import * as React from "react";
import { cn } from "../../lib/utils";

/**
 * Example renders a labeled preview + code block side-by-side (or stacked
 * on narrow screens). Used throughout the design system docs.
 */
export function Example({
  label,
  children,
  className,
}: {
  label?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <div className="text-xs font-medium uppercase tracking-[0.04em] text-text-muted">
          {label}
        </div>
      )}
      <div className="rounded border border-border bg-background p-5">
        {children}
      </div>
    </div>
  );
}

/** Two-column grid: preview on the left, code on the right. */
export function PreviewCode({
  preview,
  code,
}: {
  preview: React.ReactNode;
  code: React.ReactNode;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="rounded border border-border bg-background p-5 flex items-center justify-center min-h-[120px]">
        {preview}
      </div>
      <div>{code}</div>
    </div>
  );
}
