import { Section } from "@/components/section";
import MinimalNeuralBackdrop from "@/components/decor/minimal-neural-backdrop";

interface Block {
  label: string;
  items: readonly string[];
}

const blocks: readonly Block[] = [
  {
    label: "Built with",
    items: [
      "Next.js 16 · TypeScript · Tailwind v4",
      "shadcn/ui · Motion · GSAP · Lenis",
      "React Three Fiber · Cobe · React Flow",
      "Vercel AI SDK · Amazon Bedrock · NVIDIA Nemotron 3 Nano · MCP",
    ],
  },
  {
    label: "Designed and shipped via",
    items: [
      "Cursor (Agent Composer)",
      "Claude Sonnet: pair programming + code review",
      "Local MCP server consumed by the chat agent",
      "Deployed on Vercel · Source on GitHub",
    ],
  },
];

export function Colophon(): React.ReactElement {
  return (
    <Section
      id="colophon"
      eyebrow="// 10 · Colophon"
      title="How this site was built."
      description="The portfolio itself is a working artifact: an MCP-native chat, a real React Flow architecture canvas, and a shader hero. Receipts below."
      className="isolate overflow-hidden"
    >
      <MinimalNeuralBackdrop align="right" className="absolute inset-0 -z-10" />
      <div className="grid gap-12 sm:grid-cols-2">
        {blocks.map((b) => (
          <div key={b.label} className="flex flex-col gap-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
              {b.label}
            </h3>
            <ul className="flex flex-col gap-2">
              {b.items.map((item) => (
                <li
                  key={item}
                  className="font-mono text-sm leading-relaxed text-[var(--fg-muted)]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
