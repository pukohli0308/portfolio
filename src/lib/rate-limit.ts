/**
 * src/lib/rate-limit.ts
 *
 * Minimal in-memory rate limiter for the portfolio chat. Keeps abuse off the
 * upstream provider (Bedrock / Nemotron 3 Nano) without introducing a Redis dependency.
 *
 * Semantics: sliding window per identifier.
 *   - Default: 5 messages per 60-second window.
 *   - On Vercel edge runtime, each region has its own instance, so this is
 *     "good enough" for a portfolio. If you ever see abuse, swap to
 *     `@upstash/ratelimit` backed by Upstash Redis (one env var swap).
 */

type Entry = {
  timestamps: number[]; // unix ms of recent hits
};

const store = new Map<string, Entry>();

const WINDOW_MS = 60_000;     // 60 seconds
const MAX_REQUESTS = 5;       // per window
const STORE_CLEANUP_INTERVAL_MS = 5 * 60_000; // sweep every 5 min

// Best-effort sweep so the Map doesn't grow unbounded over a long-lived
// runtime. Safe to no-op if globalThis doesn't have setInterval (edge).
if (typeof setInterval === 'function') {
  setInterval(() => {
    const cutoff = Date.now() - WINDOW_MS;
    for (const [key, entry] of store) {
      entry.timestamps = entry.timestamps.filter((t) => t > cutoff);
      if (entry.timestamps.length === 0) store.delete(key);
    }
  }, STORE_CLEANUP_INTERVAL_MS).unref?.();
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAtMs: number;
}

export function rateLimit(identifier: string): RateLimitResult {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  const entry = store.get(identifier) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

  if (entry.timestamps.length >= MAX_REQUESTS) {
    const earliest = entry.timestamps[0];
    const resetAtMs = earliest + WINDOW_MS;
    store.set(identifier, entry);
    return { success: false, remaining: 0, resetAtMs };
  }

  entry.timestamps.push(now);
  store.set(identifier, entry);

  return {
    success: true,
    remaining: MAX_REQUESTS - entry.timestamps.length,
    resetAtMs: now + WINDOW_MS,
  };
}
