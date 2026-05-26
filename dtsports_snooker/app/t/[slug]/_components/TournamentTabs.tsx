"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@dtsports/design-system";

const tabs = [
  { href: "", label: "Overview" },
  { href: "/players", label: "Players" },
  { href: "/groups", label: "Groups" },
  { href: "/matches", label: "Matches" },
  { href: "/bracket", label: "Bracket" },
  { href: "/live", label: "Live tables" },
];

export function TournamentTabs({ slug }: { slug: string }) {
  const pathname = usePathname();
  const base = `/t/${slug}`;
  return (
    <div className="flex items-center gap-1 border-b border-border overflow-x-auto -mx-1 px-1">
      {tabs.map((t) => {
        const href = base + t.href;
        const active =
          t.href === "" ? pathname === base : pathname.startsWith(href);
        return (
          <Link
            key={t.href}
            href={href}
            className={cn(
              "px-3 py-2 text-sm border-b-2 -mb-px transition-colors whitespace-nowrap",
              active
                ? "border-brand-forest text-foreground font-medium"
                : "border-transparent text-text-muted hover:text-foreground"
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
