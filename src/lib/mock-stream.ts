/**
 * src/lib/mock-stream.ts
 *
 * Deterministic AI-SDK v6 UI message stream. Keyed off the last user message,
 * routes to one of several canned answers pulled from `content.ts` so the
 * "demo mode" UX is genuinely useful (and accurate) without needing AWS
 * credentials for the live (Bedrock + Nemotron 3 Nano) backend.
 *
 * Wire format reference:
 *   https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol
 *
 * Required protocol header: `x-vercel-ai-ui-message-stream: v1`.
 *
 * Sequence emitted for each response (SSE events, each on its own `data:` line
 * separated by `\n\n`):
 *   1. {type:"start", messageId}
 *   2. {type:"start-step"}
 *   3. {type:"text-start", id}
 *   4. {type:"text-delta", id, delta} × N
 *   5. {type:"text-end", id}
 *   6. {type:"finish-step"}
 *   7. {type:"finish"}
 *   8. [DONE]
 */

import {
  getProjectById,
  availability,
  skills,
  personal,
} from "./content";

// ─────────────────────────────────────────────────────────────────────────────
//  Message extraction
// ─────────────────────────────────────────────────────────────────────────────

interface UIMessagePart {
  type?: string;
  text?: string;
}

interface UIMessageLike {
  role?: string;
  content?: unknown;
  parts?: UIMessagePart[];
}

/**
 * Extract plain text from the last user message. The AI SDK v6 UI message
 * shape uses `parts: [{ type: 'text', text: '...' }]` but we also handle
 * legacy `content` strings for resilience.
 */
export function extractLastUserText(messages: unknown[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i] as UIMessageLike;
    if (m?.role !== "user") continue;
    if (Array.isArray(m.parts)) {
      const text = m.parts
        .filter((p) => p?.type === "text" && typeof p.text === "string")
        .map((p) => p.text)
        .join("\n")
        .trim();
      if (text.length > 0) return text;
    }
    if (typeof m.content === "string" && m.content.trim().length > 0) {
      return m.content.trim();
    }
  }
  return "";
}

// ─────────────────────────────────────────────────────────────────────────────
//  Canned answers — all factually grounded in content.ts
// ─────────────────────────────────────────────────────────────────────────────

function formatProjectAnswer(
  projectId:
    | "ai-foundation-platform"
    | "knowledge-ai-voice-ir"
    | "eu-ai-act-accelerator"
    | "cross-border-invoice-mcp"
    | "agentic-delivery-orchestration",
): string {
  const p = getProjectById(projectId);
  if (!p) return "I don't have that project on record.";
  const headline = `**${p.title}**: ${p.client} (${p.dateRange}).`;
  const bullets = p.bullets.slice(0, 3).map((b) => `- ${b}`).join("\n");
  return `${headline}\n\n${p.oneLiner}\n\n${bullets}\n\nMore in [Projects](#projects).`;
}

function energyAnswer(): string {
  return formatProjectAnswer("ai-foundation-platform");
}

function mcpAnswer(): string {
  return `Pulkit's strongest MCP work is the [Cross-Border Invoice Intelligence](#projects) engagement. He built three composable MCP servers (extraction, translation, image-scan) that an agent loop calls end-to-end for cross-border financial workflows. He also shipped MCP-based Jira and team-collaboration tool use inside the firm-wide Agentic Delivery Orchestration Platform.\n\nIf you want the contract-level details (transport, tool schema design, observability), email is the fastest path: ${personal.email}.`;
}

function availabilityAnswer(): string {
  return `${availability.status}.\n\n- **Work mode:** ${availability.workMode.join(" · ")}\n- **Notice:** ${availability.noticePeriod}\n- **Timezone:** ${availability.timezoneOffset}\n- **Response:** ${availability.responseTime}\n\nBest contact: \`${personal.email}\` · [LinkedIn](${personal.linkedin}).`;
}

function skillsAnswer(): string {
  const groups = skills
    .map((g) => `**${g.label}**\n${g.items.slice(0, 8).join(" · ")}`)
    .join("\n\n");
  return `Stack across the production work:\n\n${groups}\n\nFull set in the [Skills](#skills) section.`;
}

function defaultAnswer(): string {
  return `I'm the assistant on ${personal.name}'s portfolio. I can answer questions about his five featured projects (\`AI Foundation Platform\`, \`Knowledge AI + Voice IR\`, \`EU AI Act Accelerator\`, \`Cross-Border Invoice MCP\`, \`Agentic Delivery Orchestration\`), his stack, and his availability for FDE / Staff AI roles.\n\n_Demo mode_: this site is currently using a deterministic mock backend. The live agent (NVIDIA Nemotron 3 Nano on Bedrock) activates once AWS credentials are wired up in production.`;
}

/**
 * Keyword routing — small but specific. Order matters: most specific first.
 */
function pickAnswer(prompt: string): string {
  const p = prompt.toLowerCase();

  if (/\benerg(y|ies)\b|oil|gas|eks|kubernetes|n8n|openwebui|dify|foundation/.test(p)) {
    return energyAnswer();
  }
  if (/\bmcp\b|model context protocol|invoice|translation|cross.?border/.test(p)) {
    return mcpAnswer();
  }
  if (/avail|hir(e|ing)|\bfde\b|forward deployed|notice|relocat|join/.test(p)) {
    return availabilityAnswer();
  }
  if (/stack|tools?|technolog|skill|framework/.test(p)) {
    return skillsAnswer();
  }

  return defaultAnswer();
}

// ─────────────────────────────────────────────────────────────────────────────
//  SSE stream construction
// ─────────────────────────────────────────────────────────────────────────────

function sseEvent(payload: Record<string, unknown> | string): string {
  if (typeof payload === "string") return `data: ${payload}\n\n`;
  return `data: ${JSON.stringify(payload)}\n\n`;
}

function chunkText(text: string, wordsPerChunk: number = 5): string[] {
  const words = text.split(/(\s+)/); // keep whitespace tokens to preserve formatting
  const chunks: string[] = [];
  let buf = "";
  let wordCount = 0;
  for (const token of words) {
    buf += token;
    if (token.trim().length > 0) {
      wordCount += 1;
      if (wordCount >= wordsPerChunk) {
        chunks.push(buf);
        buf = "";
        wordCount = 0;
      }
    }
  }
  if (buf.length > 0) chunks.push(buf);
  return chunks;
}

function randomId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`;
}

const CHUNK_INTERVAL_MS = 30;

/**
 * Build a streaming Response that emits the SSE events the AI SDK v6
 * `useChat` hook expects for a single assistant text message.
 */
export function buildMockResponse(userText: string): Response {
  const messageId: string = randomId("msg");
  const textId: string = randomId("text");
  const answer: string = pickAnswer(userText);
  const chunks: string[] = chunkText(answer);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enqueue = (s: string): void => {
        controller.enqueue(encoder.encode(s));
      };

      enqueue(sseEvent({ type: "start", messageId }));
      enqueue(sseEvent({ type: "start-step" }));
      enqueue(sseEvent({ type: "text-start", id: textId }));

      for (const chunk of chunks) {
        await new Promise<void>((r) => setTimeout(r, CHUNK_INTERVAL_MS));
        enqueue(
          sseEvent({ type: "text-delta", id: textId, delta: chunk }),
        );
      }

      enqueue(sseEvent({ type: "text-end", id: textId }));
      enqueue(sseEvent({ type: "finish-step" }));
      enqueue(sseEvent({ type: "finish" }));
      enqueue(sseEvent("[DONE]"));
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "x-vercel-ai-ui-message-stream": "v1",
    },
  });
}
