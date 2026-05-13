/**
 * src/app/api/chat/route.ts
 *
 * Streaming chat endpoint for the portfolio agent.
 *
 * Two backends, selected via the `CHAT_BACKEND` env var:
 *   - `mock`  (default) — deterministic, AI-SDK v6-compatible UI message
 *               stream, no external API call. Used in dev + before AWS
 *               credentials are configured in production.
 *   - `live`  — proxy to the configured upstream provider (currently
 *               Amazon Bedrock running NVIDIA Nemotron 3 Nano) via the
 *               Vercel AI SDK with the tool definitions in `lib/tools.ts`.
 *
 * Both modes return the SAME `Response` shape — the chat panel using
 * `useChat` from `@ai-sdk/react` works identically in either mode.
 *
 * Runtime: Edge.
 *   The `@ai-sdk/amazon-bedrock` provider does its own SigV4 signing via
 *   the Web Crypto API (no `aws-sdk` dependency since vercel/ai#4582), so
 *   it is edge-compatible. If AWS ever changes that, switch to `nodejs`.
 *
 * Tool calling on Nemotron 3 Nano:
 *   NVIDIA Nemotron 3 Nano is an open-weights 30B-MoE model that AWS
 *   and NVIDIA ship explicitly for agentic / tool-calling workloads
 *   (per the AWS announcement: "leading accuracy on coding, scientific
 *   reasoning, math, tool calling, instruction following, and chat").
 *   It supports the Bedrock Converse API including streaming + tool
 *   use, unlike Meta Llama 3.3 (no tools in stream) and OpenAI gpt-oss
 *   (truncated tool-input JSON in stream). The multi-step loop below
 *   (capped via `stopWhen` at 5 steps) lets it chain
 *   `listProjects → getProjectDetails → respond` within a single turn.
 */

import { bedrock } from "@ai-sdk/amazon-bedrock";
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";

import { SYSTEM_PROMPT } from "@/lib/system-prompt";
import { tools } from "@/lib/tools";
import { rateLimit } from "@/lib/rate-limit";
import {
  buildMockResponse,
  extractLastUserText,
} from "@/lib/mock-stream";

export const runtime = "edge";
export const maxDuration = 30;

// Default Bedrock model ID. Nemotron 3 Nano is fully managed serverless
// on Bedrock — no inference-profile prefix required. Override via
// `BEDROCK_MODEL_ID` (e.g. `us.amazon.nova-pro-v1:0` as a fallback if
// Nemotron isn't yet enabled in your account).
const MODEL_ID: string =
  process.env.BEDROCK_MODEL_ID ?? "nvidia.nemotron-nano-3-30b";

function backendMode(): "mock" | "live" {
  return process.env.CHAT_BACKEND === "live" ? "live" : "mock";
}

export async function POST(req: Request): Promise<Response> {
  // ── Rate limit by IP (best-effort; edge sees the real client IP via this header)
  const identifier: string =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "anonymous";

  const limit = rateLimit(identifier);
  if (!limit.success) {
    const retryAfterSec: number = Math.max(
      1,
      Math.ceil((limit.resetAtMs - Date.now()) / 1000),
    );
    return new Response(
      JSON.stringify({
        error: "Slow down. Too many messages in a short window.",
        retryAfterSec,
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(retryAfterSec),
        },
      },
    );
  }

  // ── Parse request body
  let body: { messages?: unknown };
  try {
    body = (await req.json()) as { messages?: unknown };
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { messages } = body;
  if (!Array.isArray(messages)) {
    return new Response(JSON.stringify({ error: "Missing `messages` array." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // ── Mock backend: deterministic UI-message stream
  if (backendMode() === "mock") {
    const lastUserText: string = extractLastUserText(messages);
    return buildMockResponse(lastUserText);
  }

  // ── Live backend (Bedrock + NVIDIA Nemotron 3 Nano)
  try {
    const uiMessages = messages as UIMessage[];
    const result = streamText({
      model: bedrock(MODEL_ID),
      system: SYSTEM_PROMPT,
      messages: await convertToModelMessages(uiMessages),
      tools,
      // Allow up to 5 tool-calling steps in one turn (e.g. listProjects →
      // getProjectDetails → final response).
      stopWhen: stepCountIs(5),
      temperature: 0.4,
    });

    return result.toUIMessageStreamResponse();
  } catch (err) {
    // Don't leak internals to the user; log for ops.
    console.error("[api/chat] streaming error:", err);
    return new Response(
      JSON.stringify({
        error: "Something went wrong generating a response.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}

export async function GET(): Promise<Response> {
  // Lightweight introspection — the chat UI hits this once on mount to
  // figure out whether to render the "demo mode" badge.
  return new Response(
    JSON.stringify({ mode: backendMode() }),
    { headers: { "Content-Type": "application/json" } },
  );
}
