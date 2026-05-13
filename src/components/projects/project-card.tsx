"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/lib/content";
import { projects } from "@/lib/content";
import { VizDispatcher } from "./viz/viz-dispatcher";
import { VizExpandTrigger } from "@/components/lead-capture/viz-expand-trigger";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
}

/**
 * Inline scroll-anchored project card. Click the title to expand bullets
 * in place (no route navigation, no modal — keeps the long-scroll promise).
 */
export function ProjectCard({ project }: ProjectCardProps): React.ReactElement {
  const [expanded, setExpanded] = useState<boolean>(false);
  const total: number = projects.length;
  const numerator: string = project.number;

  return (
    <article
      className={cn(
        "group relative grid gap-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/40 p-6 transition-colors hover:border-[var(--accent)] sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10",
      )}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] tabular">
            {numerator} / 0{total}
          </span>
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-subtle)]">
            {project.dateRange}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-balance text-xl font-medium tracking-[-0.01em] text-[var(--fg)] sm:text-2xl">
            {project.title}
          </h3>
          <p className="font-mono text-xs text-[var(--fg-subtle)]">
            {project.client} · {project.role}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
          {project.description}
        </p>

        <div
          id={`${project.id}-detail`}
          className={cn(
            "grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)]",
            expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="overflow-hidden">
            <ul className="flex flex-col gap-1.5 pt-2 text-sm text-[var(--fg-muted)]">
              {project.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="relative pl-4 before:absolute before:left-0 before:top-[0.6em] before:h-px before:w-2 before:bg-[var(--fg-subtle)]"
                >
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[var(--border)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={`${project.id}-detail`}
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-2 self-start font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          {expanded ? "Collapse details" : "Read the case study"}
          <ArrowRight
            size={11}
            className={cn(
              "transition-transform",
              expanded ? "rotate-90" : "group-hover:translate-x-0.5",
            )}
            aria-hidden
          />
        </button>
      </div>

      <div className="relative min-h-[280px] w-full lg:min-h-[360px]">
        <VizExpandTrigger vizLabel={project.title}>
          <VizDispatcher vizType={project.vizType} />
        </VizExpandTrigger>
      </div>
    </article>
  );
}
