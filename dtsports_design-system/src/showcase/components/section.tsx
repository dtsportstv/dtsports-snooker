import * as React from "react";
import { cn } from "../../lib/utils";

/**
 * Section wrapper for the design system docs.
 * Renders an id-anchored heading with description and content body.
 */
export interface DocSectionProps {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function DocSection({
  id,
  title,
  description,
  children,
  className,
}: DocSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("scroll-mt-16 py-10 border-t border-border", className)}
    >
      <div className="mb-6">
        <h2
          id={`${id}-title`}
          className="text-xl font-semibold tracking-[-0.01em] text-foreground"
        >
          <a href={`#${id}`} className="hover:text-brand-forest no-underline">
            {title}
          </a>
        </h2>
        {description && (
          <p className="mt-1.5 text-sm text-text-muted max-w-2xl">
            {description}
          </p>
        )}
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

/** Subsection within a DocSection. */
export function DocSubsection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("", className)}>
      <h3 className="text-md font-semibold mb-1.5">{title}</h3>
      {description && (
        <p className="text-sm text-text-muted mb-3 max-w-2xl">{description}</p>
      )}
      {children}
    </div>
  );
}
