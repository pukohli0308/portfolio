import { ExternalLink } from "lucide-react";
import { certifications, achievements, education } from "@/lib/content";
import { Section } from "@/components/section";
import MinimalNeuralBackdrop from "@/components/decor/minimal-neural-backdrop";

export function Credentials(): React.ReactElement {
  return (
    <Section
      id="credentials"
      eyebrow="// 09 · Credentials"
      title="Verified credentials, plus a short list of wins."
      description="Every certification links to its public verification page."
      className="isolate overflow-hidden"
    >
      <MinimalNeuralBackdrop align="left" density="dense" className="absolute inset-0 -z-10" />
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-8">
          <ul className="grid gap-4 sm:grid-cols-2">
            {certifications.map((c) => (
              <li
                key={c.id}
                className="group flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/40 p-5 transition-colors hover:border-[var(--accent)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--accent)]">
                    {c.abbreviation ?? "CERT"}
                  </span>
                  <a
                    href={c.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Verify ${c.name}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--fg-subtle)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
                  >
                    <ExternalLink size={13} aria-hidden />
                  </a>
                </div>
                <p className="text-sm font-medium leading-snug text-[var(--fg)]">
                  {c.name}
                </p>
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--fg-subtle)]">
                  {c.issuer}
                </p>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 rounded-lg border border-[var(--border)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--accent)]">
              Education
            </p>
            <p className="text-sm font-medium text-[var(--fg)]">{education.degree}</p>
            <p className="font-mono text-xs text-[var(--fg-muted)]">
              {education.institution} · {education.dateRange}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
            Selected achievements
          </p>
          <ul className="flex flex-col">
            {achievements.map((a) => (
              <li
                key={a.id}
                className="flex flex-col gap-1 border-b border-[var(--border)] py-3 last:border-b-0"
              >
                <span className="text-sm font-medium text-[var(--fg)]">
                  {a.label}
                </span>
                {a.detail && (
                  <span className="text-sm text-[var(--fg-muted)]">{a.detail}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
