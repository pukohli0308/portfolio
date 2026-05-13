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
  // Inputs: two ingestion paths converge at the document store
  {
    id: "inbound",
    position: { x: 0, y: 20 },
    data: { label: "Invoice Inbound" },
    className: "viz-node",
    sourcePosition: Position.Right,
  },
  {
    id: "pdf-scan",
    position: { x: 0, y: 140 },
    data: { label: "PDF / Scan" },
    className: "viz-node",
    sourcePosition: Position.Right,
  },

  // Storage: raw + processed docs live here
  {
    id: "document-store",
    position: { x: 160, y: 80 },
    data: { label: "Document Store" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },

  // Center accent: the agent loop that composes the MCP trio
  {
    id: "orchestrator-agent",
    position: { x: 320, y: 80 },
    data: { label: "Orchestrator Agent" },
    className: "viz-node accent",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },

  // MCP layer: the trio (extraction, bilingual translation, image scan)
  {
    id: "mcp-extraction",
    position: { x: 480, y: 0 },
    data: { label: "MCP: Extraction" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "mcp-translation",
    position: { x: 480, y: 80 },
    data: { label: "MCP: Translation EN↔DE" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "mcp-image-scan",
    position: { x: 480, y: 160 },
    data: { label: "MCP: Image Scan" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },

  // Side artifact: cached domain-specific financial terminology
  {
    id: "translation-memory",
    position: { x: 640, y: 0 },
    data: { label: "Translation Memory" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Left,
  },

  // Validation: schema + business rules before output
  {
    id: "validation-layer",
    position: { x: 640, y: 80 },
    data: { label: "Validation Layer" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },

  // Side artifact: invoice schema + business rule definitions
  {
    id: "schema-registry",
    position: { x: 640, y: 160 },
    data: { label: "Schema Registry" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    sourcePosition: Position.Top,
  },

  // Terminal output: structured invoice ready for downstream AP
  {
    id: "normalized-invoice",
    position: { x: 800, y: 80 },
    data: { label: "Normalized Invoice" },
    className: "viz-node accent",
    targetPosition: Position.Left,
    sourcePosition: Position.Bottom,
  },

  // Downstream consumer
  {
    id: "ap-system",
    position: { x: 800, y: 220 },
    data: { label: "AP System" },
    className: "viz-node",
    targetPosition: Position.Top,
  },

  // Observability sink: compliance trail
  {
    id: "audit-log",
    position: { x: 320, y: 270 },
    data: { label: "Audit Log" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },
];

const edges: Edge[] = [
  // Primary path: ingestion to orchestrator (animated)
  { id: "in1", source: "inbound", target: "document-store", animated: true },
  { id: "in2", source: "pdf-scan", target: "document-store", animated: true },
  { id: "in3", source: "document-store", target: "orchestrator-agent", animated: true },

  // Agent loop fans out to the MCP trio (animated)
  { id: "mcp1", source: "orchestrator-agent", target: "mcp-extraction", animated: true },
  { id: "mcp2", source: "orchestrator-agent", target: "mcp-translation", animated: true },
  { id: "mcp3", source: "orchestrator-agent", target: "mcp-image-scan", animated: true },

  // MCP results fan into the validation layer (animated)
  { id: "val1", source: "mcp-extraction", target: "validation-layer", animated: true },
  { id: "val2", source: "mcp-translation", target: "validation-layer", animated: true },
  { id: "val3", source: "mcp-image-scan", target: "validation-layer", animated: true },

  // Validation to terminal output (animated)
  { id: "out1", source: "validation-layer", target: "normalized-invoice", animated: true },
  { id: "out2", source: "normalized-invoice", target: "ap-system", animated: true },

  // Side feeds: static, subdued
  { id: "side1", source: "mcp-translation", target: "translation-memory" },
  { id: "side2", source: "schema-registry", target: "validation-layer" },
  { id: "side3", source: "orchestrator-agent", target: "audit-log" },
];

function McpServerTrioInner(): React.ReactElement {
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFitViewOnResize({ ref: wrapperRef, padding: FIT_VIEW_PADDING });

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/30"
      role="img"
      aria-label="Cross-Border Invoice Intelligence (MCP) architecture: Invoice Inbound and PDF or Scan inputs feed a Document Store and a central Orchestrator Agent that composes three MCP servers (Extraction, EN/DE Translation, Image Scan), Translation Memory caches financial terminology and a Schema Registry feeds a Validation Layer, output emits a Normalized Invoice into the downstream AP System with an Audit Log observability sink"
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

export default function McpServerTrioViz(): React.ReactElement {
  return (
    <ReactFlowProvider>
      <McpServerTrioInner />
    </ReactFlowProvider>
  );
}
