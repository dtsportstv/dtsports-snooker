import * as React from "react";
import { cn } from "../lib/utils";

/**
 * AppShell — flex layout for sidebar + main content.
 * The actual sidebar and content are children; AppShell just provides
 * the full-height flex frame.
 *
 *   <AppShell>
 *     <Sidebar>…</Sidebar>
 *     <AppMain>
 *       <TopBar>…</TopBar>
 *       <PageContent>…</PageContent>
 *     </AppMain>
 *   </AppShell>
 */
export const AppShell = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex min-h-screen w-full", className)}
    {...props}
  />
));
AppShell.displayName = "AppShell";

/**
 * AppMain — main content area, scrollable, takes remaining width.
 * Pair with TopBar (sticky) and your page content inside.
 */
export const AppMain = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex-1 min-w-0 flex flex-col", className)}
    {...props}
  />
));
AppMain.displayName = "AppMain";
