"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "../lib/utils";

/**
 * Tabs — underline-style horizontal tabs.
 *
 *   <Tabs defaultValue="today">
 *     <TabsList>
 *       <TabsTrigger value="today">Today</TabsTrigger>
 *       <TabsTrigger value="week">This week</TabsTrigger>
 *     </TabsList>
 *     <TabsContent value="today">…</TabsContent>
 *     <TabsContent value="week">…</TabsContent>
 *   </Tabs>
 *
 * Use for: admin time-window filters, booking status filters, settings
 * groupings. Keyboard nav (←/→/Home/End) handled by Radix.
 */
export const Tabs = TabsPrimitive.Root;

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "inline-flex h-9 items-center gap-1 border-b border-border w-full",
      className
    )}
    {...props}
  />
));
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-sm font-medium text-text-muted transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50 focus-visible:rounded-sm",
      "hover:text-foreground",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      "data-[state=active]:text-foreground",
      "data-[state=active]:after:absolute data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:-bottom-px data-[state=active]:after:h-0.5 data-[state=active]:after:bg-brand-forest",
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50 focus-visible:rounded",
      className
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
