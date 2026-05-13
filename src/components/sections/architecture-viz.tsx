"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Section } from "@/components/section";
import { VizSkeleton } from "@/components/projects/viz/viz-skeleton";
import { VizExpandTrigger } from "@/components/lead-capture/viz-expand-trigger";

const ArchitectureCanvas = dynamic(
  () => import("@/components/architecture/architecture-canvas"),
  { ssr: false, loading: VizSkeleton },
);

export function ArchitectureViz(): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<boolean>(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "500px 0px 500px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Section
      id="architecture"
      eyebrow="// 05 · Architecture"
      title="How I think about agentic systems."
      description="A reference architecture I've shipped variants of: orchestrator agent in the middle, MCP-backed tool registry on the side, observability wired in. Drag a node. Hit Replay flow to watch a request travel."
      wide
    >
      <div ref={ref} className="relative h-[520px] min-h-[520px]">
        {active ? (
          <VizExpandTrigger vizLabel="AI Engineer Agent Architecture">
            <ArchitectureCanvas />
          </VizExpandTrigger>
        ) : (
          <VizSkeleton />
        )}
      </div>
    </Section>
  );
}
