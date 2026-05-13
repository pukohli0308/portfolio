"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Section } from "@/components/section";

const ChatPanel = dynamic(
  () => import("@/components/chat/chat-panel").then((m) => m.ChatPanel),
  {
    ssr: false,
    loading: () => <ChatPanelSkeleton />,
  },
);

function ChatPanelSkeleton(): React.ReactElement {
  return (
    <div
      role="status"
      aria-label="Loading agent panel"
      className="relative flex h-[600px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/30"
    >
      <div className="flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--fg-subtle)]">
        <span className="inline-flex h-2 w-2 animate-pulse-dot rounded-full bg-[var(--accent)]" />
        loading agent
      </div>
    </div>
  );
}

export function AgentDemo(): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<boolean>(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "500px 0px 500px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Section
      id="agent"
      eyebrow="// 03 · Agent"
      title="Ask the agent."
      description="This chat is powered by NVIDIA Nemotron 3 Nano on Bedrock via the Vercel AI SDK and answers from a structured knowledge base about Pulkit's projects, stack, and availability. Try: What did you build for the energy client?"
    >
      <div ref={ref} className="min-h-[600px]">
        {active ? <ChatPanel /> : <ChatPanelSkeleton />}
      </div>
    </Section>
  );
}
