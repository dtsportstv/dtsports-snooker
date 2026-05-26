import type { Config } from "tailwindcss";

/**
 * DT Sports — Tailwind preset.
 *
 * Consume from apps via:
 *
 *   import preset from "@dtsports/design-system/tailwind-preset";
 *   const config: Config = {
 *     presets: [preset],
 *     content: [
 *       "./app/**\/*.{ts,tsx}",
 *       "./components/**\/*.{ts,tsx}",
 *       "../../packages/design-system/src/**\/*.{ts,tsx}",
 *     ],
 *   };
 *
 * The preset carries every design token (color, type, spacing, radius,
 * shadow, motion, keyframes). Apps only declare their own `content` paths.
 */
const preset = {
  darkMode: ["class"],
  // Empty content here — apps must declare their own paths so Tailwind
  // can scan the design-system source AND the app's own files.
  content: [],
  theme: {
    extend: {
      colors: {
        brand: {
          lime: "hsl(var(--brand-lime))",
          "lime-foreground": "hsl(var(--brand-lime-foreground))",
          forest: "hsl(var(--brand-forest))",
          "forest-foreground": "hsl(var(--brand-forest-foreground))",
        },
        background: "hsl(var(--background))",
        "bg-subtle": "hsl(var(--bg-subtle))",
        "bg-muted": "hsl(var(--bg-muted))",
        border: "hsl(var(--border))",
        "border-strong": "hsl(var(--border-strong))",
        foreground: "hsl(var(--foreground))",
        "text-muted": "hsl(var(--text-muted))",
        "text-subtle": "hsl(var(--text-subtle))",
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        danger: "hsl(var(--danger))",
        info: "hsl(var(--info))",
      },
      fontFamily: {
        sans: ['"Exo 2"', "system-ui", "sans-serif"],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          '"JetBrains Mono"',
          "Menlo",
          "monospace",
        ],
      },
      fontSize: {
        xs: ["11px", { lineHeight: "16px" }],
        sm: ["13px", { lineHeight: "18px" }],
        base: ["14px", { lineHeight: "20px" }],
        md: ["15px", { lineHeight: "22px" }],
        lg: ["17px", { lineHeight: "24px" }],
        xl: ["20px", { lineHeight: "28px" }],
        "2xl": ["24px", { lineHeight: "32px" }],
        "3xl": ["30px", { lineHeight: "36px" }],
      },
      spacing: {
        "0.5": "2px",
        "1": "4px",
        "1.5": "6px",
        "2": "8px",
        "2.5": "10px",
        "3": "12px",
        "4": "16px",
        "5": "20px",
        "6": "24px",
        "8": "32px",
        "10": "40px",
        "12": "48px",
        "16": "64px",
      },
      borderRadius: {
        none: "0",
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius)",
        md: "var(--radius-md)",
        full: "9999px",
      },
      boxShadow: {
        none: "none",
        sm: "0 1px 2px rgba(0,0,0,0.04), 0 1px 1px rgba(0,0,0,0.04)",
        md: "0 4px 12px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.2, 0, 0, 1)",
      },
      transitionDuration: {
        DEFAULT: "150ms",
      },
      keyframes: {
        "live-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "live-pulse": "live-pulse 1.5s ease-in-out infinite",
        "fade-in": "fade-in 150ms cubic-bezier(0.2, 0, 0, 1)",
        "fade-in-up": "fade-in-up 200ms cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
} satisfies Partial<Config>;

export default preset;
