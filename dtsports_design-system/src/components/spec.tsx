import * as React from "react";
import { cn } from "../lib/utils";

/**
 * SpecList + Spec — semantic key-value display (`<dl>` / `<dt>` / `<dd>`).
 * Use for game detail "About this game" panels, settings summaries,
 * receipts.
 *
 *   <SpecList columns={2}>
 *     <Spec label="Format">5v5</Spec>
 *     <Spec label="Capacity">10 players</Spec>
 *     <Spec label="Start"><Timestamp iso={…} /></Spec>
 *   </SpecList>
 */
const COLUMNS_MAP = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
} as const;

const GAP_MAP = {
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
} as const;

export interface SpecListProps extends React.HTMLAttributes<HTMLDListElement> {
  columns?: keyof typeof COLUMNS_MAP;
  gap?: keyof typeof GAP_MAP;
}

export const SpecList = React.forwardRef<HTMLDListElement, SpecListProps>(
  ({ className, columns = 2, gap = 4, ...props }, ref) => (
    <dl
      ref={ref}
      className={cn(
        "grid",
        COLUMNS_MAP[columns],
        GAP_MAP[gap],
        className
      )}
      {...props}
    />
  )
);
SpecList.displayName = "SpecList";

export interface SpecProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode;
}

export const Spec = React.forwardRef<HTMLDivElement, SpecProps>(
  ({ className, label, children, ...props }, ref) => (
    <div ref={ref} className={cn("", className)} {...props}>
      <dt className="text-[10px] font-medium uppercase tracking-[0.04em] text-text-muted">
        {label}
      </dt>
      <dd className="text-sm mt-0.5 text-foreground">{children}</dd>
    </div>
  )
);
Spec.displayName = "Spec";
