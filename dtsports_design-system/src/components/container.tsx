import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Container — max-width page wrapper with consistent horizontal padding.
 * Sizes match the page layouts already used across the app:
 *   - sm:      max-w-3xl   (768px)  — narrow content pages (FAQ, settings)
 *   - default: max-w-5xl   (1024px) — design system docs
 *   - lg:      max-w-7xl   (1280px) — dashboards + game lists
 *   - full:    max-w-none           — edge-to-edge
 */
const SIZE_MAP = {
  sm: "max-w-3xl",
  default: "max-w-5xl",
  lg: "max-w-7xl",
  full: "max-w-none",
} as const;

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: keyof typeof SIZE_MAP;
  /** Drop the horizontal padding (rare — only when nested). */
  noPadding?: boolean;
}

export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size = "default", noPadding, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "mx-auto w-full",
        SIZE_MAP[size],
        !noPadding && "px-6 lg:px-8",
        className
      )}
      {...props}
    />
  )
);
Container.displayName = "Container";
