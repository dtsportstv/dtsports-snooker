"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "../lib/utils";

/**
 * Chip — small removable token. Use for active filter indicators,
 * applied tags, selected options in a multi-select summary.
 *
 *   <Chip onRemove={() => setVenue("all")}>Astoria Turf</Chip>
 *   <Chip variant="neutral">Soccer</Chip>
 *
 * Distinct from Badge: Chips are interactive (often have a close button)
 * and represent transient selections, while Badges are static labels.
 */
const chipVariants = cva(
  "inline-flex items-center gap-1 h-5 px-1.5 rounded-sm text-xs font-medium leading-none whitespace-nowrap",
  {
    variants: {
      variant: {
        accent: "bg-brand-forest/10 text-brand-forest",
        neutral: "bg-bg-muted text-foreground",
        outline: "border border-border-strong bg-transparent text-foreground",
      },
    },
    defaultVariants: { variant: "accent" },
  }
);

export interface ChipProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof chipVariants> {
  /** When provided, renders an × button. */
  onRemove?: () => void;
  /** Accessible label for the remove button (default: "Remove {children}") */
  removeLabel?: string;
}

export function Chip({
  className,
  variant,
  onRemove,
  removeLabel,
  children,
  ...props
}: ChipProps) {
  return (
    <span className={cn(chipVariants({ variant }), className)} {...props}>
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={
            removeLabel ??
            `Remove ${typeof children === "string" ? children : "filter"}`
          }
          className={cn(
            "rounded-sm p-0.5 transition-colors",
            "hover:bg-current/10",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50"
          )}
        >
          <X className="h-2.5 w-2.5" strokeWidth={2} />
        </button>
      )}
    </span>
  );
}
