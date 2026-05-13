"use client";

import { useRef } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Position,
  Handle,
  type Node,
  type Edge,
  type NodeProps,
  type NodeTypes,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import { FlowStyles } from "./flow-styles";
import { useFitViewOnResize } from "./responsive-flow";

const FIT_VIEW_PADDING: number = 0.25;

/**
 * Context Retrieval is a fan-in node: specialists enter from the left,
 * SEC-style knowledge sources enter from the right, response exits the bottom.
 * Plain xyflow nodes only support one target / one source position, so this
 * tiny custom node exposes three named handles.
 */
function ContextRetrievalNode({ data }: NodeProps): React.ReactElement {
  const label: string = (data as { label: string }).label;
  return (
    <>
      <Handle
        type="target"
        position={Position.Left}
        id="from-specialists"
      />
      <Handle
        type="target"
        position={Position.Right}
        id="from-sources"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="to-response"
      />
      {label}
    </>
  );
}

const nodeTypes: NodeTypes = {
  contextRetrieval: ContextRetrievalNode,
};

const nodes: Node[] = [
  {
    id: "user",
    position: { x: 0, y: 25 },
    data: { label: "User" },
    className: "viz-node",
    style: { minWidth: 70 },
    sourcePosition: Position.Bottom,
  },
  {
    id: "session-setup",
    position: { x: 0, y: 110 },
    data: { label: "ChatGPT Enterprise" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Right,
  },

  {
    id: "mode-coach",
    position: { x: 200, y: 0 },
    data: { label: "IR Coach (Text)" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "mode-interview",
    position: { x: 200, y: 75 },
    data: { label: "Interview Sim (Voice)" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "mode-earnings",
    position: { x: 200, y: 150 },
    data: { label: "Earnings Call Sim (Voice)" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },

  {
    id: "glean-agent",
    position: { x: 430, y: 30 },
    data: { label: "Glean Agent" },
    className: "viz-node accent",
    targetPosition: Position.Left,
    sourcePosition: Position.Bottom,
  },
  {
    id: "router",
    position: { x: 430, y: 130 },
    data: { label: "Branching Router (Think)" },
    className: "viz-node",
    targetPosition: Position.Top,
    sourcePosition: Position.Right,
  },

  {
    id: "spec-question",
    position: { x: 670, y: 0 },
    data: { label: "Question Generation" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "spec-peer",
    position: { x: 670, y: 75 },
    data: { label: "Peer Analysis" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },
  {
    id: "spec-qa",
    position: { x: 670, y: 150 },
    data: { label: "Q&A Generation" },
    className: "viz-node",
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
  },

  {
    id: "context-retrieval",
    type: "contextRetrieval",
    position: { x: 870, y: 75 },
    data: { label: "Context Retrieval" },
    className: "viz-node",
  },
  {
    id: "response",
    position: { x: 870, y: 175 },
    data: { label: "Response" },
    className: "viz-node accent",
    targetPosition: Position.Top,
  },

  {
    id: "src-10kq",
    position: { x: 1090, y: -10 },
    data: { label: "10K/10Q" },
    className: "viz-node",
    style: { minWidth: 100, fontSize: 10 },
    sourcePosition: Position.Left,
  },
  {
    id: "src-8k",
    position: { x: 1090, y: 35 },
    data: { label: "Earnings 8K" },
    className: "viz-node",
    style: { minWidth: 100, fontSize: 10 },
    sourcePosition: Position.Left,
  },
  {
    id: "src-press",
    position: { x: 1090, y: 80 },
    data: { label: "Press Releases" },
    className: "viz-node",
    style: { minWidth: 100, fontSize: 10 },
    sourcePosition: Position.Left,
  },
  {
    id: "src-analyst",
    position: { x: 1090, y: 125 },
    data: { label: "Analyst Reports" },
    className: "viz-node",
    style: { minWidth: 100, fontSize: 10 },
    sourcePosition: Position.Left,
  },
  {
    id: "src-transcripts",
    position: { x: 1090, y: 170 },
    data: { label: "Call Transcripts" },
    className: "viz-node",
    style: { minWidth: 100, fontSize: 10 },
    sourcePosition: Position.Left,
  },
];

const edges: Edge[] = [
  { id: "e1", source: "user", target: "session-setup", animated: true },
  { id: "e2", source: "session-setup", target: "mode-coach", animated: true },
  { id: "e3", source: "session-setup", target: "mode-interview", animated: true },
  { id: "e4", source: "session-setup", target: "mode-earnings", animated: true },
  { id: "e5", source: "mode-coach", target: "glean-agent", animated: true },
  { id: "e6", source: "mode-interview", target: "glean-agent", animated: true },
  { id: "e7", source: "mode-earnings", target: "glean-agent", animated: true },
  { id: "e8", source: "glean-agent", target: "router", animated: true },
  { id: "e9", source: "router", target: "spec-question", animated: true },
  { id: "e10", source: "router", target: "spec-peer", animated: true },
  { id: "e11", source: "router", target: "spec-qa", animated: true },
  {
    id: "e12",
    source: "spec-question",
    target: "context-retrieval",
    targetHandle: "from-specialists",
    animated: true,
  },
  {
    id: "e13",
    source: "spec-peer",
    target: "context-retrieval",
    targetHandle: "from-specialists",
    animated: true,
  },
  {
    id: "e14",
    source: "spec-qa",
    target: "context-retrieval",
    targetHandle: "from-specialists",
    animated: true,
  },
  {
    id: "e15",
    source: "context-retrieval",
    target: "response",
    sourceHandle: "to-response",
    animated: true,
  },

  {
    id: "k1",
    source: "src-10kq",
    target: "context-retrieval",
    targetHandle: "from-sources",
  },
  {
    id: "k2",
    source: "src-8k",
    target: "context-retrieval",
    targetHandle: "from-sources",
  },
  {
    id: "k3",
    source: "src-press",
    target: "context-retrieval",
    targetHandle: "from-sources",
  },
  {
    id: "k4",
    source: "src-analyst",
    target: "context-retrieval",
    targetHandle: "from-sources",
  },
  {
    id: "k5",
    source: "src-transcripts",
    target: "context-retrieval",
    targetHandle: "from-sources",
  },
];

function RadialKnowledgeInner(): React.ReactElement {
  const wrapperRef = useRef<HTMLDivElement>(null);
  useFitViewOnResize({ ref: wrapperRef, padding: FIT_VIEW_PADDING });

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/30"
      role="img"
      aria-label="Investor Relations earnings-call simulator workflow: ChatGPT Enterprise front-door, three coaching modes (text + voice), Glean agent + branching router fanning into three specialist sub-agents (question generation, peer analysis, Q&A), context retrieval pulling from a side-column SEC filings knowledge base (10K/10Q, 8K, press releases, analyst reports, call transcripts), final JSON response."
    >
      <FlowStyles />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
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

export default function RadialKnowledgeViz(): React.ReactElement {
  return (
    <ReactFlowProvider>
      <RadialKnowledgeInner />
    </ReactFlowProvider>
  );
}
