"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}

/**
 * Cheap IntersectionObserver-based scroll reveal. Uses CSS transitions
 * (no Motion / GSAP) to keep the initial bundle slim.
 *
 * Reduced-motion is handled in `globals.css` via a global
 * `@media (prefers-reduced-motion: reduce)` block that zeroes transition
 * durations — we don't branch in JS.
 *
 * Renders a `<div>` wrapper. If a different tag is needed, prefer to wrap
 * the semantic element in `<Reveal>` rather than changing the tag here.
 */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  duration = 600,
  className,
  once = true,
}: RevealProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -80px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  const style: React.CSSProperties = {
    opacity: visible ? 1 : 0,
    transform: visible ? "translate3d(0,0,0)" : `translate3d(0,${y}px,0)`,
    transition: `opacity ${duration}ms var(--ease-out-expo) ${delay}ms, transform ${duration}ms var(--ease-out-expo) ${delay}ms`,
    willChange: visible ? "auto" : "transform, opacity",
  };

  return (
    <div ref={ref} className={cn(className)} style={style}>
      {children}
    </div>
  );
}
