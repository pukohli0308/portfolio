"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const HeroShader = dynamic(() => import("./hero-shader"), { ssr: false });

interface IdleCallbackHandle {
  readonly id: number;
  readonly type: "idle" | "timeout";
}

function scheduleIdle(cb: () => void): IdleCallbackHandle {
  type RIC = (
    cb: IdleRequestCallback,
    opts?: IdleRequestOptions,
  ) => number;
  const ric: RIC | undefined = (window as unknown as { requestIdleCallback?: RIC })
    .requestIdleCallback;
  if (typeof ric === "function") {
    return { id: ric(() => cb(), { timeout: 1500 }), type: "idle" };
  }
  return { id: window.setTimeout(cb, 800), type: "timeout" };
}

function cancelIdle(handle: IdleCallbackHandle | null): void {
  if (!handle) return;
  if (handle.type === "idle") {
    type RIC = (id: number) => void;
    const cancel: RIC | undefined = (window as unknown as { cancelIdleCallback?: RIC })
      .cancelIdleCallback;
    if (typeof cancel === "function") cancel(handle.id);
  } else {
    window.clearTimeout(handle.id);
  }
}

function getReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeReducedMotion(cb: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

/**
 * Mounts the R3F shader only after the hero is visible AND the browser is
 * idle (post-LCP). Reduced-motion users get the static CSS fallback —
 * we never instantiate Three.js for them.
 */
export function HeroShaderMount(): React.ReactElement | null {
  const ref = useRef<HTMLDivElement>(null);
  const [mount, setMount] = useState<boolean>(false);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  useEffect(() => {
    if (reduced) return;
    const node = ref.current;
    if (!node) return;

    let idleHandle: IdleCallbackHandle | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            idleHandle = scheduleIdle(() => setMount(true));
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelIdle(idleHandle);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10"
      style={{ opacity: 0.85 }}
    >
      {mount && <HeroShader />}
    </div>
  );
}
