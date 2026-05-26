import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Textarea — multi-line text input. Same focus/error pattern as Input.
 * Use for: house rules markdown, broadcast composer, policy notes.
 */
export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[80px] w-full rounded-sm border border-border-strong bg-background px-2.5 py-2 text-sm text-foreground transition-colors duration-150 ease-out",
        "placeholder:text-text-subtle",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50",
        "disabled:cursor-not-allowed disabled:bg-bg-muted disabled:opacity-60",
        "aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:ring-danger/40",
        "resize-y",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
