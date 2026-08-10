export default function EmptyState() {
  return (
    <div className="rounded-[10px] border border-dashed border-border px-5 py-[90px] text-center text-ink-dim">
      <div className="mb-2.5 font-display text-[13px] uppercase tracking-[.1em] text-cyan">// no signal</div>
      <p className="mt-1.5 text-[12.5px] text-ink-faint">
        Nothing logged yet. Press{' '}
        <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-px text-ink">N</kbd> or tap{' '}
        <strong className="text-ink-dim">+ New entry</strong> to add your first build.
      </p>
    </div>
  );
}
