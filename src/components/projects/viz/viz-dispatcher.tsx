"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { VizType } from "@/lib/content";
import { VizSkeleton } from "./viz-skeleton";

const KubernetesPodsViz = dynamic(() => import("./kubernetes-pods-viz"), {
  ssr: false,
  loading: VizSkeleton,
});
const RadialKnowledgeViz = dynamic(() => import("./radial-knowledge-viz"), {
  ssr: false,
  loading: VizSkeleton,
});
const ComplianceFlowViz = dynamic(() => import("./compliance-flow-viz"), {
  ssr: false,
  loading: VizSkeleton,
});
const McpServerTrioViz = dynamic(() => import("./mcp-server-trio-viz"), {
  ssr: false,
  loading: VizSkeleton,
});
const MultiAgentGraphViz = dynamic(() => import("./multi-agent-graph-viz"), {
  ssr: false,
  loading: VizSkeleton,
});

const VIZ_MAP: Record<VizType, React.ComponentType> = {
  "kubernetes-pods": KubernetesPodsViz,
  "radial-knowledge": RadialKnowledgeViz,
  "compliance-flow": ComplianceFlowViz,
  "mcp-server-trio": McpServerTrioViz,
  "multi-agent-graph": MultiAgentGraphViz,
};

interface VizDispatcherProps {
  vizType: VizType;
}

/**
 * Scroll-proximity-gated viz dispatcher. We don't mount any viz until the
 * user is within 500px of the section — keeps React Flow / SVG out of the
 * initial paint chunk.
 */
export function VizDispatcher({ vizType }: VizDispatcherProps): React.ReactElement {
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

  const Viz = VIZ_MAP[vizType];

  return (
    <div ref={ref} className="relative h-full min-h-[260px] w-full">
      {active ? <Viz /> : <VizSkeleton />}
    </div>
  );
}
