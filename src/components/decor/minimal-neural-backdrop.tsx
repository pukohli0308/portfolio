/**
 * Minimal neural backdrop. A faint decorative wireframe meant to live in
 * the negative space behind a section. Companion to (but visually the
 * opposite of) `hero-neural-graph.tsx`: no accent color, no glow, no
 * animation, no labels. Just barely-there geometry that reads as texture.
 *
 * Pure SVG. Server-renderable. No state, no effects, no deps. Node and
 * edge coordinates are hand-authored module-level consts so SSR and
 * client output match exactly.
 *
 * Color discipline (hard).
 *   Strokes use `var(--border)` only.
 *   Node fills use `var(--bg-elevated)` so nodes read as small open rings
 *   rather than solid dots.
 *   No `var(--accent)` anywhere. No filters, no halos, no animation.
 *
 * Alignment shifts the network within the viewBox via a `<g>` transform
 * rather than relying on `preserveAspectRatio` X-anchoring, since
 * container width often becomes the scaling constraint and nullifies
 * xMin/xMid/xMax behavior.
 */

import { cn } from "@/lib/utils";

export interface MinimalNeuralBackdropProps {
  readonly className?: string;
  readonly density?: "sparse" | "dense";
  readonly align?: "left" | "right" | "full";
}

interface BackdropNode {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

interface BackdropEdge {
  readonly a: number;
  readonly b: number;
}

const VIEW_W: number = 800;
const VIEW_H: number = 600;

const SPARSE_NODES: readonly BackdropNode[] = [
  { x:  90, y:  80, r: 3 },
  { x: 220, y: 140, r: 4 },
  { x: 370, y: 100, r: 3 },
  { x: 510, y: 180, r: 4 },
  { x: 660, y: 110, r: 3 },
  { x: 150, y: 270, r: 3 },
  { x: 300, y: 250, r: 4 },
  { x: 440, y: 320, r: 3 },
  { x: 590, y: 290, r: 4 },
  { x: 720, y: 240, r: 3 },
  { x: 110, y: 440, r: 3 },
  { x: 260, y: 410, r: 4 },
  { x: 400, y: 470, r: 3 },
  { x: 550, y: 430, r: 4 },
  { x: 680, y: 500, r: 3 },
  { x: 340, y: 540, r: 3 },
];

const SPARSE_EDGES: readonly BackdropEdge[] = [
  { a: 0,  b: 1  },
  { a: 1,  b: 2  },
  { a: 2,  b: 3  },
  { a: 3,  b: 4  },
  { a: 1,  b: 5  },
  { a: 5,  b: 6  },
  { a: 6,  b: 2  },
  { a: 6,  b: 7  },
  { a: 3,  b: 7  },
  { a: 7,  b: 8  },
  { a: 8,  b: 4  },
  { a: 8,  b: 9  },
  { a: 5,  b: 10 },
  { a: 10, b: 11 },
  { a: 11, b: 6  },
  { a: 11, b: 12 },
  { a: 12, b: 7  },
  { a: 12, b: 13 },
  { a: 13, b: 8  },
  { a: 13, b: 14 },
  { a: 12, b: 15 },
];

const DENSE_NODES: readonly BackdropNode[] = [
  { x:  70, y:  60, r: 3 },
  { x: 180, y: 110, r: 4 },
  { x: 310, y:  80, r: 3 },
  { x: 430, y: 130, r: 4 },
  { x: 560, y:  90, r: 3 },
  { x: 690, y: 150, r: 4 },
  { x: 120, y: 220, r: 3 },
  { x: 250, y: 250, r: 4 },
  { x: 380, y: 220, r: 3 },
  { x: 510, y: 270, r: 4 },
  { x: 640, y: 240, r: 3 },
  { x:  80, y: 380, r: 3 },
  { x: 200, y: 360, r: 4 },
  { x: 330, y: 400, r: 3 },
  { x: 470, y: 380, r: 4 },
  { x: 600, y: 410, r: 3 },
  { x: 720, y: 360, r: 3 },
  { x: 160, y: 510, r: 3 },
  { x: 290, y: 540, r: 3 },
  { x: 440, y: 500, r: 4 },
  { x: 580, y: 540, r: 3 },
];

const DENSE_EDGES: readonly BackdropEdge[] = [
  { a: 0,  b: 1  },
  { a: 1,  b: 2  },
  { a: 2,  b: 3  },
  { a: 3,  b: 4  },
  { a: 4,  b: 5  },
  { a: 1,  b: 6  },
  { a: 1,  b: 7  },
  { a: 2,  b: 8  },
  { a: 8,  b: 3  },
  { a: 3,  b: 9  },
  { a: 4,  b: 10 },
  { a: 6,  b: 7  },
  { a: 9,  b: 10 },
  { a: 6,  b: 11 },
  { a: 7,  b: 12 },
  { a: 12, b: 8  },
  { a: 8,  b: 13 },
  { a: 13, b: 14 },
  { a: 14, b: 15 },
  { a: 15, b: 10 },
  { a: 11, b: 12 },
  { a: 13, b: 17 },
  { a: 13, b: 18 },
  { a: 18, b: 19 },
  { a: 19, b: 20 },
  { a: 20, b: 15 },
  { a: 5,  b: 16 },
];

const NODES_BY_DENSITY: Readonly<Record<"sparse" | "dense", readonly BackdropNode[]>> = {
  sparse: SPARSE_NODES,
  dense:  DENSE_NODES,
};

const EDGES_BY_DENSITY: Readonly<Record<"sparse" | "dense", readonly BackdropEdge[]>> = {
  sparse: SPARSE_EDGES,
  dense:  DENSE_EDGES,
};

/**
 * Horizontal shift (in viewBox units) for each align value. Using a
 * transform rather than `preserveAspectRatio` X-anchoring guarantees the
 * shift takes effect even when the container's aspect makes width the
 * scaling constraint, which would otherwise null out xMin, xMid, xMax.
 */
const ALIGN_TO_TRANSLATE_X: Readonly<Record<"left" | "right" | "full", number>> = {
  left:  -150,
  right:  150,
  full:    0,
};

export default function MinimalNeuralBackdrop({
  className,
  density = "sparse",
  align = "full",
}: MinimalNeuralBackdropProps): React.ReactElement {
  const nodes: readonly BackdropNode[] = NODES_BY_DENSITY[density];
  const edges: readonly BackdropEdge[] = EDGES_BY_DENSITY[density];
  const dx: number = ALIGN_TO_TRANSLATE_X[align];

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
        className="h-full w-full opacity-[0.18] dark:opacity-[0.28]"
      >
        <g transform={`translate(${dx}, 0)`}>
          <g stroke="var(--border)" strokeWidth={1} fill="none">
            {edges.map(({ a, b }) => {
              const from: BackdropNode = nodes[a];
              const to: BackdropNode = nodes[b];
              return (
                <line
                  key={`e-${a}-${b}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                />
              );
            })}
          </g>
          <g stroke="var(--border)" strokeWidth={1} fill="var(--bg-elevated)">
            {nodes.map((node, idx) => (
              <circle
                key={`n-${idx}`}
                cx={node.x}
                cy={node.y}
                r={node.r}
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
