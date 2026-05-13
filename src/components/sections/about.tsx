import { stats, personal } from "@/lib/content";
import { Section } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";
import MinimalNeuralBackdrop from "@/components/decor/minimal-neural-backdrop";

/**
 * Renders the canonical professional summary with select keywords emphasized.
 * The set of emphasis terms matches companion §5.2.
 */
function NarrativeParagraph(): React.ReactElement {
  const emphasis: readonly string[] = [
    "production-grade",
    "Fortune 500",
    "multi-agent",
    "agentic systems",
    "SOW through production handover",
    "Forward Deployed Engineer mindset",
  ];

  let text: string = personal.summary;
  type Chunk = { text: string; bold: boolean };
  const chunks: Chunk[] = [{ text, bold: false }];

  for (const term of emphasis) {
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      if (chunk.bold) continue;
      const idx = chunk.text.indexOf(term);
      if (idx === -1) continue;
      const before: Chunk = { text: chunk.text.slice(0, idx), bold: false };
      const match: Chunk = { text: term, bold: true };
      const after: Chunk = { text: chunk.text.slice(idx + term.length), bold: false };
      chunks.splice(i, 1, before, match, after);
      break;
    }
  }
  text = "";

  return (
    <p className="text-balance text-xl leading-relaxed text-[var(--fg-muted)] sm:text-2xl">
      {chunks.map((c, i) =>
        c.bold ? (
          <strong key={i} className="font-medium text-[var(--fg)]">
            {c.text}
          </strong>
        ) : (
          <span key={i}>{c.text}</span>
        ),
      )}
    </p>
  );
}

export function About(): React.ReactElement {
  return (
    <Section
      id="about"
      eyebrow="// 02 · About"
      title="Forward-deployed AI engineering, end to end."
      description="I sit between US-based management consultants and the engineering keyboard: scoping, building, and handing over production systems for Fortune 500 clients."
      className="isolate overflow-hidden"
    >
      <MinimalNeuralBackdrop align="right" className="absolute inset-0 -z-10" />
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Reveal>
          <NarrativeParagraph />
        </Reveal>

        <Reveal delay={120}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
            {stats.map((s) => (
              <li
                key={s.label}
                className="group flex flex-col gap-1 rounded-lg border border-[var(--border)] bg-transparent p-4 transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-muted)]"
              >
                <span className="font-mono text-4xl font-medium tabular text-[var(--fg)] sm:text-5xl">
                  {s.value}
                </span>
                <span className="text-xs leading-tight text-[var(--fg-subtle)]">
                  {s.label}
                </span>
                {s.caption && (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]/80">
                    {s.caption}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
