import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Table primitives — per design.md §10
 *
 * Centerpiece component for the data-heavy UI.
 *  - Row height: 36px compact (default) / 40px comfortable
 *  - Header: text-xs uppercase tracking-wide muted on bg-subtle
 *  - Cell padding: 8px / 12px
 *  - Border: 1px bottom on rows, NO vertical borders
 *  - Numeric columns: add `tabular text-right` to cells
 *  - Sticky header: wrap <Table> in a scrollable parent and set <TableHeader sticky>
 *
 * Accessibility:
 *  - Always provide a <caption> via <TableCaption> for screen readers (it can be visually hidden)
 *  - Use scope="col" / scope="row" on <TableHead> / row headers
 *  - For sortable columns, pass aria-sort on <TableHead>
 */

export const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <div className="w-full overflow-auto scrollbar-thin">
    <table
      ref={ref}
      className={cn("w-full caption-bottom text-sm border-collapse", className)}
      {...props}
    />
  </div>
));
Table.displayName = "Table";

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement> & { sticky?: boolean }
>(({ className, sticky, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      "bg-bg-subtle border-b border-border",
      sticky && "sticky top-0 z-10",
      className
    )}
    {...props}
  />
));
TableHeader.displayName = "TableHeader";

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("", className)} {...props} />
));
TableBody.displayName = "TableBody";

export const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("bg-bg-subtle font-medium border-t border-border", className)}
    {...props}
  />
));
TableFooter.displayName = "TableFooter";

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement> & {
    interactive?: boolean;
    selected?: boolean;
  }
>(({ className, interactive, selected, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "border-b border-border transition-colors duration-150 ease-out",
      interactive && "cursor-pointer hover:bg-bg-subtle",
      selected &&
        "bg-brand-lime/[0.06] border-l-2 border-l-brand-forest",
      className
    )}
    {...props}
  />
));
TableRow.displayName = "TableRow";

export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    scope="col"
    className={cn(
      "h-9 px-3 text-left align-middle text-xs font-medium uppercase tracking-[0.04em] text-text-muted",
      className
    )}
    {...props}
  />
));
TableHead.displayName = "TableHead";

export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn("h-9 px-3 py-2 align-middle text-sm", className)}
    {...props}
  />
));
TableCell.displayName = "TableCell";

export const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-2 text-xs text-text-muted text-left", className)}
    {...props}
  />
));
TableCaption.displayName = "TableCaption";
