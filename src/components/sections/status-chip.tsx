"use client";

import { useCallback, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const TIME_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatIst(): string {
  if (typeof Intl === "undefined") return "--:--";
  return TIME_FORMATTER.format(new Date());
}

/**
 * Live availability + Bengaluru + IST clock chip. Updates every minute.
 * Uses `useSyncExternalStore` so the SSR snapshot is deterministic
 * (`--:--`) and the client tick subscription doesn't trigger React-19
 * setState-in-effect warnings.
 */
export function StatusChip({
  className,
}: {
  className?: string;
}): React.ReactElement {
  const subscribe = useCallback((cb: () => void): (() => void) => {
    if (typeof window === "undefined") return () => undefined;
    const id = window.setInterval(cb, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const time = useSyncExternalStore<string>(
    subscribe,
    formatIst,
    () => "--:--",
  );

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/70 px-3 py-1.5 font-mono text-[11px] tracking-wider text-[var(--fg-muted)] backdrop-blur",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <span
        aria-hidden
        className="relative inline-flex h-2 w-2 items-center justify-center"
      >
        <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--success)] opacity-60 animate-pulse-dot" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--success)]" />
      </span>
      <span>Available</span>
      <span aria-hidden className="text-[var(--fg-subtle)]">·</span>
      <span>Bengaluru</span>
      <span aria-hidden className="text-[var(--fg-subtle)]">·</span>
      <span className="tabular">{time} IST</span>
    </div>
  );
}
