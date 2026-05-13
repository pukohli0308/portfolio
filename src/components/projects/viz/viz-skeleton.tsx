/**
 * Skeleton placeholder rendered while a viz chunk is loading. Has the
 * same outer dimensions and feel as the mini-vizzes so we don't trigger
 * layout shift when the real viz mounts.
 */
export function VizSkeleton(): React.ReactElement {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/30">
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--fg-subtle)]">
          <span className="inline-flex h-2 w-2 animate-pulse-dot rounded-full bg-[var(--accent)]" />
          loading viz
        </div>
      </div>
    </div>
  );
}
