"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "../lib/utils";

/**
 * Pagination — page navigation for tables and lists.
 *
 *   <Pagination
 *     currentPage={page}
 *     totalPages={totalPages}
 *     onPageChange={setPage}
 *   />
 *
 * Renders previous / page numbers (with ellipses for large counts) / next.
 * Use only when total > 1; for <= 10 pages no ellipses are inserted.
 *
 * For URL-driven pagination (per design.md §3.9), pass an onPageChange
 * that calls router.replace(?page=N).
 */
export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Number of pages to show on each side of the current page. */
  siblingCount?: number;
  /** Disable interaction (e.g., while fetching). */
  disabled?: boolean;
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      currentPage,
      totalPages,
      onPageChange,
      siblingCount = 1,
      disabled,
      className,
      ...rest
    },
    ref
  ) => {
    if (totalPages <= 1) return null;

    const pages = buildPageList(currentPage, totalPages, siblingCount);

    const go = (p: number) => {
      if (disabled) return;
      const clamped = Math.max(1, Math.min(totalPages, p));
      if (clamped !== currentPage) onPageChange(clamped);
    };

    return (
      <nav
        ref={ref}
        aria-label="Pagination"
        className={cn("flex items-center gap-1", className)}
        {...rest}
      >
        <PageButton
          aria-label="Previous page"
          onClick={() => go(currentPage - 1)}
          disabled={disabled || currentPage <= 1}
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        </PageButton>

        {pages.map((p, i) =>
          p === "…" ? (
            <span
              key={`ellipsis-${i}`}
              role="presentation"
              aria-hidden="true"
              className="h-7 w-7 grid place-items-center text-text-subtle"
            >
              <MoreHorizontal className="h-3 w-3" strokeWidth={1.75} />
            </span>
          ) : (
            <PageButton
              key={p}
              aria-label={`Page ${p}`}
              aria-current={p === currentPage ? "page" : undefined}
              active={p === currentPage}
              onClick={() => go(p)}
              disabled={disabled}
            >
              {p}
            </PageButton>
          )
        )}

        <PageButton
          aria-label="Next page"
          onClick={() => go(currentPage + 1)}
          disabled={disabled || currentPage >= totalPages}
        >
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </PageButton>
      </nav>
    );
  }
);
Pagination.displayName = "Pagination";

function PageButton({
  active,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "min-w-7 h-7 px-2 rounded-sm text-xs font-medium tabular transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50",
        active
          ? "bg-brand-forest text-brand-forest-foreground"
          : "text-text-muted hover:bg-bg-subtle hover:text-foreground",
        "disabled:opacity-40 disabled:pointer-events-none",
        className
      )}
      {...props}
    />
  );
}

function buildPageList(
  current: number,
  total: number,
  siblings: number
): Array<number | "…"> {
  // Always include first + last; show ellipsis when there's a gap.
  const range = (a: number, b: number): number[] => {
    const out: number[] = [];
    for (let i = a; i <= b; i++) out.push(i);
    return out;
  };

  const totalShown = siblings * 2 + 5; // first + last + current + 2 ellipses
  if (total <= totalShown) return range(1, total);

  const leftBound = Math.max(2, current - siblings);
  const rightBound = Math.min(total - 1, current + siblings);
  const showLeftDots = leftBound > 2;
  const showRightDots = rightBound < total - 1;

  const list: Array<number | "…"> = [1];
  if (showLeftDots) list.push("…");
  for (const p of range(leftBound, rightBound)) list.push(p);
  if (showRightDots) list.push("…");
  list.push(total);
  return list;
}
