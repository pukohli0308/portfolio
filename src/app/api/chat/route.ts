/**
 * src/app/api/chat/route.ts
 *
 * Streaming chat endpoint for the portfolio agent.
 *
 * Two backends, selected via the `CHAT_BACKEND` env var:
 *   - `mock`  (default) : deterministic, AI-SDK v6-compatible UI message
 *               stream, no external API call. Used in dev + before AWS
 *               credentials are configured in production.
 *   - `live`  : proxy to the configured upstream provider (currently
 *               Amazon Bedrock running NVIDIA Nemotron 3 Nano) via the
 *               Vercel AI SDK with the tool definitions in `lib/tools.ts`.
 *
 * Both modes return the SAME `Response` shape; the chat panel using
 * `useChat` from `@ai-sdk/react` works identically in either mode.
 *
 * Runtime: Edge.
 *   The `@ai-sdk/amazon-bedrock` provider does its own SigV4 signing via
 *   the Web Crypto API (no `aws-sdk` dependency since vercel/ai#4582), so
 *   it is edge-compatible.
 *
 * Tool calling on Nemotron 3 Nano:
 *   NVIDIA Nemotron 3 Nano is an open-weights 30B-MoE model that AWS
 *   and NVIDIA ship for agentic / tool-calling workloads. It supports the
 *   Bedrock Converse API including streaming + tool use. Multi-step loop
 *   capped via `stopWhen` at 5 steps so it can chain
 *   listProjects : getProjectDetails : final answer in a single turn.
 *
 * Error handling:
 *   - Hard errors raised before the stream starts are caught synchronously
 *     and returned as JSON 500.
 *   - Errors raised during streaming (Bedrock throttle, dropped connection,
 *     malformed tool-call deltas) are funneled through
 *     `toUIMessageStreamResponse({ onError })` so the user sees a
 *     specific, actionable message in the assistant bubble instead of the
 *     generic SDK fallback ("An error occurred.").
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
// on Bedrock; no inference-profile prefix required. Override via
// `BEDROCK_MODEL_ID` (e.g. `us.amazon.nova-pro-v1:0` as a fallback if
// Nemotron isn't yet enabled in your account).
const MODEL_ID: string =
  process.env.BEDROCK_MODEL_ID ?? "nvidia.nemotron-nano-3-30b";

const SUPPORT_EMAIL: string = "pulkit.vijaydeep.kohli@outlook.com";

function backendMode(): "mock" | "live" {
  return process.env.CHAT_BACKEND === "live" ? "live" : "mock";
}

interface ErrorLike {
  name?: unknown;
  message?: unknown;
  statusCode?: unknown;
}

function asErrorLike(err: unknown): ErrorLike {
  if (typeof err !== "object" || err === null) return {};
  return err as ErrorLike;
}

function isThrottle(err: unknown): boolean {
  const e: ErrorLike = asErrorLike(err);
  if (typeof e.statusCode === "number" && (e.statusCode === 429 || e.statusCode === 503)) {
    return true;
  }
  if (typeof e.name === "string" && /throttl|TooManyRequests|ServiceUnavailable/i.test(e.name)) {
    return true;
  }
  if (typeof e.message === "string" && /throttl|too many requests|rate limit|service unavailable/i.test(e.message)) {
    return true;
  }
  return false;
}

function isAuthError(err: unknown): boolean {
  const e: ErrorLike = asErrorLike(err);
  if (typeof e.statusCode === "number" && (e.statusCode === 401 || e.statusCode === 403)) {
    return true;
  }
  if (typeof e.name === "string" && /AccessDenied|UnrecognizedClient|Unauthoriz|Forbidden/i.test(e.name)) {
    return true;
  }
  return false;
}

function userFacingErrorMessage(err: unknown): string {
  if (isThrottle(err)) {
    return "The model is busy right now. Try again in a few seconds.";
  }
  if (isAuthError(err)) {
    return `Agent is misconfigured on the server. You can email Pulkit at ${SUPPORT_EMAIL}.`;
  }
  return `Something went wrong on our end. Try again, or email Pulkit at ${SUPPORT_EMAIL}.`;
}

export async function POST(req: Request): Promise<Response> {
  // Rate limit by IP (best-effort; edge sees the real client IP via this header).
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
        error: `You're sending messages too fast. Wait ${retryAfterSec}s and try again.`,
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

  if (backendMode() === "mock") {
    const lastUserText: string = extractLastUserText(messages);
    return buildMockResponse(lastUserText);
  }

  // Live backend (Bedrock + NVIDIA Nemotron 3 Nano).
  try {
    const uiMessages = messages as UIMessage[];
    const result = streamText({
      model: bedrock(MODEL_ID),
      system: SYSTEM_PROMPT,
      messages: await convertToModelMessages(uiMessages),
      tools,
      // Allow up to 5 tool-calling steps in one turn (e.g. listProjects :
      // getProjectDetails : final response). Without this the SDK defaults
      // to stopping after a single step and the model never sees its own
      // tool results.
      stopWhen: stepCountIs(5),
      temperature: 0.4,
      onError: ({ error }: { error: unknown }) => {
        const e: ErrorLike = asErrorLike(error);
        console.error(
          "[api/chat] streamText runtime error: name=%s status=%s message=%s",
          typeof e.name === "string" ? e.name : "unknown",
          typeof e.statusCode === "number" ? String(e.statusCode) : "n/a",
          typeof e.message === "string" ? e.message : "n/a",
        );
      },
    });

    return result.toUIMessageStreamResponse({
      onError: (error: unknown): string => userFacingErrorMessage(error),
    });
  } catch (err: unknown) {
    const e: ErrorLike = asErrorLike(err);
    console.error(
      "[api/chat] hard error: name=%s status=%s message=%s",
      typeof e.name === "string" ? e.name : "unknown",
      typeof e.statusCode === "number" ? String(e.statusCode) : "n/a",
      typeof e.message === "string" ? e.message : "n/a",
    );
    return new Response(
      JSON.stringify({ error: userFacingErrorMessage(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}

export async function GET(): Promise<Response> {
  // Lightweight introspection; the chat UI hits this once on mount to
  // figure out whether to render the "demo mode" badge.
  return new Response(
    JSON.stringify({ mode: backendMode() }),
    { headers: { "Content-Type": "application/json" } },
  );
}
