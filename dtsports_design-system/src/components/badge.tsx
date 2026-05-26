import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/**
 * Badge — per design.md §10
 * Small uppercase pills used as status markers. Always paired with text
 * (and optionally an icon) so they are NOT color-only signals.
 *
 * Sizes:
 *  - xs (default): 20px tall, 6px horizontal padding
 *  - sm:           24px tall, 8px horizontal padding
 *
 * Shape:
 *  - rounded-sm (default): square-ish for inline cell badges
 *  - rounded-full:         pill, reserved for game status (see StatusPill)
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1 font-medium uppercase tracking-[0.04em] whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-bg-muted text-foreground",
        outline: "border border-border-strong bg-transparent text-foreground",
        forest: "bg-brand-forest text-brand-forest-foreground",
        lime: "bg-brand-lime text-brand-lime-foreground",
        success: "bg-success text-white",
        warning: "bg-warning text-black",
        danger: "bg-danger text-white",
        info: "bg-info text-white",
        "muted-outline":
          "border border-border-strong bg-transparent text-text-muted",
      },
      size: {
        xs: "h-5 px-1.5 text-[10px] leading-none",
        sm: "h-6 px-2 text-xs leading-none",
      },
      shape: {
        square: "rounded-sm",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "xs",
      shape: "square",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({
  className,
  variant,
  size,
  shape,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant, size, shape }), className)}
      {...props}
    />
  );
}

export { badgeVariants };
