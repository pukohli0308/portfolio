"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";

/**
 * Lenis smooth-scroll wrapper.
 *
 * Skipped entirely when any of the following is true (build-prompt §3.4):
 *   - user prefers reduced motion
 *   - device is touch-capable
 *   - viewport is narrower than 768px
 *
 * Native scrolling is better on mobile + a11y-respecting elsewhere.
 */
export function LenisProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const rafIdRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const isNarrow = window.innerWidth < 768;

    if (reducedMotion || isTouch || isNarrow) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 0,
      gestureOrientation: "vertical",
      orientation: "vertical",
    });
    lenisRef.current = lenis;

    const raf = (time: number): void => {
      lenis.raf(time);
      rafIdRef.current = requestAnimationFrame(raf);
    };
    rafIdRef.current = requestAnimationFrame(raf);

    document.documentElement.classList.add("lenis");

    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove("lenis");
    };
  }, []);

  return <>{children}</>;
}
