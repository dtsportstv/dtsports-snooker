import * as React from "react";
import { cn } from "../lib/utils";

/**
 * EmptyState — per design.md §10
 *  - Centered, single line text-sm muted
 *  - Optional small CTA
 *  - NO illustrations. A subtle Lucide icon at most.
 */
export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-6 py-10 text-center",
        className
      )}
      {...props}
    >
      {icon && (
        <div className="text-text-subtle mb-1" aria-hidden="true">
          {icon}
        </div>
      )}
      <div className="text-sm font-medium text-foreground">{title}</div>
      {description && (
        <div className="text-xs text-text-muted max-w-xs">{description}</div>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
