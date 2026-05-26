import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Input — per design.md §10
 * Height 32px, padding 0 10px, 1px border-strong, 2px radius.
 * Focus: 2px brand-forest @ 50% ring (no border color change).
 * Error: pass `aria-invalid` true → border + ring switch to danger.
 */
export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-8 w-full rounded-sm border border-border-strong bg-background px-2.5 text-sm text-foreground transition-colors duration-150 ease-out",
        "placeholder:text-text-subtle",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50",
        "disabled:cursor-not-allowed disabled:bg-bg-muted disabled:opacity-60",
        "aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:ring-danger/40",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";
