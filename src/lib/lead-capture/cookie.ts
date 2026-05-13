/**
 * src/lib/lead-capture/cookie.ts
 *
 * Tiny client-side helpers for the architecture-viz unlock cookie.
 *
 * Cookie shape:
 *   name:    viz-unlocked
 *   value:   "1" (presence is what matters)
 *   path:    /
 *   max-age: 30 days (2_592_000 seconds)
 *   secure:  set when the page is served over HTTPS
 *   samesite: Lax (form posts and top-level nav both work)
 *
 * These helpers run in the browser only. They no-op safely when called
 * from a server context (e.g. during SSR / RSC), keeping the modules
 * tree-shake friendly.
 */

const COOKIE_NAME: string = "viz-unlocked";
const COOKIE_VALUE: string = "1";
const COOKIE_MAX_AGE_SECONDS: number = 60 * 60 * 24 * 30;

function isBrowser(): boolean {
  return typeof document !== "undefined";
}

export function setUnlockCookie(): void {
  if (!isBrowser()) return;
  const secureSegment: string =
    window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${COOKIE_NAME}=${COOKIE_VALUE}` +
    `; Max-Age=${COOKIE_MAX_AGE_SECONDS}` +
    `; Path=/` +
    `; SameSite=Lax` +
    secureSegment;
}

export function hasUnlockCookie(): boolean {
  if (!isBrowser()) return false;
  const raw: string = document.cookie;
  if (raw.length === 0) return false;
  const parts: string[] = raw.split(";");
  for (const part of parts) {
    const [rawName, rawValue] = part.split("=");
    if (rawName === undefined) continue;
    if (rawName.trim() === COOKIE_NAME) {
      return (rawValue ?? "").trim() === COOKIE_VALUE;
    }
  }
  return false;
}

export const UNLOCK_COOKIE_NAME: string = COOKIE_NAME;
export const UNLOCK_COOKIE_MAX_AGE_SECONDS: number = COOKIE_MAX_AGE_SECONDS;
