"use client";

import { useEffect, type RefObject } from "react";
import { useReactFlow } from "@xyflow/react";

interface UseFitViewOnResizeOptions {
  ref: RefObject<HTMLElement | null>;
  padding?: number;
  debounceMs?: number;
  durationMs?: number;
}

/**
 * Observe a wrapper element with ResizeObserver and re-run React Flow's
 * fitView whenever the wrapper changes size. React Flow's `fitView` prop
 * only runs once at mount, so without this hook the diagram stays at its
 * original scale after the container resizes (window resize, breakpoint
 * change, sidebar toggle, etc.) and the card border + shadow end up
 * framing empty space.
 *
 * Must be called inside a ReactFlowProvider so that useReactFlow returns
 * the same instance as the rendered ReactFlow.
 */
export function useFitViewOnResize({
  ref,
  padding = 0.2,
  debounceMs = 80,
  durationMs = 200,
}: UseFitViewOnResizeOptions): void {
  const { fitView } = useReactFlow();

  useEffect(() => {
    const node: HTMLElement | null = ref.current;
    if (!node) return;
    if (typeof ResizeObserver === "undefined") return;

    let timer: number | null = null;
    const schedule = (): void => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        void fitView({ padding, duration: durationMs });
      }, debounceMs);
    };

    const observer: ResizeObserver = new ResizeObserver(schedule);
    observer.observe(node);

    return (): void => {
      if (timer !== null) window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [ref, fitView, padding, debounceMs, durationMs]);
}
