"use client";

import { useRef } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Position,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { FlowStyles } from "./flow-styles";
import { useFitViewOnResize } from "./responsive-flow";

const FIT_VIEW_PADDING: number = 0.2;

const nodes: Node[] = [
  // Initiator (middle-left): GRC lead kicks off a scan
  {
    id: "compliance-lead",
    position: { x: 0, y: 180 },
    data: { label: "Compliance Lead" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    sourcePosition: Position.Right,
  },

  // Top lane: regulation interpretation pipeline (left to right)
  {
    id: "corpus",
    position: { x: 160, y: 30 },
    data: { label: "EU AI Act Corpus" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "article-parser",
    position: { x: 320, y: 30 },
    data: { label: "Article Parser" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "vector-index",
    position: { x: 480, y: 30 },
    data: { label: "Azure AI Search" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "agentic-interpreter",
    position: { x: 640, y: 30 },
    data: { label: "Agentic Interpreter" },
    className: "viz-node accent",
    targetPosition: Position.Left,
    sourcePosition: Position.Bottom,
  },

  // Middle row: explainability assembly
  {
    id: "citation-retriever",
    position: { x: 480, y: 180 },
    data: { label: "Citation Retriever" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Right,
  },
  {
    id: "reasoning-trace",
    position: { x: 640, y: 130 },
    data: { label: "Reasoning Trace" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Right,
  },
  {
    id: "audit-report",
    position: { x: 820, y: 180 },
    data: { label: "Audit-Ready Report" },
    className: "viz-node accent",
    targetPosition: Position.Left,
    sourcePosition: Position.Bottom,
  },

  // Bottom lane: control scan pipeline (left to right)
  {
    id: "control-catalog",
    position: { x: 160, y: 330 },
    data: { label: "Enterprise Control Catalog" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "control-scanner",
    position: { x: 320, y: 330 },
    data: { label: "Control Scanner" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "gap-detector",
    position: { x: 480, y: 330 },
    data: { label: "Gap Detector" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "severity-classifier",
    position: { x: 640, y: 330 },
    data: { label: "Severity Classifier" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Top,
  },

  // Observability sink: append-only audit trail
  {
    id: "audit-trail",
    position: { x: 820, y: 330 },
    data: { label: "Audit Trail" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },
];

const edges: Edge[] = [
  // Primary path: initiator fans into both source pipelines (animated)
  { id: "init1", source: "compliance-lead", target: "corpus", animated: true },
  { id: "init2", source: "compliance-lead", target: "control-catalog", animated: true },

  // Top lane: regulation interpretation (animated)
  { id: "top1", source: "corpus", target: "article-parser", animated: true },
  { id: "top2", source: "article-parser", target: "vector-index", animated: true },
  { id: "top3", source: "vector-index", target: "agentic-interpreter", animated: true },
  { id: "top4", source: "agentic-interpreter", target: "reasoning-trace", animated: true },

  // Bottom lane: control scanning (animated)
  { id: "bot1", source: "control-catalog", target: "control-scanner", animated: true },
  { id: "bot2", source: "control-scanner", target: "gap-detector", animated: true },
  { id: "bot3", source: "gap-detector", target: "severity-classifier", animated: true },

  // Report assembly: three streams converge into the audit-ready report (animated)
  { id: "asm1", source: "citation-retriever", target: "audit-report", animated: true },
  { id: "asm2", source: "reasoning-trace", target: "audit-report", animated: true },
  { id: "asm3", source: "severity-classifier", target: "audit-report", animated: true },

  // Side feeds: static, subdued
  { id: "side1", source: "vector-index", target: "citation-retriever" },
  { id: "side2", source: "audit-report", target: "audit-trail" },
];

function ComplianceFlowInner(): React.ReactElement {
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFitViewOnResize({ ref: wrapperRef, padding: FIT_VIEW_PADDING });

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/30"
      role="img"
      aria-label="EU AI Act Compliance Accelerator architecture: a Compliance Lead initiates scans across the EU AI Act Corpus and an Enterprise Control Catalog, the top lane parses regulation into Azure AI Search and an Agentic Interpreter, the bottom lane scans controls through gap detection and severity classification, Citation Retriever, Reasoning Trace, and Severity Classifier converge into an Audit-Ready Report with an Audit Trail sink"
    >
      <FlowStyles />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        panOnScroll={false}
        panOnDrag={false}
        proOptions={{ hideAttribution: true }}
        fitView
        fitViewOptions={{ padding: FIT_VIEW_PADDING }}
      >
        <Background gap={20} size={1} color="var(--border)" />
      </ReactFlow>
    </div>
  );
}

export default function ComplianceFlowViz(): React.ReactElement {
  return (
    <ReactFlowProvider>
      <ComplianceFlowInner />
    </ReactFlowProvider>
  );
}
