"use client";

import { ArrowRight } from "lucide-react";

const AGENT_INPUT_ID = "agent-input";

/**
 * Primary CTA: scrolls to the agent section and focuses its input.
 * The chat panel exposes its input via id="agent-input" — see
 * `components/chat/chat-panel.tsx`.
 */
export function TalkToAgentButton(): React.ReactElement {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>): void => {
    e.preventDefault();
    const target = document.getElementById("agent");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.setTimeout(() => {
      const input = document.getElementById(AGENT_INPUT_ID);
      if (input && input instanceof HTMLElement) {
        input.focus({ preventScroll: true });
      }
    }, 650);
  };

  return (
    <a
      href="#agent"
      onClick={handleClick}
      className="group inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-fg)] transition-transform hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      Talk to my agent
      <ArrowRight
        size={14}
        className="transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </a>
  );
}
