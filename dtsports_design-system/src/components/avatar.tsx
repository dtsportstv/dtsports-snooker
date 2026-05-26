import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Avatar — per design.md §10
 * Sizes: sm 24 / default 32 / lg 64
 * Fallback: brand-forest bg, white initials (first letter of first + last)
 */
export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  src?: string;
  size?: "sm" | "default" | "lg";
  /** Optional status dot: lime = checked-in, gray = booked */
  status?: "checked-in" | "booked";
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase() || "?";
}

const sizeMap = {
  sm: { box: "h-6 w-6", text: "text-[10px]", dot: "h-1.5 w-1.5" },
  default: { box: "h-8 w-8", text: "text-xs", dot: "h-2 w-2" },
  lg: { box: "h-16 w-16", text: "text-lg", dot: "h-3 w-3" },
};

export function Avatar({
  name,
  src,
  size = "default",
  status,
  className,
  ...props
}: AvatarProps) {
  const s = sizeMap[size];
  return (
    <div
      role="img"
      aria-label={name}
      className={cn("relative inline-flex shrink-0", className)}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className={cn("rounded-full object-cover", s.box)}
        />
      ) : (
        <div
          className={cn(
            "flex items-center justify-center rounded-full bg-brand-forest text-brand-forest-foreground font-semibold tabular",
            s.box,
            s.text
          )}
        >
          {initials(name)}
        </div>
      )}
      {status && (
        <span
          aria-label={status === "checked-in" ? "Checked in" : "Booked"}
          className={cn(
            "absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-background",
            s.dot,
            status === "checked-in" ? "bg-brand-lime" : "bg-text-subtle"
          )}
        />
      )}
    </div>
  );
}
