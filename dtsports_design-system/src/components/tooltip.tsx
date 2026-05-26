"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../lib/utils";

/**
 * Tooltip — keyboard-accessible hover hints.
 *
 *   <Tooltip>
 *     <TooltipTrigger asChild><Button size="icon">…</Button></TooltipTrigger>
 *     <TooltipContent>Cancel game</TooltipContent>
 *   </Tooltip>
 *
 * NOTE: A `<TooltipProvider>` must wrap the app root for tooltips to
 * function — the design system's `<ThemeProvider>` already includes it,
 * so consumers get this for free.
 *
 * Use for:
 *  - Icon-only button labels (preferred over native `title=` which is
 *    mouse-only and not keyboard accessible)
 *  - "Did you know" tips beside an input label
 *  - Truncated text expansions
 *
 * Don't use for critical info or anything a user needs to interact with —
 * tooltips hide on blur and aren't reachable on touch devices.
 */
export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 overflow-hidden rounded-sm bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md max-w-xs",
        "data-[state=delayed-open]:animate-fade-in",
        className
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = "TooltipContent";
