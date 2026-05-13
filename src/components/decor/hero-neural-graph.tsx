/**
 * Hero neural graph — multi-agent architecture sketch layered behind the
 * hero on the right side at lg+. Pure SVG, server-rendered, no JS, no deps.
 *
 * Twelve nodes from the agentic stack Pulkit actually builds with:
 *   User → Orchestrator → (Planner / Researcher / Executor) → LLM,
 *   each agent reaching Memory / Vector for state, MCP for tools (Jira,
 *   Glean), and Observability for traces.
 *
 * Three nodes are highlighted in the accent color with a soft glow because
 * they're the load-bearing pieces of any agentic system: the Orchestrator,
 * the LLM, and the MCP tool registry. The rest stay in muted foreground.
 *
 * Edges are styled by interaction kind so the eye can read four overlapping
 * patterns at a glance:
 *   - flow   — primary task routing
 *   - a2a    — peer-to-peer collaboration between agents
 *   - tool   — MCP-mediated tool calls
 *   - mem    — read/write to memory or vector store
 *
 * `dash-flow` and `node-pulse` (globals.css) animate the dashes and circles
 * respectively, both fall back gracefully under `prefers-reduced-motion`.
 */

type EdgeKind = "flow" | "a2a" | "tool" | "mem";

interface GraphNode {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly highlight: boolean;
}

interface GraphEdge {
  readonly a: string;
  readonly b: string;
  readonly k: EdgeKind;
}

const NODES: readonly GraphNode[] = [
  { id: "user",     label: "User",         x:  60, y:  60, size: 3.5, highlight: false },
  { id: "orch",     label: "Orchestrator", x: 270, y:  95, size: 5.5, highlight: true  },
  { id: "llm",      label: "LLM",          x: 490, y:  70, size: 5.5, highlight: true  },
  { id: "planner",  label: "Planner",      x: 110, y: 200, size: 4.0, highlight: false },
  { id: "research", label: "Researcher",   x: 290, y: 240, size: 4.0, highlight: false },
  { id: "executor", label: "Executor",     x: 470, y: 210, size: 4.0, highlight: false },
  { id: "memory",   label: "Memory",       x:  70, y: 340, size: 3.5, highlight: false },
  { id: "vector",   label: "Vector",       x: 200, y: 400, size: 3.5, highlight: false },
  { id: "mcp",      label: "MCP",          x: 350, y: 400, size: 5.0, highlight: true  },
  { id: "jira",     label: "Jira",         x: 490, y: 370, size: 3.5, highlight: false },
  { id: "glean",    label: "Glean",        x: 430, y: 510, size: 3.5, highlight: false },
  { id: "obsv",     label: "Observ.",      x: 140, y: 510, size: 3.5, highlight: false },
] as const;

const EDGES: readonly GraphEdge[] = [
  { a: "user",     b: "orch",     k: "flow" },
  { a: "orch",     b: "planner",  k: "flow" },
  { a: "orch",     b: "research", k: "flow" },
  { a: "orch",     b: "executor", k: "flow" },
  { a: "orch",     b: "llm",      k: "flow" },
  { a: "planner",  b: "research", k: "a2a" },
  { a: "research", b: "executor", k: "a2a" },
  { a: "planner",  b: "executor", k: "a2a" },
  { a: "planner",  b: "llm",      k: "a2a" },
  { a: "executor", b: "llm",      k: "a2a" },
  { a: "planner",  b: "memory",   k: "mem" },
  { a: "research", b: "vector",   k: "mem" },
  { a: "executor", b: "mcp",      k: "tool" },
  { a: "research", b: "mcp",      k: "tool" },
  { a: "mcp",      b: "jira",     k: "tool" },
  { a: "mcp",      b: "glean",    k: "tool" },
  { a: "orch",     b: "obsv",     k: "mem" },
] as const;

const EDGE_STYLE: Readonly<
  Record<EdgeKind, { dashArray: string; opacity: number; width: number }>
> = {
  flow: { dashArray: "5 4", opacity: 0.75, width: 1.0 },
  a2a:  { dashArray: "2 5", opacity: 0.55, width: 0.85 },
  tool: { dashArray: "3 4", opacity: 0.65, width: 0.9 },
  mem:  { dashArray: "1 5", opacity: 0.45, width: 0.7 },
};

const NODE_MAP: Readonly<Record<string, GraphNode>> = Object.fromEntries(
  NODES.map((n) => [n.id, n]),
);

const HIGHLIGHT_IDS: ReadonlySet<string> = new Set(
  NODES.filter((n) => n.highlight).map((n) => n.id),
);

const RIGHT_EDGE_X = 420;

export function HeroNeuralGraph(): React.ReactElement {
  return (
    <svg
      viewBox="0 0 560 580"
      aria-hidden
      className="h-full w-full text-[var(--fg-muted)]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <filter
          id="hero-node-glow"
          x="-200%"
          y="-200%"
          width="500%"
          height="500%"
        >
          <feGaussianBlur stdDeviation="5.5" result="blur1" />
          <feGaussianBlur stdDeviation="2" result="blur2" in="SourceGraphic" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {EDGES.map(({ a, b, k }, idx) => {
        const from: GraphNode = NODE_MAP[a];
        const to: GraphNode = NODE_MAP[b];
        const style = EDGE_STYLE[k];
        const touchesAccent: boolean =
          HIGHLIGHT_IDS.has(a) || HIGHLIGHT_IDS.has(b);
        return (
          <line
            key={`${a}-${b}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={touchesAccent ? "var(--accent)" : "currentColor"}
            strokeWidth={touchesAccent ? style.width * 1.3 : style.width}
            strokeOpacity={touchesAccent ? Math.min(1, style.opacity * 1.2) : style.opacity * 0.7}
            strokeDasharray={style.dashArray}
            style={{
              animation: `dash-flow ${14 + (idx % 5)}s linear ${idx * 280}ms infinite`,
            }}
          />
        );
      })}

      {NODES.map((node, idx) => {
        const labelOnLeft: boolean = node.x > RIGHT_EDGE_X;
        const isAccent: boolean = node.highlight;
        return (
          <g key={node.id}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.size}
              fill={isAccent ? "var(--accent)" : "currentColor"}
              opacity={isAccent ? 1 : 0.7}
              filter={isAccent ? "url(#hero-node-glow)" : undefined}
              style={{
                transformBox: "fill-box",
                transformOrigin: "center",
                animation: `node-pulse ${3.6 + (idx % 4) * 0.4}s ease-in-out ${idx * 240}ms infinite`,
              }}
            />
            <text
              x={labelOnLeft ? node.x - 10 : node.x + 10}
              y={node.y + 4}
              fontSize={isAccent ? 10.5 : 9.5}
              fontFamily="var(--font-mono)"
              fill={isAccent ? "var(--accent)" : "currentColor"}
              opacity={isAccent ? 0.95 : 0.6}
              letterSpacing={0.4}
              textAnchor={labelOnLeft ? "end" : "start"}
              fontWeight={isAccent ? 600 : 400}
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
