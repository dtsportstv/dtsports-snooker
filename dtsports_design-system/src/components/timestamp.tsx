"use client";

import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Timestamp — implements design.md §3.16 Time UX.
 *
 * - Future events: absolute in venue local time
 *   ("Sat May 22, 6:00 pm"); tooltip reveals user-tz if different.
 * - Past events within 7 days: relative ("3 min ago"); absolute beyond.
 * - Within 24h of a future event with `relative` enabled: ticker
 *   ("Starts in 3h 12m").
 *
 * Accessibility:
 *  - Renders <time dateTime={iso}> for assistive tech.
 *  - Tooltip via native `title` attr — readable by screen readers.
 */
export interface TimestampProps {
  /** ISO-8601 date string (UTC preferred). */
  iso: string;
  /** Venue timezone (IANA, e.g. "America/New_York"). Falls back to user tz. */
  venueTz?: string;
  /** Show relative ticker when within 24h before / 7d after. */
  relative?: boolean;
  className?: string;
}

function formatInTz(date: Date, tz: string | undefined) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function diffMinutes(a: Date, b: Date) {
  return Math.round((a.getTime() - b.getTime()) / 60_000);
}

function relativeLabel(target: Date, now: Date): string | null {
  const minsToTarget = diffMinutes(target, now);
  const absMins = Math.abs(minsToTarget);

  // Future, within 24h
  if (minsToTarget > 0 && minsToTarget <= 24 * 60) {
    const h = Math.floor(minsToTarget / 60);
    const m = minsToTarget % 60;
    return `Starts in ${h > 0 ? `${h}h ` : ""}${m}m`;
  }

  // Past, within 7 days
  if (minsToTarget < 0 && absMins <= 7 * 24 * 60) {
    if (absMins < 1) return "just now";
    if (absMins < 60) return `${absMins} min ago`;
    const h = Math.floor(absMins / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
  }
  return null;
}

export function Timestamp({
  iso,
  venueTz,
  relative = false,
  className,
}: TimestampProps) {
  const target = React.useMemo(() => new Date(iso), [iso]);

  // Tick once per minute so relative labels stay fresh
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    if (!relative) return;
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, [relative]);

  const userTz =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : undefined;
  const showUserTz = !!venueTz && !!userTz && venueTz !== userTz;

  const venueLabel = formatInTz(target, venueTz);
  const rel = relative ? relativeLabel(target, now) : null;
  const userLabel = showUserTz ? formatInTz(target, userTz) : null;

  const title = userLabel
    ? `Venue: ${venueLabel}\nYour time: ${userLabel}`
    : venueLabel;

  return (
    <time
      dateTime={iso}
      title={title}
      className={cn("tabular text-sm text-foreground", className)}
    >
      {rel ?? venueLabel}
    </time>
  );
}
