import * as React from "react";
import { cn } from "../lib/utils";

/**
 * TopBar — sticky 48px header bar. Renders the chrome (border, blur,
 * height); content layout is the consumer's responsibility:
 *
 *   <TopBar>
 *     <Breadcrumb>…</Breadcrumb>
 *     <div className="flex-1" />
 *     <ThemeToggle />
 *   </TopBar>
 */
export const TopBar = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, children, ...props }, ref) => (
  <header
    ref={ref}
    className={cn(
      "sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border",
      className
    )}
    {...props}
  >
    <div className="flex h-12 items-center gap-3 px-6">{children}</div>
  </header>
));
TopBar.displayName = "TopBar";
