import { useState } from 'react';
import { STATUS_ORDER, STATUS_LABEL, STATUS_CLASS } from '../lib/statuses';
import { fmtDate } from '../lib/format';

export default function KanbanView({ items, search, unlocked, onOpenEdit, onSetStatus, onRequireAuth }) {
  const [dragOverCol, setDragOverCol] = useState(null);
  const q = search.trim().toLowerCase();

  function handleDrop(e, status) {
    e.preventDefault();
    setDragOverCol(null);
    if (!unlocked) return;
    const id = e.dataTransfer.getData('text/plain');
    if (id) onSetStatus(id, status);
  }

  return (
    <div className="flex items-start gap-3.5 overflow-x-auto pb-2">
      {!unlocked && (
        <button
          onClick={onRequireAuth}
          className="w-fit flex-none basis-full cursor-pointer rounded-[9px] border border-amber/35 bg-amber/10 px-3.5 py-2.5 text-left text-[11px] text-amber hover:bg-amber/20"
        >
          🔒 Board is read-only — click to unlock dragging &amp; editing
        </button>
      )}

      {STATUS_ORDER.map((status) => {
        const colItems = items.filter(
          (p) => p.status === status && (!q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q))
        );
        return (
          <div
            key={status}
            onDragOver={(e) => {
              if (!unlocked) return;
              e.preventDefault();
              setDragOverCol(status);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={(e) => handleDrop(e, status)}
            className={`min-h-[120px] w-[270px] flex-none rounded-[10px] border p-3 transition-colors ${STATUS_CLASS[status]} ${
              dragOverCol === status ? 'border-cyan bg-cyan/[.06]' : 'border-border-soft bg-surface'
            }`}
          >
            <div className="mb-3 flex items-center justify-between border-b border-border-soft pb-2.5">
              <span className="flex items-center gap-1.5 font-display text-[12.5px] font-semibold">
                <span
                  className="inline-block h-[7px] w-[7px] rounded-full"
                  style={{ background: 'var(--status-color)', boxShadow: '0 0 7px var(--status-color)' }}
                />
                {STATUS_LABEL[status]}
              </span>
              <span className="rounded-[10px] bg-bg2 px-2 py-0.5 text-[10.5px] text-ink-faint">{colItems.length}</span>
            </div>

            {colItems.length === 0 && (
              <div className="rounded-[6px] border border-dashed border-border-soft px-1.5 py-5 text-center text-[10.5px] text-ink-faint">
                drag a card here
              </div>
            )}

            {colItems.map((p) => (
              <div
                key={p.id}
                draggable={unlocked}
                onDragStart={(e) => {
                  if (!unlocked) {
                    e.preventDefault();
                    return;
                  }
                  e.dataTransfer.setData('text/plain', p.id);
                }}
                onClick={() => onOpenEdit(p.id)}
                className="mb-2.5 cursor-grab rounded-[8px] border border-border-soft border-l-2 bg-bg2 p-[11px] text-[12px] hover:border-white/[.18] active:cursor-grabbing"
                style={{ borderLeftColor: 'var(--status-color)' }}
              >
                <div className="mb-1 text-[13px] font-semibold text-ink">{p.name}</div>
                <div className="mb-1.5 line-clamp-2 text-[11px] leading-relaxed text-ink-dim">
                  {p.desc || <em className="text-ink-faint">No description.</em>}
                </div>
                <div className="flex items-center justify-between text-[10px] text-ink-faint">
                  <span>{fmtDate(p.date)}</span>
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-cyan hover:underline"
                    >
                      open ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
