"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, Square } from "lucide-react";
import { suggestedPrompts } from "@/lib/content";
import { Message, type ChatMessage } from "./message";
import { cn } from "@/lib/utils";

const INPUT_ID = "agent-input";

interface ChatModeResponse {
  mode?: "mock" | "live";
}

function getMessageText(message: UIMessage): string {
  const parts: unknown = (message as { parts?: unknown }).parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .filter(
      (p): p is { type: string; text: string } =>
        typeof p === "object" &&
        p !== null &&
        (p as { type?: unknown }).type === "text" &&
        typeof (p as { text?: unknown }).text === "string",
    )
    .map((p) => p.text)
    .join("");
}

export function ChatPanel(): React.ReactElement {
  const [input, setInput] = useState<string>("");
  const [mode, setMode] = useState<"mock" | "live" | "unknown">("unknown");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  // ── Detect backend mode for the "demo mode" badge.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/chat", { method: "GET", cache: "no-store" })
      .then((r) => r.json() as Promise<ChatModeResponse>)
      .then((j) => {
        if (cancelled) return;
        setMode(j.mode === "live" ? "live" : "mock");
      })
      .catch(() => {
        if (!cancelled) setMode("mock");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Auto-scroll to bottom on new message / streaming.
  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const handleSend = useCallback(
    (text: string): void => {
      const trimmed = text.trim();
      if (trimmed.length === 0) return;
      void sendMessage({ text: trimmed });
      setInput("");
      // Re-focus after the form re-renders so keyboard flow continues smoothly.
      window.setTimeout(() => inputRef.current?.focus(), 0);
    },
    [sendMessage],
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    handleSend(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const isBusy = status === "submitted" || status === "streaming";
  const lastMessage: UIMessage | undefined = messages[messages.length - 1];
  const isStreamingAssistant: boolean =
    status === "streaming" && lastMessage?.role === "assistant";

  return (
    <div
      className="relative flex h-[600px] w-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/30 backdrop-blur-sm"
      role="region"
      aria-label="Live AI agent chat"
    >
      <header className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
          <span className="inline-flex h-2 w-2 rounded-full bg-[var(--success)] animate-pulse-dot" />
          Agent · online
        </div>
        {mode === "mock" && (
          <span
            className="rounded-full border border-[var(--accent)] bg-[var(--accent-muted)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]"
            title="No API key configured. Responses are deterministic."
          >
            Demo mode
          </span>
        )}
      </header>

      <div
        ref={scrollerRef}
        className="flex-1 overflow-y-auto px-4 py-5 sm:px-5"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((m, idx) => {
              if (m.role === "system") return null;
              const role: ChatMessage["role"] = m.role === "user" ? "user" : "assistant";
              const text: string = getMessageText(m);
              return (
                <Message
                  key={m.id ?? `msg-${idx}`}
                  message={{ id: m.id ?? `msg-${idx}`, role, text }}
                  streaming={
                    isStreamingAssistant && idx === messages.length - 1 && role === "assistant"
                  }
                />
              );
            })}
            {error && (
              <p
                role="alert"
                className="rounded-md border border-[var(--danger)] bg-[var(--danger)]/10 px-3 py-2 text-xs text-[var(--danger)]"
              >
                Something went wrong while reaching the agent. Try again in a moment.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-[var(--border)] bg-[var(--bg-elevated)]/40 px-4 py-3 sm:px-5">
        <SuggestedPrompts
          onSelect={(prompt) => handleSend(prompt)}
          disabled={isBusy}
        />

        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2"
        >
          <textarea
            id={INPUT_ID}
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.currentTarget.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={isBusy}
            placeholder={
              isBusy ? "Agent is thinking…" : "Ask about a project, the stack, or hiring…"
            }
            className="min-h-[40px] max-h-32 flex-1 resize-none rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-sans text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-60"
            aria-label="Message the agent"
          />
          {isBusy ? (
            <button
              type="button"
              onClick={() => stop()}
              aria-label="Stop generation"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Square size={14} aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={input.trim().length === 0}
              aria-label="Send message"
              className={cn(
                "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                input.trim().length === 0
                  ? "border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-subtle)]"
                  : "bg-[var(--accent)] text-[var(--accent-fg)] hover:-translate-y-px",
              )}
            >
              <ArrowUp size={16} aria-hidden />
            </button>
          )}
        </form>

        <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">
          Powered by NVIDIA Nemotron 3 Nano on Bedrock · Vercel AI SDK · MCP
        </p>
      </div>
    </div>
  );
}

function SuggestedPrompts({
  onSelect,
  disabled,
}: {
  onSelect: (prompt: string) => void;
  disabled: boolean;
}): React.ReactElement {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Suggested prompts">
      {suggestedPrompts.map((p) => (
        <li key={p.label}>
          <button
            type="button"
            onClick={() => onSelect(p.prompt)}
            disabled={disabled}
            className="rounded-full border border-[var(--border)] bg-transparent px-3 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-60"
          >
            {p.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

function EmptyState(): React.ReactElement {
  return (
    <div className="grid h-full place-items-center text-center">
      <div className="max-w-[36ch] space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
          Ask the agent
        </p>
        <p className="text-sm text-[var(--fg-muted)] sm:text-[15px]">
          Try one of the chips below, or ask anything about Pulkit&apos;s projects, stack, or availability.
        </p>
      </div>
    </div>
  );
}
