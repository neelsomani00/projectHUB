import { STATUS_ORDER, STATUS_LABEL, STATUS_DOT_HEX } from '../lib/statuses';

const VIEWS = [
  { key: 'cards', label: '◱ Cards' },
  { key: 'kanban', label: '▤ Board' },
  { key: 'table', label: '▦ Table' },
  { key: 'timeline', label: '◷ Timeline' },
];

export default function Toolbar({
  view,
  setView,
  search,
  setSearch,
  filterStatus,
  setFilterStatus,
  unlocked,
  onToggleLock,
  onNewEntry,
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2.5">
      {/* View switcher */}
      <div className="inline-flex overflow-hidden rounded-[9px] border border-border bg-surface">
        {VIEWS.map((v, i) => (
          <button
            key={v.key}
            onClick={() => setView(v.key)}
            className={`flex items-center gap-1.5 px-[15px] py-[9px] text-[11.5px] uppercase tracking-[.03em] transition-colors ${
              i < VIEWS.length - 1 ? 'border-r border-border-soft' : ''
            } ${view === v.key ? 'bg-cyan/10 text-cyan' : 'text-ink-dim hover:bg-surface-hover hover:text-ink'}`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative min-w-[170px] flex-1">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[15px] font-bold text-cyan">
          &rsaquo;
        </span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          type="text"
          placeholder="search projects…"
          className="w-full rounded-[9px] border border-border bg-surface py-2.5 pl-7 pr-3 text-[12.5px] text-ink placeholder:text-ink-faint focus:border-cyan focus:shadow-glow focus:outline-none"
        />
      </div>

      {/* Status filter chips — hidden in Kanban since its columns already split by status */}
      {view !== 'kanban' && (
        <div className="flex flex-wrap gap-[7px]">
          <Chip active={filterStatus === 'all'} onClick={() => setFilterStatus('all')}>
            All
          </Chip>
          {STATUS_ORDER.map((s) => (
            <Chip key={s} active={filterStatus === s} onClick={() => setFilterStatus(s)} dot={STATUS_DOT_HEX[s]}>
              {STATUS_LABEL[s]}
            </Chip>
          ))}
        </div>
      )}

      <div className="flex-1" />

      <button
        onClick={onToggleLock}
        className={`inline-flex items-center gap-1.5 rounded-[9px] border px-3.5 py-2.5 text-[11.5px] uppercase tracking-[.03em] transition-colors ${
          unlocked
            ? 'border-lime/40 bg-lime/10 text-lime'
            : 'border-border bg-surface text-ink-dim hover:bg-surface-hover'
        }`}
      >
        {unlocked ? '🔓 Unlocked' : '🔒 Locked'}
      </button>

      <button
        onClick={onNewEntry}
        className="inline-flex items-center gap-1.5 rounded-[9px] bg-gradient-to-br from-cyan to-[#6fd6ff] px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[.03em] text-[#04121a] shadow-[0_0_0_1px_rgba(63,224,255,.4),0_8px_22px_rgba(63,224,255,.22)] transition-transform hover:-translate-y-px hover:brightness-105"
      >
        + New entry
      </button>
    </div>
  );
}

function Chip({ active, onClick, dot, children }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-[7px] text-[10.5px] uppercase tracking-[.03em] transition-colors ${
        active ? 'border-border bg-white/[.09] text-ink' : 'border-border bg-surface text-ink-dim hover:bg-surface-hover'
      }`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full" style={{ background: dot }} />}
      {children}
    </button>
  );
}
