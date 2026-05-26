import * as React from "react";
import { cn } from "../lib/utils";
import { Badge } from "./badge";
import { LivePill } from "./live-pill";

/**
 * StatusPill — per design.md §3 (game-status colors)
 *
 * One source of truth for game status visualization across tables, cards,
 * detail pages. Always includes an icon/dot signal plus text so it isn't
 * color-only.
 *
 * status: draft | scheduled | filling | sold_out | live | completed | cancelled
 */
export type GameStatus =
  | "draft"
  | "scheduled"
  | "filling"
  | "sold_out"
  | "live"
  | "completed"
  | "cancelled";

const labels: Record<GameStatus, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  filling: "Filling",
  sold_out: "Sold out",
  live: "Live",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function StatusPill({
  status,
  className,
}: {
  status: GameStatus;
  className?: string;
}) {
  if (status === "live") return <LivePill className={className} />;

  if (status === "draft" || status === "completed") {
    return (
      <Badge
        variant="muted-outline"
        shape="pill"
        className={cn("gap-1.5", className)}
      >
        <span
          className="h-1.5 w-1.5 rounded-full bg-text-subtle"
          aria-hidden="true"
        />
        {labels[status]}
      </Badge>
    );
  }

  if (status === "scheduled") {
    return (
      <Badge variant="forest" shape="pill" className={className}>
        {labels[status]}
      </Badge>
    );
  }

  if (status === "filling") {
    return (
      <Badge variant="info" shape="pill" className={className}>
        {labels[status]}
      </Badge>
    );
  }

  if (status === "sold_out") {
    return (
      <Badge
        shape="pill"
        className={cn(
          "bg-foreground text-background",
          className
        )}
      >
        {labels[status]}
      </Badge>
    );
  }

  if (status === "cancelled") {
    return (
      <Badge
        shape="pill"
        className={cn(
          "border border-danger bg-transparent text-danger",
          className
        )}
      >
        {labels[status]}
      </Badge>
    );
  }

  return null;
}
