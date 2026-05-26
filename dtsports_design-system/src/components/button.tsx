"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/**
 * Button — per design.md §10
 *
 * Variants:
 *  - accent       The single loudest CTA on the screen (Book, Pay, Go Live). Lime, black text.
 *  - primary      Default primary action. Forest, white text.
 *  - secondary    Outline button. Cancel, alt actions.
 *  - ghost        Toolbar / table row actions.
 *  - destructive  Cancel game, refund, delete.
 *  - link         In-flow inline link button.
 *
 * Sizes: xs (24px) · sm (28px) · default (32px) · lg (36px) · icon (32px square)
 *
 * Accessibility:
 *  - Visible focus ring (2px forest @ 50%) via :focus-visible
 *  - 32px+ tap targets at default and above
 *  - Disabled state has aria-friendly opacity drop; not interactive
 *  - Icon-only buttons require aria-label
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        accent:
          "bg-brand-lime text-brand-lime-foreground hover:bg-brand-lime/90 active:bg-brand-lime/80",
        primary:
          "bg-brand-forest text-brand-forest-foreground hover:bg-brand-forest/90 active:bg-brand-forest/80",
        secondary:
          "border border-border-strong bg-background text-foreground hover:bg-bg-subtle active:bg-bg-muted",
        ghost: "text-foreground hover:bg-bg-subtle active:bg-bg-muted",
        destructive:
          "bg-danger text-white hover:bg-danger/90 active:bg-danger/80",
        link: "text-brand-forest underline-offset-4 hover:underline px-0",
      },
      size: {
        xs: "h-6 px-2 text-xs rounded-sm",
        sm: "h-7 px-2.5 text-xs rounded-sm",
        default: "h-8 px-3 text-sm rounded-sm",
        lg: "h-9 px-4 text-sm rounded-sm",
        icon: "h-8 w-8 rounded-sm",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type ?? "button"}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
