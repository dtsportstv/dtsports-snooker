"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../lib/utils";

/**
 * Sidebar primitives — composable nav sidebar.
 *
 *   <Sidebar>
 *     <SidebarHeader><BrandMark /></SidebarHeader>
 *     <SidebarBody>
 *       <SidebarSection label="Today">
 *         <SidebarItem asChild active>
 *           <Link href="/admin">
 *             <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
 *             <span className="flex-1 truncate">Today</span>
 *           </Link>
 *         </SidebarItem>
 *       </SidebarSection>
 *     </SidebarBody>
 *     <SidebarFooter>v0.1</SidebarFooter>
 *   </Sidebar>
 *
 * For non-Next contexts, pass `href` prop directly; SidebarItem renders
 * an <a> by default.
 */
export const Sidebar = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <aside
    ref={ref}
    aria-label="Sidebar navigation"
    className={cn(
      "hidden lg:flex flex-col w-56 shrink-0 border-r border-border bg-bg-subtle/40 sticky top-0 h-screen",
      className
    )}
    {...props}
  />
));
Sidebar.displayName = "Sidebar";

export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-5 py-4 border-b border-border", className)}
    {...props}
  />
));
SidebarHeader.displayName = "SidebarHeader";

export const SidebarBody = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <nav
    ref={ref}
    className={cn(
      "flex-1 overflow-y-auto scrollbar-thin py-3 px-2",
      className
    )}
    {...props}
  />
));
SidebarBody.displayName = "SidebarBody";

export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-3 py-3 border-t border-border", className)}
    {...props}
  />
));
SidebarFooter.displayName = "SidebarFooter";

export interface SidebarSectionProps
  extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
}

export const SidebarSection = React.forwardRef<
  HTMLDivElement,
  SidebarSectionProps
>(({ className, label, children, ...props }, ref) => (
  <div ref={ref} className={cn("mt-4 first:mt-0", className)} {...props}>
    {label && (
      <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-text-subtle">
        {label}
      </div>
    )}
    <ul className="space-y-0.5">
      {React.Children.map(children, (child) =>
        child == null || child === false ? null : <li>{child}</li>
      )}
    </ul>
  </div>
));
SidebarSection.displayName = "SidebarSection";

export interface SidebarItemProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
  /** Lucide icon (or any node). Rendered before the label. */
  icon?: React.ReactNode;
  /** Right-aligned badge (e.g., warning count). */
  badge?: React.ReactNode;
  /** Use Radix Slot to render a custom element (e.g., Next.js Link). */
  asChild?: boolean;
}

export const SidebarItem = React.forwardRef<
  HTMLAnchorElement,
  SidebarItemProps
>(
  (
    {
      asChild,
      active,
      icon,
      badge,
      className,
      children,
      href,
      ...rest
    },
    ref
  ) => {
    const baseClasses = cn(
      "group flex items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-sm transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50",
      active
        ? "bg-bg-subtle text-foreground font-medium border-l-2 border-l-brand-forest -ml-px pl-[10px]"
        : "text-text-muted hover:bg-bg-muted hover:text-foreground",
      className
    );

    if (asChild) {
      const SlotComp = Slot as React.ElementType;
      return (
        <SlotComp
          ref={ref}
          className={baseClasses}
          aria-current={active ? "page" : undefined}
          {...rest}
        >
          {children}
        </SlotComp>
      );
    }

    return (
      <a
        ref={ref}
        href={href}
        className={baseClasses}
        aria-current={active ? "page" : undefined}
        {...rest}
      >
        {icon && (
          <span
            className={cn(
              "shrink-0 flex items-center",
              active ? "text-brand-forest" : "text-text-muted"
            )}
          >
            {icon}
          </span>
        )}
        <span className="flex-1 truncate">{children}</span>
        {badge && <span className="shrink-0">{badge}</span>}
      </a>
    );
  }
);
SidebarItem.displayName = "SidebarItem";
