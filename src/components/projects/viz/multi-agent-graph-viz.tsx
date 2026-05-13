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
  // Inputs: user kicks off a delivery question with project context
  {
    id: "user-request",
    position: { x: 200, y: 0 },
    data: { label: "User Request" },
    className: "viz-node",
    sourcePosition: Position.Bottom,
  },
  {
    id: "project-context",
    position: { x: 380, y: 0 },
    data: { label: "Project Context" },
    className: "viz-node",
    sourcePosition: Position.Bottom,
  },

  // Shared scratchpad: pending decisions, state across the agent ring
  {
    id: "memory-store",
    position: { x: 40, y: 90 },
    data: { label: "Memory Store" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    sourcePosition: Position.Bottom,
  },

  // Center accent: load-bearing orchestrator root
  {
    id: "orchestrator",
    position: { x: 280, y: 90 },
    data: { label: "Orchestrator" },
    className: "viz-node accent",
    targetPosition: Position.Top,
    sourcePosition: Position.Bottom,
  },

  // A2A peer chain: planner, prioritizer, critic, executor
  {
    id: "planner",
    position: { x: 40, y: 190 },
    data: { label: "Planner Agent" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Right,
  },
  {
    id: "prioritizer",
    position: { x: 200, y: 190 },
    data: { label: "Prioritizer Agent" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "critic",
    position: { x: 360, y: 190 },
    data: { label: "Critic Agent" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "executor",
    position: { x: 520, y: 190 },
    data: { label: "Executor Agent" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Bottom,
  },

  // MCP tool layer: the integrations the executor calls
  {
    id: "mcp-jira",
    position: { x: 40, y: 290 },
    data: { label: "MCP: Jira" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },
  {
    id: "mcp-confluence",
    position: { x: 180, y: 290 },
    data: { label: "MCP: Confluence" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },
  {
    id: "mcp-slack",
    position: { x: 320, y: 290 },
    data: { label: "MCP: Slack" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },
  {
    id: "mcp-github",
    position: { x: 460, y: 290 },
    data: { label: "MCP: GitHub" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },
  {
    id: "mcp-calendar",
    position: { x: 600, y: 290 },
    data: { label: "MCP: Calendar" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },

  // Observability sidecar (DevOps pod): right of the MCP tool row
  {
    id: "trace-store",
    position: { x: 760, y: 290 },
    data: { label: "Trace Store" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },
  {
    id: "metrics",
    position: { x: 900, y: 290 },
    data: { label: "Metrics" },
    className: "viz-node",
    style: { minWidth: 90, fontSize: 10 },
    targetPosition: Position.Top,
  },

  // Terminal output: structured plan back to the user
  {
    id: "delivery-plan",
    position: { x: 300, y: 390 },
    data: { label: "Delivery Plan" },
    className: "viz-node accent",
    targetPosition: Position.Top,
  },
];

const edges: Edge[] = [
  // Inputs to orchestrator (animated)
  { id: "in1", source: "user-request", target: "orchestrator", animated: true },
  { id: "in2", source: "project-context", target: "orchestrator", animated: true },

  // Orchestrator fans to planner, prioritizer, executor (animated)
  { id: "del1", source: "orchestrator", target: "planner", animated: true },
  { id: "del2", source: "orchestrator", target: "prioritizer", animated: true },
  { id: "del3", source: "orchestrator", target: "executor", animated: true },

  // A2A peer chain: plan, prioritize, critique, execute (animated)
  { id: "a2a1", source: "planner", target: "prioritizer", animated: true },
  { id: "a2a2", source: "prioritizer", target: "critic", animated: true },
  { id: "a2a3", source: "critic", target: "executor", animated: true },

  // Executor to terminal output (animated)
  { id: "term", source: "executor", target: "delivery-plan", animated: true },

  // Executor to primary tools (animated for the heavy-use MCPs)
  { id: "tool1", source: "executor", target: "mcp-jira", animated: true },
  { id: "tool3", source: "executor", target: "mcp-slack", animated: true },

  // Executor to secondary tools (static)
  { id: "tool2", source: "executor", target: "mcp-confluence" },
  { id: "tool4", source: "executor", target: "mcp-github" },
  { id: "tool5", source: "executor", target: "mcp-calendar" },

  // Memory store: shared state across orchestrator + planning agents (static)
  { id: "mem1", source: "memory-store", target: "orchestrator" },
  { id: "mem2", source: "memory-store", target: "planner" },
  { id: "mem3", source: "memory-store", target: "prioritizer" },

  // Observability sidecar fed from executor runs (static)
  { id: "obs1", source: "executor", target: "trace-store" },
  { id: "obs2", source: "executor", target: "metrics" },
];

function MultiAgentGraphInner(): React.ReactElement {
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFitViewOnResize({ ref: wrapperRef, padding: FIT_VIEW_PADDING });

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/30"
      role="img"
      aria-label="Agentic Delivery Orchestration Platform architecture: User Request and Project Context feed an Orchestrator agent that delegates to Planner, Prioritizer, Critic, and Executor sub-agents through an A2A peer chain, Memory Store mediates shared state, the Executor invokes five MCP tools (Jira, Confluence, Slack, GitHub, Calendar) and emits a Delivery Plan with Trace Store and Metrics observability sidecars"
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

export default function MultiAgentGraphViz(): React.ReactElement {
  return (
    <ReactFlowProvider>
      <MultiAgentGraphInner />
    </ReactFlowProvider>
  );
}
