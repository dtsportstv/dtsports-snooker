"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "../lib/utils";

/**
 * NumberInput — stepper-style numeric input with explicit +/− buttons.
 * Use for: capacity, min-to-run, price (in cents or units), quantity.
 *
 * Decimals: pass `step={0.5}` etc. Always set min/max for safe bounds.
 */
export interface NumberInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "value" | "type"
  > {
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      onChange,
      min,
      max,
      step = 1,
      className,
      disabled,
      "aria-label": ariaLabel,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      id,
      ...rest
    },
    ref
  ) => {
    const clamp = (v: number) => {
      let next = v;
      if (min !== undefined && next < min) next = min;
      if (max !== undefined && next > max) next = max;
      return next;
    };

    const handleChange = (next: number) => {
      onChange?.(clamp(next));
    };

    const cur = value ?? 0;
    const decDisabled = disabled || (min !== undefined && cur <= min);
    const incDisabled = disabled || (max !== undefined && cur >= max);

    return (
      <div
        className={cn(
          "inline-flex h-8 items-stretch rounded-sm border border-border-strong overflow-hidden",
          "aria-[invalid=true]:border-danger",
          disabled && "opacity-50 pointer-events-none",
          className
        )}
        aria-invalid={ariaInvalid}
      >
        <button
          type="button"
          aria-label="Decrease"
          onClick={() => handleChange(cur - step)}
          disabled={decDisabled}
          className="w-7 grid place-items-center text-text-muted hover:bg-bg-subtle hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-forest/50 disabled:opacity-50 disabled:cursor-not-allowed border-r border-border-strong"
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
        <input
          ref={ref}
          id={id}
          type="number"
          inputMode="numeric"
          value={value ?? ""}
          onChange={(e) => {
            const n = e.target.value === "" ? NaN : Number(e.target.value);
            if (!Number.isNaN(n)) handleChange(n);
          }}
          min={min}
          max={max}
          step={step}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          className={cn(
            "w-16 text-center text-sm font-medium tabular bg-background text-foreground",
            "focus:outline-none focus-visible:bg-bg-subtle",
            "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          )}
          {...rest}
        />
        <button
          type="button"
          aria-label="Increase"
          onClick={() => handleChange(cur + step)}
          disabled={incDisabled}
          className="w-7 grid place-items-center text-text-muted hover:bg-bg-subtle hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-forest/50 disabled:opacity-50 disabled:cursor-not-allowed border-l border-border-strong"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    );
  }
);
NumberInput.displayName = "NumberInput";
