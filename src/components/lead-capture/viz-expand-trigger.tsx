"use client";

/**
 * src/components/lead-capture/viz-expand-trigger.tsx
 *
 * Wraps any viz child in a blurred thumbnail with a click-to-expand
 * overlay. Clicking opens the shared `VizUnlockModal`. The thumbnail
 * stays blurred even after a visitor unlocks, so the inline cards
 * keep a stable visual layout: the modal becomes the canonical view.
 *
 * The viz is rendered TWICE: once as the thumbnail underlay, once
 * inside the modal. That avoids react-flow re-mount flicker and lets
 * each instance keep its own pan / zoom / drag state.
 *
 * Accessibility:
 *   - The overlay is a real `<button>` so screen readers announce it
 *     as the expand affordance.
 *   - The overlay sits on top of the blurred viz with its own
 *     pointer-events. The react-flow handles under it are still in
 *     the DOM but the button intercepts clicks; that is exactly the
 *     gate we want for thumbnails.
 */

import { useCallback, useState } from "react";
import { Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { VizUnlockModal } from "./viz-unlock-modal";

interface VizExpandTriggerProps {
  children: React.ReactNode;
  vizLabel: string;
  className?: string;
}

export function VizExpandTrigger({
  children,
  vizLabel,
  className,
}: VizExpandTriggerProps): React.ReactElement {
  const [open, setOpen] = useState<boolean>(false);

  const handleOpen = useCallback((): void => {
    setOpen(true);
  }, []);

  return (
    <>
      <div className={cn("relative h-full w-full", className)}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full [filter:blur(2.5px)_saturate(0.85)] [transform:translateZ(0)] opacity-[0.92]"
        >
          {children}
        </div>

        <button
          type="button"
          onClick={handleOpen}
          aria-haspopup="dialog"
          aria-label={`Expand ${vizLabel} architecture`}
          className={cn(
            "group absolute inset-0 z-10 flex items-center justify-center",
            "rounded-2xl bg-gradient-to-b from-[var(--bg)]/10 via-transparent to-[var(--bg)]/30",
            "transition-colors hover:from-[var(--bg)]/20 hover:to-[var(--bg)]/40",
            "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]",
          )}
        >
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full",
              "border border-[var(--border)] bg-[var(--bg-elevated)]/85 px-4 py-2 backdrop-blur",
              "font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-muted)]",
              "shadow-[0_8px_24px_-12px_rgba(0,0,0,0.4)] transition-all",
              "group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] group-hover:bg-[var(--bg-elevated)]",
              "group-focus-visible:border-[var(--accent)] group-focus-visible:text-[var(--accent)]",
            )}
          >
            <Maximize2 size={12} aria-hidden="true" />
            Tap to expand · {vizLabel}
          </span>
        </button>
      </div>

      <VizUnlockModal
        open={open}
        onOpenChange={setOpen}
        vizLabel={vizLabel}
        viz={children}
      />
    </>
  );
}

export default VizExpandTrigger;
