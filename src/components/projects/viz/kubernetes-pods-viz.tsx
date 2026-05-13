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

const FIT_VIEW_PADDING: number = 0.25;

const nodes: Node[] = [
  {
    id: "provider-a",
    position: { x: 290, y: 0 },
    data: { label: "Claude" },
    className: "viz-node",
    sourcePosition: Position.Bottom,
  },
  {
    id: "provider-b",
    position: { x: 410, y: 0 },
    data: { label: "ChatGPT" },
    className: "viz-node",
    sourcePosition: Position.Bottom,
  },
  {
    id: "provider-c",
    position: { x: 530, y: 0 },
    data: { label: "Gemini" },
    className: "viz-node",
    sourcePosition: Position.Bottom,
  },
  {
    id: "chat-ui",
    position: { x: 10, y: 70 },
    data: { label: "OpenWebUI" },
    className: "viz-node",
    sourcePosition: Position.Bottom,
  },
  {
    id: "enterprise-chat",
    position: { x: 140, y: 70 },
    data: { label: "ChatGPT Enterprise" },
    className: "viz-node",
    sourcePosition: Position.Bottom,
  },
  {
    id: "ai-studio",
    position: { x: 270, y: 70 },
    data: { label: "Dify" },
    className: "viz-node",
    sourcePosition: Position.Bottom,
  },
  {
    id: "llm-gateway",
    position: { x: 400, y: 70 },
    data: { label: "LiteLLM" },
    className: "viz-node accent",
    targetPosition: Position.Top,
    sourcePosition: Position.Bottom,
  },
  {
    id: "orchestration",
    position: { x: 150, y: 180 },
    data: { label: "n8n" },
    className: "viz-node accent",
    style: { width: 220 },
    targetPosition: Position.Top,
    sourcePosition: Position.Bottom,
  },
  {
    id: "mcp-1",
    position: { x: 10, y: 270 },
    data: { label: "MCP" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Bottom,
  },
  {
    id: "mcp-2",
    position: { x: 140, y: 270 },
    data: { label: "MCP" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Bottom,
  },
  {
    id: "mcp-3",
    position: { x: 270, y: 270 },
    data: { label: "MCP" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Bottom,
  },
  {
    id: "mcp-4",
    position: { x: 400, y: 270 },
    data: { label: "MCP" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Bottom,
  },
  {
    id: "data-platform",
    position: { x: 10, y: 360 },
    data: { label: "Databricks" },
    className: "viz-node",
    targetPosition: Position.Top,
  },
  {
    id: "erp",
    position: { x: 140, y: 360 },
    data: { label: "SAP" },
    className: "viz-node",
    targetPosition: Position.Top,
  },
  {
    id: "knowledge-base",
    position: { x: 270, y: 360 },
    data: { label: "Glean" },
    className: "viz-node",
    targetPosition: Position.Top,
  },
  {
    id: "data-catalog",
    position: { x: 400, y: 360 },
    data: { label: "Alation" },
    className: "viz-node",
    targetPosition: Position.Top,
  },
];

const edges: Edge[] = [
  { id: "p1", source: "provider-a", target: "llm-gateway" },
  { id: "p2", source: "provider-b", target: "llm-gateway" },
  { id: "p3", source: "provider-c", target: "llm-gateway" },
  { id: "f1", source: "chat-ui", target: "orchestration", animated: true },
  { id: "f2", source: "enterprise-chat", target: "orchestration", animated: true },
  { id: "f3", source: "ai-studio", target: "orchestration", animated: true },
  { id: "f4", source: "llm-gateway", target: "orchestration", animated: true },
  { id: "m1", source: "orchestration", target: "mcp-1", animated: true },
  { id: "m2", source: "orchestration", target: "mcp-2", animated: true },
  { id: "m3", source: "orchestration", target: "mcp-3", animated: true },
  { id: "m4", source: "orchestration", target: "mcp-4", animated: true },
  { id: "s1", source: "mcp-1", target: "data-platform" },
  { id: "s2", source: "mcp-2", target: "erp" },
  { id: "s3", source: "mcp-3", target: "knowledge-base" },
  { id: "s4", source: "mcp-4", target: "data-catalog" },
];

function KubernetesPodsInner(): React.ReactElement {
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFitViewOnResize({ ref: wrapperRef, padding: FIT_VIEW_PADDING });

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/30"
      role="img"
      aria-label="Four front-door surfaces (OpenWebUI, ChatGPT Enterprise, Dify, LiteLLM) fed by multiple LLM providers (Claude, ChatGPT, Gemini) fanning into n8n for agent orchestration, which fans out to MCP tool servers connecting to Databricks, SAP, Glean, and Alation"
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

export default function KubernetesPodsViz(): React.ReactElement {
  return (
    <ReactFlowProvider>
      <KubernetesPodsInner />
    </ReactFlowProvider>
  );
}
