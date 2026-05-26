"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check, Minus } from "lucide-react";
import { cn } from "../lib/utils";

/**
 * Checkbox — square 16px control with brand-forest fill when checked.
 *
 * Supports `indeterminate` via Radix (pass `checked="indeterminate"`).
 * Always pair with a Label (`htmlFor` matching the checkbox `id`) — the
 * FormField component does this automatically.
 */
export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-4 w-4 shrink-0 rounded-sm border border-border-strong bg-background transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "data-[state=checked]:bg-brand-forest data-[state=checked]:border-brand-forest data-[state=checked]:text-brand-forest-foreground",
      "data-[state=indeterminate]:bg-brand-forest data-[state=indeterminate]:border-brand-forest data-[state=indeterminate]:text-brand-forest-foreground",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
      <Check
        className="h-3 w-3 data-[state=indeterminate]:hidden"
        strokeWidth={3}
      />
      <Minus
        className="hidden h-3 w-3 data-[state=indeterminate]:block"
        strokeWidth={3}
      />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = "Checkbox";
