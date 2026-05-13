/**
 * src/app/api/lead-capture/route.ts
 *
 * Edge POST endpoint for the architecture-viz unlock form.
 *
 * Flow:
 *   1. Rate-limit by client IP via the shared `rate-limit.ts` (the same
 *      sliding-window limiter the chat route uses). A `lead:` key prefix
 *      keeps this bucket separate from the chat bucket so chat traffic
 *      and form submissions don't starve each other.
 *   2. Parse + validate the JSON body against the Zod schema. 400 on invalid.
 *   3. Reject 400 if the honeypot field is non-empty (bot signal).
 *   4. Call the Resend REST API to email the captured lead to the
 *      configured destination address.
 *   5. Return `{ ok: true }` on success. Generic 500 on Resend failure.
 *      Return 503 if `RESEND_API_KEY` is missing so local dev works
 *      without keys (the form shows a friendly inline error in that case).
 *
 * Privacy:
 *   - No secrets in logs.
 *   - The Resend error body is logged but never echoed to the client.
 *
 * Custom From address:
 *   This route uses `onboarding@resend.dev` as the From address. That
 *   sender works out of the box on Resend's free tier with no domain
 *   verification. To send from a custom domain (e.g.
 *   `leads@pulkitkohli.com`), verify the domain in the Resend dashboard
 *   (https://resend.com/domains) and swap the `from` field below.
 */

import { rateLimit, type RateLimitResult } from "@/lib/rate-limit";
import { leadCaptureSchema } from "@/lib/lead-capture/schema";

export const runtime = "edge";
export const maxDuration = 15;

const DEFAULT_TO_EMAIL: string = "pulkit.vijaydeep.kohli@outlook.com";
const FROM_ADDRESS: string = "Portfolio Leads <onboarding@resend.dev>";
const RESEND_ENDPOINT: string = "https://api.resend.com/emails";

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface LeadEmailContext {
  name: string;
  email: string;
  mobile: string;
  company: string;
  requestId: string;
  ip: string;
  userAgent: string;
  referer: string;
  submittedAtIso: string;
}

function buildLeadEmailHtml(ctx: LeadEmailContext): string {
  const rows: Array<{ label: string; value: string }> = [
    { label: "Name", value: ctx.name },
    { label: "Email", value: ctx.email },
    { label: "Mobile", value: ctx.mobile },
    { label: "Company", value: ctx.company || "(not provided)" },
    { label: "Submitted at", value: ctx.submittedAtIso },
    { label: "Request ID", value: ctx.requestId },
    { label: "IP", value: ctx.ip || "(unknown)" },
    { label: "Referer", value: ctx.referer || "(direct)" },
    { label: "User-Agent", value: ctx.userAgent || "(unknown)" },
  ];

  const cells: string = rows
    .map(
      ({ label, value }) =>
        `<tr>` +
        `<td style="padding:6px 12px 6px 0;font:500 12px/1.5 system-ui,sans-serif;color:#475569;white-space:nowrap;vertical-align:top;">${escapeHtml(
          label,
        )}</td>` +
        `<td style="padding:6px 0;font:400 13px/1.5 system-ui,sans-serif;color:#0f172a;word-break:break-word;">${escapeHtml(
          value,
        )}</td>` +
        `</tr>`,
    )
    .join("");

  return (
    `<div style="background:#f8fafc;padding:24px;font-family:system-ui,-apple-system,sans-serif;">` +
    `<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">` +
    `<div style="padding:16px 20px;background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#ffffff;">` +
    `<div style="font:600 11px/1 system-ui,sans-serif;letter-spacing:1.5px;text-transform:uppercase;opacity:0.85;">Portfolio · Lead capture</div>` +
    `<div style="margin-top:6px;font:600 18px/1.3 system-ui,sans-serif;">${escapeHtml(
      ctx.name,
    )} requested the architecture viz</div>` +
    `</div>` +
    `<div style="padding:18px 20px;">` +
    `<table style="border-collapse:collapse;width:100%;">${cells}</table>` +
    `</div>` +
    `</div>` +
    `<div style="max-width:560px;margin:12px auto 0;font:400 11px/1.4 system-ui,sans-serif;color:#94a3b8;text-align:center;">` +
    `This email was sent automatically by the portfolio lead-capture form.` +
    `</div>` +
    `</div>`
  );
}

function newRequestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `lead_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function extractIp(req: Request): string {
  const forwarded: string | null = req.headers.get("x-forwarded-for");
  if (forwarded !== null && forwarded.length > 0) {
    const first: string | undefined = forwarded.split(",")[0];
    if (first !== undefined) return first.trim();
  }
  return req.headers.get("x-real-ip") ?? "";
}

export async function POST(req: Request): Promise<Response> {
  const requestId: string = newRequestId();
  const ip: string = extractIp(req);
  const identifier: string = ip.length > 0 ? ip : "anonymous";

  const limit: RateLimitResult = rateLimit(`lead:${identifier}`);
  if (!limit.success) {
    const retryAfterSec: number = Math.max(
      1,
      Math.ceil((limit.resetAtMs - Date.now()) / 1000),
    );
    console.warn(
      "[lead-capture] rate limit hit requestId=%s ip=%s",
      requestId,
      identifier,
    );
    return jsonResponse(
      { ok: false, error: "rate_limited", retryAfterSec },
      429,
      { "Retry-After": String(retryAfterSec) },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "invalid_json" }, 400);
  }

  const parsed = leadCaptureSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(
      {
        ok: false,
        error: "invalid_input",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      400,
    );
  }

  const { name, email, mobile, company, honeypot } = parsed.data;

  if (honeypot && honeypot.length > 0) {
    console.warn(
      "[lead-capture] honeypot tripped requestId=%s ip=%s",
      requestId,
      identifier,
    );
    return jsonResponse({ ok: false, error: "invalid_input" }, 400);
  }

  const resendApiKey: string | undefined = process.env.RESEND_API_KEY;
  if (resendApiKey === undefined || resendApiKey.length === 0) {
    console.warn(
      "[lead-capture] RESEND_API_KEY missing; returning 503 requestId=%s",
      requestId,
    );
    return jsonResponse(
      { ok: false, error: "service_unavailable" },
      503,
    );
  }

  const toEmail: string =
    process.env.LEAD_CAPTURE_TO_EMAIL &&
    process.env.LEAD_CAPTURE_TO_EMAIL.length > 0
      ? process.env.LEAD_CAPTURE_TO_EMAIL
      : DEFAULT_TO_EMAIL;

  const submittedAtIso: string = new Date().toISOString();
  const userAgent: string = req.headers.get("user-agent") ?? "";
  const referer: string = req.headers.get("referer") ?? "";

  const emailHtml: string = buildLeadEmailHtml({
    name,
    email,
    mobile,
    company: company ?? "",
    requestId,
    ip: identifier,
    userAgent,
    referer,
    submittedAtIso,
  });

  const resendBody: Record<string, unknown> = {
    from: FROM_ADDRESS,
    to: [toEmail],
    reply_to: email,
    subject: `New lead from portfolio: ${name}`,
    html: emailHtml,
  };

  try {
    const resendResponse: Response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(resendBody),
    });

    if (!resendResponse.ok) {
      const errBody: string = await resendResponse.text();
      console.error(
        "[lead-capture] resend send_failed requestId=%s status=%d body=%s",
        requestId,
        resendResponse.status,
        errBody.slice(0, 500),
      );
      return jsonResponse({ ok: false, error: "send_failed" }, 500);
    }

    console.info(
      "[lead-capture] lead captured requestId=%s ip=%s domain=%s",
      requestId,
      identifier,
      email.split("@")[1] ?? "",
    );
    return jsonResponse({ ok: true, requestId }, 200);
  } catch (err) {
    console.error(
      "[lead-capture] resend network error requestId=%s",
      requestId,
      err,
    );
    return jsonResponse({ ok: false, error: "send_failed" }, 500);
  }
}
