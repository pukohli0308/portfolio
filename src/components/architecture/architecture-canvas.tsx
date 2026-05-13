"use client";

import { useCallback, useRef, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  Position,
  type Node,
  type Edge,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Play } from "lucide-react";
import { FlowStyles } from "@/components/projects/viz/flow-styles";
import { useFitViewOnResize } from "@/components/projects/viz/responsive-flow";

const FIT_VIEW_PADDING: number = 0.18;

interface ArchEdgeData extends Record<string, unknown> {
  step: number;
}

const baseNodes: Node[] = [
  {
    id: "user",
    position: { x: 0, y: 220 },
    data: { label: "User" },
    className: "viz-node",
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  },
  {
    id: "orchestrator",
    position: { x: 180, y: 220 },
    data: { label: "Orchestrator Agent" },
    className: "viz-node accent",
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  },
  {
    id: "tools",
    position: { x: 400, y: 60 },
    data: { label: "Tool Registry (MCP)" },
    className: "viz-node",
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  },
  {
    id: "vector",
    position: { x: 400, y: 220 },
    data: { label: "Vector Store" },
    className: "viz-node",
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  },
  {
    id: "llm",
    position: { x: 400, y: 380 },
    data: { label: "LLM · Nemotron 3 Nano (Bedrock)" },
    className: "viz-node",
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  },
  {
    id: "ent",
    position: { x: 640, y: 60 },
    data: { label: "Enterprise · Jira · Glean · n8n" },
    className: "viz-node",
    targetPosition: Position.Left,
  },
  {
    id: "obs",
    position: { x: 640, y: 380 },
    data: { label: "Observability" },
    className: "viz-node",
    targetPosition: Position.Left,
  },
];

function buildEdges(activeStep: number): Edge[] {
  const defs: { id: string; source: string; target: string; label: string; step: number }[] = [
    { id: "u-o", source: "user", target: "orchestrator", label: "REST", step: 1 },
    { id: "o-t", source: "orchestrator", target: "tools", label: "MCP", step: 2 },
    { id: "o-v", source: "orchestrator", target: "vector", label: "REST", step: 3 },
    { id: "o-l", source: "orchestrator", target: "llm", label: "REST", step: 4 },
    { id: "t-e", source: "tools", target: "ent", label: "A2A", step: 2 },
    { id: "l-obs", source: "llm", target: "obs", label: "trace", step: 5 },
  ];
  return defs.map((d): Edge => {
    const data: ArchEdgeData = { step: d.step };
    return {
      id: d.id,
      source: d.source,
      target: d.target,
      label: d.label,
      animated: activeStep === 0 || activeStep >= d.step,
      data,
    };
  });
}

function ArchitectureCanvasInner(): React.ReactElement {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  useFitViewOnResize({ ref: wrapperRef, padding: FIT_VIEW_PADDING });

  const handleReplay = useCallback((): void => {
    let step: number = 1;
    setActiveStep(step);
    const id = window.setInterval(() => {
      step += 1;
      if (step > 5) {
        window.clearInterval(id);
        window.setTimeout(() => setActiveStep(0), 700);
        return;
      }
      setActiveStep(step);
    }, 700);
  }, []);

  const onInit = useCallback((instance: ReactFlowInstance): void => {
    window.setTimeout(() => instance.fitView({ padding: FIT_VIEW_PADDING, duration: 600 }), 50);
  }, []);

  const edges: Edge[] = buildEdges(activeStep);

  return (
    <div
      ref={wrapperRef}
      className="relative h-[520px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/40"
      role="application"
      aria-label="Interactive architecture diagram: User, Orchestrator Agent, MCP Tool Registry, Vector Store, NVIDIA Nemotron 3 Nano LLM on Amazon Bedrock, Enterprise tools, and Observability"
    >
      <FlowStyles />
      <div className="absolute right-4 top-4 z-10">
        <button
          type="button"
          onClick={handleReplay}
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg-muted)] backdrop-blur transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <Play size={11} aria-hidden />
          Replay flow
        </button>
      </div>
      <ReactFlow
        nodes={baseNodes}
        edges={edges}
        onInit={onInit}
        proOptions={{ hideAttribution: true }}
        fitView
        fitViewOptions={{ padding: FIT_VIEW_PADDING }}
        minZoom={0.4}
        maxZoom={1.5}
        nodesDraggable
        nodesConnectable={false}
      >
        <Background gap={22} size={1} color="var(--border)" />
        <Controls
          showInteractive={false}
          position="bottom-left"
        />
      </ReactFlow>
    </div>
  );
}

export default function ArchitectureCanvas(): React.ReactElement {
  return (
    <ReactFlowProvider>
      <ArchitectureCanvasInner />
    </ReactFlowProvider>
  );
}
