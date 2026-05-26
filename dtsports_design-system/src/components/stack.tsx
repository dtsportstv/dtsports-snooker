import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Stack — flexbox with consistent gap. Use Stack when you'd otherwise
 * reach for `flex flex-col gap-3` (or `space-y-3`); it documents intent
 * and keeps gap tokens consistent across the app.
 *
 *   <Stack gap={2}>          // vertical, gap-2
 *   <Stack direction="row" gap={4} align="center" justify="between">
 */
const GAP_MAP = {
  0: "gap-0",
  0.5: "gap-0.5",
  1: "gap-1",
  1.5: "gap-1.5",
  2: "gap-2",
  2.5: "gap-2.5",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
} as const;

const ALIGN_MAP = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  baseline: "items-baseline",
  stretch: "items-stretch",
} as const;

const JUSTIFY_MAP = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
} as const;

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "column" | "row";
  gap?: keyof typeof GAP_MAP;
  align?: keyof typeof ALIGN_MAP;
  justify?: keyof typeof JUSTIFY_MAP;
  wrap?: boolean;
}

export const Stack = React.forwardRef<HTMLDivElement, StackProps>(
  (
    {
      className,
      direction = "column",
      gap = 3,
      align,
      justify,
      wrap,
      ...props
    },
    ref
  ) => (
    <div
      ref={ref}
      className={cn(
        "flex",
        direction === "column" ? "flex-col" : "flex-row",
        GAP_MAP[gap],
        align && ALIGN_MAP[align],
        justify && JUSTIFY_MAP[justify],
        wrap && "flex-wrap",
        className
      )}
      {...props}
    />
  )
);
Stack.displayName = "Stack";
