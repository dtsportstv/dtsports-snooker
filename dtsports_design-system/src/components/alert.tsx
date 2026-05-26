import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "../lib/utils";

/**
 * Alert / inline notice — for status messages that aren't transient.
 * Pair with the right variant:
 *   - info     neutral notices
 *   - success  confirmations that stick (booking saved, etc.)
 *   - warning  needs attention (below min to run, low credit)
 *   - danger   error / failure
 *
 * Use Toast for transient feedback; use Alert when the message belongs
 * inline with the content.
 */
const alertVariants = cva(
  "relative w-full rounded border px-3 py-2.5 text-sm",
  {
    variants: {
      variant: {
        info: "border-info/30 bg-info/5 text-foreground",
        success: "border-success/30 bg-success/5 text-foreground",
        warning: "border-warning/40 bg-warning/5 text-foreground",
        danger: "border-danger/30 bg-danger/5 text-foreground",
      },
    },
    defaultVariants: { variant: "info" },
  }
);

const ICON_MAP = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
} as const;

const ICON_COLOR_MAP = {
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
} as const;

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof alertVariants> {
  title?: React.ReactNode;
  /** Set false to hide the leading status icon */
  showIcon?: boolean;
  /** Show a close (×) button. Provide onDismiss to handle the click. */
  dismissible?: boolean;
  onDismiss?: () => void;
}

export function Alert({
  className,
  variant,
  title,
  showIcon = true,
  dismissible,
  onDismiss,
  children,
  ...props
}: AlertProps) {
  const v = variant ?? "info";
  const Icon = ICON_MAP[v];
  const iconColor = ICON_COLOR_MAP[v];
  return (
    <div
      role={v === "danger" ? "alert" : "status"}
      className={cn(alertVariants({ variant: v }), className)}
      {...props}
    >
      <div className="flex items-start gap-2.5">
        {showIcon && (
          <Icon
            className={cn("h-4 w-4 shrink-0 mt-0.5", iconColor)}
            strokeWidth={2}
            aria-hidden="true"
          />
        )}
        <div className="flex-1 min-w-0">
          {title && (
            <div className="font-medium leading-tight text-sm">{title}</div>
          )}
          {children && (
            <div
              className={cn(
                title && "mt-1",
                "text-xs text-text-muted [&_a]:text-brand-forest [&_a]:underline-offset-2 [&_a]:hover:underline"
              )}
            >
              {children}
            </div>
          )}
        </div>
        {dismissible && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="shrink-0 -mr-1 -mt-0.5 h-5 w-5 grid place-items-center rounded-sm text-text-muted hover:bg-bg-subtle hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50"
          >
            <X className="h-3 w-3" strokeWidth={1.75} />
          </button>
        )}
      </div>
    </div>
  );
}
