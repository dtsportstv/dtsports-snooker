"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "../lib/utils";

/**
 * Popover — generic click-to-open floating panel.
 *
 * Use for:
 *  - Date pickers
 *  - Filter mini-menus
 *  - "Quick edit" inline form panels
 *  - Help text that's too long for a Tooltip
 *
 * Tooltip is hover-only and small; Popover is click + can hold any
 * content (form, list, mini-chart). DropdownMenu is for action menus —
 * if your popover content is "items you click," use DropdownMenu instead.
 */
export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;

export const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-72 rounded border border-border-strong bg-background p-3 text-sm text-foreground shadow-md outline-none",
        "data-[state=open]:animate-fade-in",
        className
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
));
PopoverContent.displayName = "PopoverContent";
