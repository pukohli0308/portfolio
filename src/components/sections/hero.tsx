import { ArrowRight, CalendarDays } from "lucide-react";
import { personal } from "@/lib/content";
import { Magnetic } from "@/components/motion/magnetic";
import { StatusChip } from "@/components/sections/status-chip";
import { TalkToAgentButton } from "@/components/sections/talk-to-agent-button";
import { HeroShaderMount } from "@/components/3d/hero-shader-mount";
import { HeroNeuralGraph } from "@/components/decor/hero-neural-graph";

/**
 * Hero — companion §5.1.
 *
 * Server-rendered for fast LCP. The word-by-word reveal animation is driven
 * by a tiny CSS-only mechanism: each word is a span with a stagger delay
 * variable consumed by the `animate-reveal-up` keyframe. No JS required.
 *
 * The R3F shader background is mounted in Phase 4; for now we render the
 * CSS dotted-grid texture as a placeholder.
 */
export function Hero(): React.ReactElement {
  const words: string[] = personal.headline.split(" ");

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-svh items-end overflow-hidden pb-24 pt-32 sm:items-center sm:pb-32"
      aria-labelledby="hero-heading"
    >
      <div aria-hidden className="hero-grid-bg absolute inset-0 -z-20" />
      <HeroShaderMount />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[2%] top-[15%] bottom-[6%] -z-10 w-[78%] max-w-[640px] opacity-[0.22] [animation:reveal-up_1200ms_var(--ease-out-expo)_700ms_both] sm:top-[20%] sm:w-[60%] sm:opacity-[0.38] lg:top-[22%] lg:bottom-[8%] lg:w-[46%] lg:opacity-[0.62] dark:opacity-[0.38] sm:dark:opacity-[0.6] lg:dark:opacity-[0.95]"
      >
        <HeroNeuralGraph />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_40%_at_50%_120%,_var(--accent-muted),transparent_70%)]"
      />

      <div className="container-wide relative">
        <div className="flex flex-col gap-8 lg:max-w-[80%]">
          <p
            className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] opacity-0 [animation:reveal-up_700ms_var(--ease-out-expo)_forwards]"
            style={{ animationDelay: "0ms" }}
          >
            {personal.eyebrow}
          </p>

          <h1
            id="hero-heading"
            className="font-sans font-medium tracking-[-0.04em] text-[var(--fg-muted)] dark:text-[var(--fg)]"
            style={{ fontSize: "clamp(2.25rem, 6.4vw, 5.25rem)", lineHeight: 1.04 }}
          >
            <span className="sr-only">{personal.headline}</span>
            <span aria-hidden className="flex flex-wrap gap-x-[0.32em] gap-y-2">
              {words.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="inline-block overflow-hidden align-bottom"
                >
                  <span
                    className="inline-block [animation:reveal-word_900ms_var(--ease-out-expo)_both]"
                    style={{ animationDelay: `${200 + idx * 60}ms` }}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </span>
          </h1>

          <p
            className="max-w-[44ch] text-base leading-relaxed text-[var(--fg-muted)] opacity-0 [animation:reveal-up_700ms_var(--ease-out-expo)_forwards] sm:text-lg"
            style={{ animationDelay: `${200 + words.length * 60 + 120}ms` }}
          >
            {personal.subheadline}
          </p>

          <div
            className="flex flex-wrap items-center gap-4 opacity-0 [animation:reveal-up_700ms_var(--ease-out-expo)_forwards]"
            style={{ animationDelay: `${200 + words.length * 60 + 240}ms` }}
          >
            <Magnetic>
              <TalkToAgentButton />
            </Magnetic>
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-transparent px-5 py-2.5 text-sm text-[var(--fg)] transition-colors hover:border-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              View projects
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </a>
          </div>
        </div>
      </div>

      <StatusChip className="absolute left-6 top-20 lg:hidden" />

      <div
        className="absolute left-6 top-20 hidden opacity-0 [animation:reveal-up_700ms_var(--ease-out-expo)_forwards] lg:block lg:left-10"
        style={{ animationDelay: `${200 + words.length * 60 + 360}ms` }}
      >
        <StatusChip />
      </div>

      <div
        className="absolute right-6 top-20 hidden opacity-0 [animation:reveal-up_700ms_var(--ease-out-expo)_forwards] lg:block lg:right-10"
        style={{ animationDelay: `${200 + words.length * 60 + 480}ms` }}
      >
        <a
          href={personal.calendarUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-muted)] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[color-mix(in_oklch,var(--accent)_18%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          aria-label="Book a call with Pulkit on Calendly"
        >
          <CalendarDays size={14} aria-hidden />
          Book a call
          <ArrowRight
            size={13}
            className="transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </a>
      </div>
    </section>
  );
}
