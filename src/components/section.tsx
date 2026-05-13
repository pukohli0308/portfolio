import { cn } from "@/lib/utils";

interface SectionProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  wide?: boolean;
}

/**
 * Standardized vertical section wrapper used by all top-level homepage sections.
 * Owns the rhythm (`section-y`) so individual sections stay focused on layout.
 */
export function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  className,
  innerClassName,
  wide = false,
}: SectionProps): React.ReactElement {
  return (
    <section
      id={id}
      className={cn("section-y relative", className)}
      aria-labelledby={id ? `${id}-heading` : undefined}
    >
      <div className={cn(wide ? "container-wide" : "container-page", innerClassName)}>
        {(eyebrow || title || description) && (
          <header className="mb-12 flex max-w-3xl flex-col gap-4 sm:mb-16">
            {eyebrow && (
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2
                id={id ? `${id}-heading` : undefined}
                className="text-balance text-3xl font-medium tracking-[-0.02em] text-[var(--fg)] sm:text-4xl lg:text-5xl"
              >
                {title}
              </h2>
            )}
            {description && (
              <p className="max-w-[60ch] text-base text-[var(--fg-muted)] sm:text-lg">
                {description}
              </p>
            )}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
