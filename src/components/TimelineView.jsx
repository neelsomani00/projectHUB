import { STATUS_CLASS } from '../lib/statuses';
import { catalogNo, fmtDate } from '../lib/format';
import StatusPill from './StatusPill';

export default function TimelineView({ items, onOpenEdit }) {
  const sorted = [...items].sort((a, b) => ((a.date || '') < (b.date || '') ? 1 : -1));

  return (
    <div className="relative pl-[26px] before:absolute before:bottom-1.5 before:left-1.5 before:top-1.5 before:w-px before:bg-gradient-to-b before:from-cyan before:to-white/5 before:content-['']">
      {sorted.map((p) => (
        <div key={p.id} className={`relative mb-[18px] ${STATUS_CLASS[p.status]}`}>
          <span
            className="absolute -left-[26px] top-1.5 z-10 h-[9px] w-[9px] rounded-full"
            style={{ background: 'var(--status-color)', boxShadow: '0 0 10px var(--status-color), 0 0 0 3px #080a0f' }}
          />
          <div
            onClick={() => {
              if (p.link) window.open(p.link, '_blank', 'noopener');
              else onOpenEdit(p.id);
            }}
            className="cursor-pointer rounded-[10px] border border-border-soft bg-surface p-4 transition hover:border-white/[.16] hover:bg-surface-hover"
          >
            <div className="mb-1.5 text-[10.5px] font-semibold tracking-[.05em]" style={{ color: 'var(--status-color)' }}>
              {fmtDate(p.date)} · {catalogNo(p.seq)}
            </div>
            <div className="mb-1 flex items-center gap-1.5 font-display text-[15px] font-semibold">
              {p.name}
              {p.link && (
                <span className="text-[12px]" style={{ color: 'var(--status-color)' }}>
                  ↗
                </span>
              )}
            </div>
            <div className="mb-2 text-[12px] leading-relaxed text-ink-dim">{p.desc || 'No description yet.'}</div>
            <StatusPill status={p.status} />
          </div>
        </div>
      ))}
    </div>
  );
}
