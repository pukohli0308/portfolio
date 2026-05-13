"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import createGlobe, { type Marker } from "cobe";
import { clientLocations } from "@/lib/content";

const ACCENT_RGB: [number, number, number] = [0.27, 0.7, 0.95];
const HOME_MARKER_SIZE = 0.07;
const CLIENT_MARKER_SIZE = 0.045;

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
 * Cobe globe — companion §5.8.
 *
 * Cobe v2 dropped the `onRender` callback in favor of a `globe.update()`
 * method called from `requestAnimationFrame`. We update `phi` ~60Hz when
 * motion is allowed, or skip the loop entirely under reduced motion.
 */
export default function CobeGlobe(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const cssWidth: number = canvas.offsetWidth || 600;
    const pixelWidth: number = cssWidth * 2;

    const markers: Marker[] = clientLocations.map((loc) => ({
      location: [loc.lat, loc.lng] as [number, number],
      size: loc.region === "home" ? HOME_MARKER_SIZE : CLIENT_MARKER_SIZE,
      color: loc.region === "home" ? ACCENT_RGB : [0.92, 0.92, 0.95],
    }));

    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: pixelWidth,
      height: pixelWidth,
      phi: 0,
      theta: 0.28,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16_000,
      mapBrightness: 6,
      baseColor: [0.32, 0.32, 0.36],
      markerColor: ACCENT_RGB,
      glowColor: [0.18, 0.18, 0.22],
      markers,
    });

    let phi: number = 0;
    let rafId: number | null = null;
    const tick = (): void => {
      phi += reduced ? 0 : 0.0025;
      globe.update({ phi });
      rafId = requestAnimationFrame(tick);
    };
    if (!reduced) rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      globe.destroy();
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Globe showing Bengaluru and client cities in the US and EU"
      className="h-full w-full"
      style={{
        contain: "layout paint size",
        aspectRatio: "1 / 1",
      }}
    />
  );
}
