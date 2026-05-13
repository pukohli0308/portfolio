"use client";

import { useEffect, useRef, useState } from "react";
import { experience } from "@/lib/content";
import { Section } from "@/components/section";

/**
 * Vertical timeline. The connecting line is an SVG with `stroke-dasharray`
 * equal to its own length; on scroll-into-view the dashoffset eases to 0
 * via an IntersectionObserver + CSS transition (no GSAP needed for this
 * single effect — keeps the initial bundle slim).
 */
export function Experience(): React.ReactElement {
  const lineRef = useRef<SVGLineElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setProgress(1);
        }
      },
      { threshold: 0.18 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Section
      id="experience"
      eyebrow="// 06 · Experience"
      title="Three roles, one trajectory."
      description="From Apprentice on an analytics launchpad to Associate shipping production agentic AI. All inside one firm, accelerated by client-facing delivery."
    >
      <div ref={sectionRef} className="relative">
        {/* The connecting line — runs the height of the timeline */}
        <svg
          aria-hidden
          className="pointer-events-none absolute left-[19px] top-3 hidden h-[calc(100%-3rem)] w-[2px] sm:block"
          viewBox="0 0 2 100"
          preserveAspectRatio="none"
        >
          <line
            ref={lineRef}
            x1="1"
            y1="0"
            x2="1"
            y2="100"
            stroke="var(--border)"
          />
          <line
            x1="1"
            y1="0"
            x2="1"
            y2="100"
            stroke="var(--accent)"
            strokeDasharray="100"
            strokeDashoffset={100 - 100 * progress}
            style={{
              transition: "stroke-dashoffset 1800ms var(--ease-out-expo)",
            }}
          />
        </svg>

        <ol className="flex flex-col gap-12 sm:gap-16">
          {experience.map((entry) => (
            <li
              key={entry.id}
              className="relative grid gap-4 sm:grid-cols-[40px_1fr] sm:gap-6"
            >
              <div className="flex sm:justify-center">
                <span
                  aria-hidden
                  className="mt-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-lg font-medium text-[var(--fg)] sm:text-xl">
                    {entry.title}
                  </h3>
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-subtle)]">
                    {entry.dateRange}
                  </span>
                </div>
                <p className="font-mono text-xs text-[var(--fg-muted)]">
                  {entry.company} · {entry.location}
                </p>
                <ul className="mt-2 flex list-none flex-col gap-1.5 text-sm text-[var(--fg-muted)] sm:text-base">
                  {entry.bullets.map((b) => (
                    <li
                      key={b}
                      className="relative pl-4 before:absolute before:left-0 before:top-[0.6em] before:h-px before:w-2 before:bg-[var(--fg-subtle)]"
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
