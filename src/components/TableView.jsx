import { STATUS_ORDER, STATUS_LABEL } from '../lib/statuses';
import { catalogNo } from '../lib/format';

const COLUMNS = [
  { key: 'num', label: 'ID', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'desc', label: 'Description', sortable: false },
  { key: 'link', label: 'Link', sortable: false },
  { key: 'date', label: 'Date', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'actions', label: '', sortable: false },
];

export default function TableView({ items, unlocked, sort, setSort, onFieldChange, onAddRow, onDelete, onRequireAuth }) {
  function toggleSort(key) {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir * -1 } : { key, dir: 1 }));
  }

  return (
    <div>
      {!unlocked && (
        <button
          onClick={onRequireAuth}
          className="mb-3 flex w-fit items-center gap-2 rounded-[9px] border border-amber/35 bg-amber/10 px-3.5 py-2.5 text-left text-[11px] text-amber hover:bg-amber/20"
        >
          🔒 Table is read-only — click to unlock editing
        </button>
      )}

      <div className="overflow-x-auto rounded-[10px] border border-border bg-surface">
        <table className="w-full min-w-[860px] border-collapse text-[12px]">
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  onClick={col.sortable ? () => toggleSort(col.key) : undefined}
                  className={`whitespace-nowrap border-b border-border bg-cyan/[.06] px-[13px] py-[11px] text-left text-[10px] font-semibold uppercase tracking-[.07em] text-cyan ${
                    col.sortable ? 'cursor-pointer select-none hover:bg-cyan/[.11]' : ''
                  }`}
                >
                  {col.label}
                  {col.sortable && sort.key === col.key && (
                    <span className="ml-1 text-[9px] opacity-70">{sort.dir === 1 ? '▲' : '▼'}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <Row key={p.id} project={p} unlocked={unlocked} onFieldChange={onFieldChange} onDelete={onDelete} />
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={7} className="px-[13px] py-[11px]">
                <button
                  onClick={onAddRow}
                  className="rounded-full border border-dashed border-border px-[13px] py-[7px] text-[11px] uppercase tracking-[.04em] text-ink-dim hover:border-cyan hover:text-cyan"
                >
                  + add row
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function Row({ project: p, unlocked, onFieldChange, onDelete }) {
  return (
    <tr className="border-b border-border-soft hover:bg-white/[.03]">
      <td className="whitespace-nowrap px-[13px] py-2.5 text-[10.5px] text-ink-faint">{catalogNo(p.seq)}</td>

      <EditableCell value={p.name} unlocked={unlocked} onCommit={(v) => onFieldChange(p.id, 'name', v)} className="min-w-[140px] font-semibold" />
      <EditableCell value={p.desc} unlocked={unlocked} onCommit={(v) => onFieldChange(p.id, 'desc', v)} className="min-w-[220px] text-ink-dim" />

      <td className="px-[13px] py-2.5">
        {p.link ? (
          <a href={p.link} target="_blank" rel="noopener noreferrer" className="break-all text-cyan underline decoration-dotted">
            {p.link.replace(/^https?:\/\//, '')}
          </a>
        ) : (
          <EditableCell
            value=""
            placeholder="add link…"
            unlocked={unlocked}
            onCommit={(v) => onFieldChange(p.id, 'link', v)}
            asSpan
          />
        )}
      </td>

      <td className="whitespace-nowrap px-[13px] py-2.5 text-ink-dim">
        <input
          type="date"
          defaultValue={p.date || ''}
          disabled={!unlocked}
          onChange={(e) => onFieldChange(p.id, 'date', e.target.value)}
          className="rounded-[4px] border border-border bg-bg2 px-1.5 py-1 text-[11.5px] text-ink disabled:opacity-60"
        />
      </td>

      <td className="px-[13px] py-2.5">
        <select
          defaultValue={p.status}
          disabled={!unlocked}
          onChange={(e) => onFieldChange(p.id, 'status', e.target.value)}
          className="rounded-full border border-border bg-bg2 px-2 py-1 text-[10.5px] uppercase tracking-[.03em] text-ink disabled:opacity-60"
        >
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </td>

      <td className="whitespace-nowrap px-[13px] py-2.5">
        {p.link && (
          <button
            title="Open"
            onClick={() => window.open(p.link, '_blank', 'noopener')}
            className="px-[5px] text-[13px] text-ink-faint hover:text-cyan"
          >
            ↗
          </button>
        )}
        <button title="Delete" onClick={() => onDelete(p.id)} className="px-[5px] text-[13px] text-ink-faint hover:text-danger">
          ✕
        </button>
      </td>
    </tr>
  );
}

// A contenteditable-like text cell. Uses a plain input under the hood for
// simplicity/accessibility; swap for a real contentEditable div if you want
// the exact inline-editing feel of the original static build.
function EditableCell({ value, unlocked, onCommit, className = '', placeholder, asSpan = false }) {
  if (asSpan) {
    return (
      <input
        defaultValue={value}
        disabled={!unlocked}
        placeholder={placeholder}
        onBlur={(e) => onCommit(e.target.value)}
        className="w-full bg-transparent text-ink-faint outline-none placeholder:text-ink-faint disabled:opacity-60"
      />
    );
  }
  return (
    <td className={`px-[13px] py-2.5 ${className}`}>
      <input
        defaultValue={value}
        disabled={!unlocked}
        onBlur={(e) => onCommit(e.target.value)}
        className="w-full bg-transparent text-ink outline-none focus:rounded-[4px] focus:bg-cyan/[.06] focus:shadow-[inset_0_0_0_1px_theme(colors.cyan)] disabled:opacity-60"
      />
    </td>
  );
}
