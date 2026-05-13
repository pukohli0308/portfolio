import { skills, marqueeSkills } from "@/lib/content";
import { Section } from "@/components/section";
import { Marquee } from "@/components/motion/marquee";
import MinimalNeuralBackdrop from "@/components/decor/minimal-neural-backdrop";

/**
 * Three columns of skills as mono pills, plus a marquee strip of the
 * highest-signal frameworks. No logos — companion §5.7 is explicit on this.
 */
export function Skills(): React.ReactElement {
  return (
    <Section
      id="skills"
      eyebrow="// 07 · Skills"
      title="Stack I ship with, end to end."
      description="Generative AI in the foreground; cloud, DevOps, and a foundation in data science underneath. Mono-font pills, no logos."
      className="isolate overflow-hidden"
    >
      <MinimalNeuralBackdrop align="full" className="absolute inset-0 -z-10" />
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((group) => (
          <div key={group.id} className="flex flex-col gap-5">
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
              {group.label}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-[var(--border)] bg-transparent px-3 py-1 font-mono text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--fg)] hover:text-[var(--fg)]"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-16 border-y border-[var(--border)] py-6">
        <Marquee items={marqueeSkills} speedSec={50} />
      </div>
    </Section>
  );
}
