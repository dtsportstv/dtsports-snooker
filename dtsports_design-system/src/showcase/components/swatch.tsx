import * as React from "react";
import { cn } from "../../lib/utils";

/**
 * Color swatch used in the design system docs.
 * Renders a color tile with token name + value below.
 */
export interface SwatchProps {
  token: string;
  /** Tailwind class for the background (e.g. "bg-brand-lime") */
  bg: string;
  /** Color value to display (e.g. "#B4D334" or "hsl(72 65% 52%)") */
  value: string;
  /** Optional: text color sample to show on top of the swatch */
  textSample?: "white" | "black" | "none";
  /** Optional: contrast ratio note */
  contrast?: string;
}

export function Swatch({
  token,
  bg,
  value,
  textSample = "none",
  contrast,
}: SwatchProps) {
  return (
    <div className="flex flex-col">
      <div
        className={cn(
          "h-16 rounded border border-border flex items-center justify-center",
          bg
        )}
      >
        {textSample !== "none" && (
          <span
            className={cn(
              "text-sm font-medium",
              textSample === "white" ? "text-white" : "text-black"
            )}
          >
            Aa
          </span>
        )}
      </div>
      <div className="mt-1.5 text-xs">
        <div className="font-medium text-foreground">{token}</div>
        <div className="text-text-muted font-mono tabular">{value}</div>
        {contrast && (
          <div className="text-text-subtle mt-0.5">{contrast}</div>
        )}
      </div>
    </div>
  );
}
