"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

function subscribeMedia(query: string): (cb: () => void) => () => void {
  return (cb) => {
    if (typeof window === "undefined") return () => undefined;
    const mql = window.matchMedia(query);
    mql.addEventListener("change", cb);
    return () => mql.removeEventListener("change", cb);
  };
}

function getReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getTouchCapable(): boolean {
  if (typeof window === "undefined") return false;
  return "ontouchstart" in window || navigator.maxTouchPoints > 0;
}

/**
 * Subtle magnetic-cursor effect for primary CTAs only.
 * Disabled under `prefers-reduced-motion` and on touch devices — there the
 * children render statically.
 */
export function Magnetic({
  children,
  className,
  strength = 0.25,
}: MagneticProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<string>("translate3d(0,0,0)");

  const reduced = useSyncExternalStore(
    subscribeMedia("(prefers-reduced-motion: reduce)"),
    getReducedMotion,
    () => false,
  );
  const touch = useSyncExternalStore(
    () => () => undefined,
    getTouchCapable,
    () => false,
  );
  const enabled = !reduced && !touch;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setTransform(`translate3d(${dx * strength}px, ${dy * strength}px, 0)`);
  };

  const handleLeave = (): void => {
    setTransform("translate3d(0,0,0)");
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn("inline-flex", className)}
      style={{
        transform,
        transition: "transform 400ms var(--ease-out-expo)",
        willChange: "transform",
      }}
    >
      {children}
    </div>
  );
}
