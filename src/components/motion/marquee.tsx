"use client";

import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: readonly string[];
  className?: string;
  itemClassName?: string;
  speedSec?: number;
}

/**
 * CSS-only marquee. Duplicates the items inline so the animation loops
 * seamlessly. Pauses on hover. The animation is governed by globals.css
 * `@keyframes marquee` (translates by -50% of the total width).
 */
export function Marquee({
  items,
  className,
  itemClassName,
  speedSec = 60,
}: MarqueeProps): React.ReactElement {
  return (
    <div
      className={cn(
        "group relative overflow-hidden",
        className,
      )}
      role="marquee"
      aria-label="Selected technologies"
    >
      <div
        className="flex w-max items-center gap-10 will-change-transform group-hover:[animation-play-state:paused] animate-marquee"
        style={{ animationDuration: `${speedSec}s` }}
      >
        {[...items, ...items].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className={cn(
              "font-mono text-sm uppercase tracking-wider text-[var(--fg-subtle)]",
              "whitespace-nowrap",
              itemClassName,
            )}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
