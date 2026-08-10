import { STATUS_LABEL } from '../lib/statuses';

// Expects to be rendered inside an element carrying the `.status-<key>`
// class (see lib/statuses.js + index.css) so `var(--status-color)` resolves.
export default function StatusPill({ status, pulse = false }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.05em]"
      style={{
        color: 'var(--status-color)',
        background: 'var(--status-color-dim)',
        borderColor: 'color-mix(in srgb, var(--status-color) 40%, transparent)',
      }}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${pulse ? 'animate-pulse' : ''}`}
        style={{ background: 'var(--status-color)', boxShadow: '0 0 7px var(--status-color)' }}
      />
      {STATUS_LABEL[status]}
    </span>
  );
}
