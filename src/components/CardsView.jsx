import { STATUS_CLASS } from '../lib/statuses';
import { catalogNo, fmtDate } from '../lib/format';
import StatusPill from './StatusPill';

export default function CardsView({ items, onOpenEdit, onDelete }) {
  return (
    <div className="grid grid-cols-1 gap-4 [grid-template-columns:repeat(auto-fill,minmax(270px,1fr))]">
      {items.map((p) => (
        <Card key={p.id} project={p} onOpenEdit={onOpenEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}

function Card({ project: p, onOpenEdit, onDelete }) {
  function handleClick() {
    if (p.link) {
      window.open(p.link, '_blank', 'noopener');
    } else {
      onOpenEdit(p.id);
    }
  }

  return (
    <div
      onClick={handleClick}
      className={`group relative flex min-h-[170px] cursor-pointer flex-col gap-[11px] overflow-hidden rounded-[10px] border border-border-soft border-l-2 bg-surface p-4 pt-[18px] transition hover:-translate-y-0.5 hover:border-white/[.16] hover:bg-surface-hover hover:shadow-[0_14px_30px_rgba(0,0,0,.35)] ${STATUS_CLASS[p.status]}`}
      style={{ borderLeftColor: 'var(--status-color)' }}
    >
      {/* top sheen */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />

      {/* HUD corner brackets, shown on hover */}
      <div className="pointer-events-none absolute inset-2 opacity-0 transition-opacity group-hover:opacity-100">
        {['top-0 left-0 border-t-[1.5px] border-l-[1.5px]', 'top-0 right-0 border-t-[1.5px] border-r-[1.5px]', 'bottom-0 left-0 border-b-[1.5px] border-l-[1.5px]', 'bottom-0 right-0 border-b-[1.5px] border-r-[1.5px]'].map(
          (pos, i) => (
            <span key={i} className={`absolute h-3 w-3 ${pos}`} style={{ borderColor: 'var(--status-color)' }} />
          )
        )}
      </div>

      {/* edit/delete, shown on hover */}
      <div className="absolute right-3 top-3 z-10 flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          title="Edit"
          onClick={(e) => {
            e.stopPropagation();
            onOpenEdit(p.id);
          }}
          className="flex h-[23px] w-[23px] items-center justify-center rounded-[6px] border border-border bg-bg2 text-[11px] text-ink-dim hover:border-cyan hover:text-cyan"
        >
          ✎
        </button>
        <button
          title="Delete"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(p.id);
          }}
          className="flex h-[23px] w-[23px] items-center justify-center rounded-[6px] border border-border bg-bg2 text-[11px] text-ink-dim hover:border-danger hover:text-danger"
        >
          ✕
        </button>
      </div>

      <div className="text-[10px] tracking-[.06em] text-ink-faint">{catalogNo(p.seq)}</div>
      <h3 className="flex items-center gap-1.5 text-[17px] font-semibold leading-snug text-ink">
        {p.name}
        {p.link && (
          <span className="text-[13px] opacity-80" style={{ color: 'var(--status-color)' }}>
            ↗
          </span>
        )}
      </h3>
      <div className="line-clamp-3 flex-1 text-[12px] leading-relaxed text-ink-dim">
        {p.desc || <em className="text-ink-faint">No description yet.</em>}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border-soft pt-2.5">
        <StatusPill status={p.status} pulse />
        <span className="text-[10.5px] text-ink-faint">{fmtDate(p.date)}</span>
      </div>
    </div>
  );
}
