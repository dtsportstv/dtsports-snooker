# @dtsports/design-system

The reusable design system for every DT Sports product. **Tokens, components, UX patterns, and the live documentation page — all shipped together** so any new app gets a fully-documented design system in seconds.

The folder is `packages/dt-sports-design-system/` (kebab-case), the npm package name is `@dtsports/design-system`.

## What's inside

```
src/
├── components/        ← all UI components (Button, Card, Table, Dialog, …)
├── lib/utils.ts       ← `cn()` for class merging
├── styles/
│   ├── globals.css        ← CSS variables (light + dark) + base layer
│   └── tailwind.preset.ts ← Tailwind theme tokens
├── showcase/          ← the live docs page (mountable)
│   ├── index.tsx
│   ├── page.tsx
│   └── components/        ← Swatch, DocSection, CodeBlock, Example
└── index.ts           ← public API for the library
```

## Sub-entries

| Import path | What it gives you |
|---|---|
| `@dtsports/design-system` | The component library (Button, Card, …) + `cn` + `ThemeProvider` |
| `@dtsports/design-system/showcase` | The full docs page as a mountable component |
| `@dtsports/design-system/styles/globals.css` | CSS variables + base layer (import once in layout) |
| `@dtsports/design-system/tailwind-preset` | Theme tokens for your `tailwind.config.ts` |

## Consuming from a new app

1. **Add as a workspace dep** in `apps/<your-app>/package.json`:
   ```json
   "dependencies": { "@dtsports/design-system": "*" }
   ```

2. **Import styles** in your root layout (once):
   ```ts
   import "@dtsports/design-system/styles/globals.css";
   ```

3. **Tailwind preset** in `apps/<your-app>/tailwind.config.ts`:
   ```ts
   import preset from "@dtsports/design-system/tailwind-preset";
   import type { Config } from "tailwindcss";

   export default {
     presets: [preset],
     content: [
       "./app/**/*.{ts,tsx}",
       "./components/**/*.{ts,tsx}",
       "../../packages/dt-sports-design-system/src/**/*.{ts,tsx}", // scan DS source
     ],
   } satisfies Config;
   ```

4. **Next.js transpile**:
   ```js
   // next.config.mjs
   export default {
     transpilePackages: ["@dtsports/design-system"],
   };
   ```

5. **Load Exo 2** in your root layout:
   ```ts
   import { Exo_2 } from "next/font/google";
   const exo2 = Exo_2({ subsets: ["latin"], weight: ["400","500","600","700"] });
   ```

6. **Use components:**
   ```tsx
   import { Button, Card, StatusPill, ThemeProvider } from "@dtsports/design-system";
   ```

7. **Mount the docs page (optional but recommended):**
   ```ts
   // apps/<your-app>/app/design-system/page.tsx
   export { default } from "@dtsports/design-system/showcase";
   ```
   That single line gives the new app the full live docs at `/design-system` — every component, every UX pattern, every principle, the same as our reference app.

## Why the showcase ships with the library

Before consolidation the docs page lived in the consuming app. That meant:

- Every new app had to copy ~1700 lines to get the same docs page.
- Updates to a component required editing both the component AND the docs in every consuming app.
- New apps could drift from the canonical docs.

Now the docs page is part of the package. One line in any app mounts the same authoritative reference, and it always reflects the current version of the components.

## Principles

See `design.md` at the repo root for the full design system documentation:

- §2 Visual principles
- §3 UX principles (19 sub-rules)
- §4–§13 Foundations (color, type, spacing, …)
- §11 Components
- §14 Accessibility
