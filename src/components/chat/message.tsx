"use client";

import { cn } from "@/lib/utils";
import { Markdown } from "./markdown";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
}

interface MessageProps {
  message: ChatMessage;
  streaming?: boolean;
}

export function Message({
  message,
  streaming,
}: MessageProps): React.ReactElement {
  const isUser = message.role === "user";
  return (
    <div
      className={cn(
        "flex w-full gap-3",
        isUser ? "justify-end" : "justify-start",
      )}
      role={isUser ? "log" : "log"}
    >
      <div
        className={cn(
          "max-w-[88%] rounded-2xl px-4 py-3",
          isUser
            ? "bg-[var(--accent-muted)] text-[var(--fg)] rounded-br-md"
            : "border border-[var(--border)] bg-[var(--bg-elevated)]/70 rounded-bl-md",
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {message.text}
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <Markdown>{message.text}</Markdown>
            {streaming && (
              <span
                aria-hidden
                className="ml-0.5 inline-block h-3 w-1 translate-y-0.5 animate-caret-blink bg-[var(--accent)]"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
