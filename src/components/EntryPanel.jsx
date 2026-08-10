import { useEffect, useState } from 'react';

const EMPTY_FORM = { name: '', desc: '', link: '', date: '', status: 'planning' };

export default function EntryPanel({ open, editingProject, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);

  // Reset the form whenever the panel opens, either blank (new entry) or
  // pre-filled (editing an existing project).
  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setForm({
        name: editingProject.name || '',
        desc: editingProject.desc || '',
        link: editingProject.link || '',
        date: editingProject.date || '',
        status: editingProject.status || 'planning',
      });
    } else {
      setForm({ ...EMPTY_FORM, date: new Date().toISOString().slice(0, 10) });
    }
  }, [open, editingProject]);

  function handleSave() {
    if (!form.name.trim()) return;
    onSave({ ...form, name: form.name.trim(), desc: form.desc.trim(), link: form.link.trim() });
  }

  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    }
  }

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-[rgba(3,5,9,.6)] backdrop-blur-[2px] transition-opacity ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <div
        onKeyDown={handleKeyDown}
        className={`fixed right-0 top-0 z-[41] flex h-full w-[min(420px,92vw)] flex-col border-l border-border bg-bg2 shadow-[-20px_0_40px_rgba(0,0,0,.5)] transition-transform ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-border-soft px-[22px] pb-3.5 pt-[22px]">
          <h2 className="text-[18px] font-semibold">{editingProject ? 'Edit entry' : 'New entry'}</h2>
          <button onClick={onClose} className="text-[18px] text-ink-dim hover:text-danger">
            ✕
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-[22px] py-5">
          <Field label="Name">
            <input
              autoFocus
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Habit Tracker CLI"
              className={inputClass}
            />
          </Field>

          <Field label="Description">
            <textarea
              value={form.desc}
              onChange={(e) => setForm({ ...form, desc: e.target.value })}
              placeholder="What is it, what does it do…"
              rows={3}
              className={`${inputClass} min-h-[76px] resize-y`}
            />
          </Field>

          <Field label="Link (GitHub, live site, etc.)">
            <input
              type="url"
              value={form.link}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
              placeholder="https://github.com/you/repo"
              className={inputClass}
            />
          </Field>

          <Field label="Date">
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Status">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className={inputClass}
            >
              <option value="planning">Planning</option>
              <option value="progress">In progress</option>
              <option value="hold">On hold</option>
              <option value="done">Shipped</option>
              <option value="archived">Archived</option>
            </select>
          </Field>

          <p className="-mt-2 text-[10.5px] text-ink-faint">
            Tip: <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-px text-ink-dim">Ctrl/Cmd</kbd> +{' '}
            <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-px text-ink-dim">Enter</kbd> saves from
            anywhere in the form.
          </p>
        </div>

        <div className="flex gap-2.5 border-t border-border-soft px-[22px] pb-[22px] pt-4">
          <button
            onClick={onClose}
            className="flex-1 justify-center rounded-[9px] border border-border bg-surface py-2.5 text-[11.5px] uppercase tracking-[.03em] hover:bg-surface-hover"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 justify-center rounded-[9px] bg-gradient-to-br from-cyan to-[#6fd6ff] py-2.5 text-[11.5px] font-semibold uppercase tracking-[.03em] text-[#04121a]"
          >
            Save entry
          </button>
        </div>
      </div>
    </>
  );
}

const inputClass =
  'w-full rounded-[8px] border border-border bg-bg px-[11px] py-2.5 text-[13px] text-ink placeholder:text-ink-faint focus:border-cyan focus:shadow-glow focus:outline-none';

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-[7px] block text-[10px] uppercase tracking-[.08em] text-ink-faint">{label}</label>
      {children}
    </div>
  );
}
