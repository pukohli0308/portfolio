/**
 * Shared React Flow styles applied via a CSS-in-component pattern.
 * React Flow's default stylesheet (`@xyflow/react/dist/style.css`) is
 * neutral; this layer tones it to match our design tokens.
 */
export function FlowStyles(): React.ReactElement {
  return (
    <style>{`
      .react-flow {
        background-color: transparent;
      }
      .react-flow__node {
        font-family: var(--font-sans);
      }
      .react-flow__node.viz-node {
        background-color: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: 8px;
        color: var(--fg);
        padding: 8px 12px;
        font-size: 11px;
        font-weight: 500;
        line-height: 1.2;
        min-width: 110px;
        text-align: center;
        box-shadow: none;
      }
      .react-flow__node.viz-node.accent {
        background-color: var(--accent-muted);
        border-color: var(--accent);
        color: var(--fg);
      }
      .react-flow__node.viz-node.cluster {
        background-color: transparent;
        border-style: dashed;
        color: var(--fg-subtle);
        font-family: var(--font-mono);
        font-size: 9px;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        text-align: left;
        padding: 10px;
      }
      .react-flow__edge-path {
        stroke: var(--fg-subtle);
        stroke-width: 1.25;
      }
      .react-flow__edge.animated .react-flow__edge-path {
        stroke: var(--accent);
        stroke-dasharray: 5;
        animation: dashdraw 1.2s linear infinite;
      }
      .react-flow__edge-text {
        font-family: var(--font-mono);
        font-size: 9px;
        fill: var(--fg-subtle);
      }
      .react-flow__edge-textbg {
        fill: var(--bg);
      }
      .react-flow__handle {
        background-color: var(--fg-subtle);
        width: 5px;
        height: 5px;
        border: none;
      }
      .react-flow__controls {
        border: 1px solid var(--border);
        border-radius: 6px;
        background-color: var(--bg-elevated);
        box-shadow: none;
      }
      .react-flow__controls button {
        background-color: transparent;
        border-bottom: 1px solid var(--border);
        color: var(--fg-muted);
      }
      .react-flow__controls button:hover {
        background-color: var(--bg-subtle);
        color: var(--fg);
      }
      .react-flow__controls button:last-child {
        border-bottom: none;
      }
      .react-flow__attribution {
        display: none;
      }
      @keyframes dashdraw {
        to { stroke-dashoffset: -10; }
      }
    `}</style>
  );
}
