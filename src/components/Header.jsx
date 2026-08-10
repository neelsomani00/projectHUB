function StatPill({ value, label, colorClass }) {
  return (
    <div className="min-w-[78px] rounded-[9px] border border-border-soft bg-surface px-3.5 py-2.5 text-center">
      <div className={`font-display text-[19px] font-bold leading-none ${colorClass}`}>{value}</div>
      <div className="mt-1 text-[9px] uppercase tracking-[.08em] text-ink-faint">{label}</div>
    </div>
  );
}

export default function Header({ stats }) {
  return (
    <header className="relative mb-[22px] flex flex-wrap items-start justify-between gap-5 border-b border-border-soft pb-[22px]">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-[38px] w-[38px] items-center justify-center rounded-[9px] border border-border bg-gradient-to-br from-cyan/10 to-magenta/10 font-display text-[15px] font-bold text-cyan shadow-glow">
            PH
          </div>
          <div>
            <h1 className="font-display text-[26px] font-bold tracking-[-.02em]">
              Project<span className="text-cyan">HUB</span>
            </h1>
            <div className="mt-0.5 text-[11px] tracking-[.02em] text-ink-faint">
              mission control for everything you&rsquo;re building
            </div>
          </div>
        </div>

        {/* Creator credit — keep this visible somewhere on the page per project spec. */}
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface py-1.5 pl-2.5 pr-[11px] text-[10.5px] text-ink-dim">
          <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_8px_theme(colors.lime)]" />
          built by <b className="font-semibold text-ink">NEEL SOMANI</b>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <StatPill value={stats.total} label="Total" colorClass="text-ink" />
        <StatPill value={stats.progress} label="Active" colorClass="text-magenta" />
        <StatPill value={stats.done} label="Shipped" colorClass="text-lime" />
      </div>
    </header>
  );
}
