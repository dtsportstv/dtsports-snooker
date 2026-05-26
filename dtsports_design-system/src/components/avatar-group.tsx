import * as React from "react";
import { cn } from "../lib/utils";

/**
 * AvatarGroup — stacked overlapping avatars. Shows up to `max` avatars
 * followed by a "+N" pill for the overflow.
 *
 *   <AvatarGroup max={4}>
 *     <Avatar name="Alex Chen" />
 *     <Avatar name="Jordan Lee" />
 *     <Avatar name="Sam Patel" />
 *     <Avatar name="Maria Garcia" />
 *     <Avatar name="Danny Tran" />
 *   </AvatarGroup>
 *
 * Use for: roster previews, "8 people booked" inline indicators.
 */
const SIZE_CLASSES = {
  sm: "h-6 w-6 text-[10px]",
  default: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
} as const;

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max avatars shown before collapsing to "+N". */
  max?: number;
  /** Size of the overflow pill — should match the avatars inside. */
  size?: keyof typeof SIZE_CLASSES;
  /** Accessible label for screen readers (e.g. "8 players booked"). */
  label?: string;
}

export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  (
    { className, max = 4, size = "default", label, children, ...props },
    ref
  ) => {
    const all = React.Children.toArray(children).filter(Boolean);
    const visible = all.slice(0, max);
    const overflow = all.length - visible.length;

    return (
      <div
        ref={ref}
        role={label ? "img" : undefined}
        aria-label={label}
        className={cn("inline-flex -space-x-1.5", className)}
        {...props}
      >
        {visible.map((child, i) => (
          <span
            key={i}
            className="ring-2 ring-background rounded-full inline-flex"
          >
            {child}
          </span>
        ))}
        {overflow > 0 && (
          <span
            aria-hidden={label ? "true" : undefined}
            className={cn(
              "ring-2 ring-background rounded-full bg-bg-muted text-text-muted font-medium tabular grid place-items-center",
              SIZE_CLASSES[size]
            )}
          >
            +{overflow}
          </span>
        )}
      </div>
    );
  }
);
AvatarGroup.displayName = "AvatarGroup";
