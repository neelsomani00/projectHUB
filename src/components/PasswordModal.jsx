import { useEffect, useRef, useState } from 'react';

export default function PasswordModal({ open, error, onClose, onSubmit }) {
  const [value, setValue] = useState('');
  const [shake, setShake] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setValue('');
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open]);

  // Re-trigger the shake animation whenever a new error comes in.
  useEffect(() => {
    if (!error) return;
    setShake(false);
    const id = requestAnimationFrame(() => setShake(true));
    return () => cancelAnimationFrame(id);
  }, [error]);

  function handleSubmit() {
    onSubmit(value);
  }

  if (!open) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(3,5,9,.65)] p-5 backdrop-blur-[2px]"
    >
      <div
        className={`w-full max-w-[340px] rounded-xl border border-border bg-bg2 p-[26px] shadow-[0_20px_50px_rgba(0,0,0,.5)] ${
          shake ? 'animate-shake' : ''
        }`}
      >
        <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-[10px] border border-border bg-cyan/10 text-[17px]">
          🔒
        </div>
        <h3 className="mb-1 text-[17px] font-semibold">Unlock editing</h3>
        <p className="mb-4 text-[11.5px] text-ink-faint">
          Enter the password to add, edit, delete, or reorder projects.
        </p>
        <input
          ref={inputRef}
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="password"
          autoComplete="off"
          className="mb-2 w-full rounded-[8px] border border-border bg-bg px-3 py-[11px] text-[14px] tracking-[.08em] text-ink focus:border-cyan focus:shadow-glow focus:outline-none"
        />
        {error && <div className="mb-2.5 text-[11px] text-danger">{error}</div>}
        <div className="mt-1.5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 justify-center rounded-[9px] border border-border bg-surface py-2.5 text-[11.5px] uppercase tracking-[.03em] hover:bg-surface-hover"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 justify-center rounded-[9px] bg-gradient-to-br from-cyan to-[#6fd6ff] py-2.5 text-[11.5px] font-semibold uppercase tracking-[.03em] text-[#04121a]"
          >
            Unlock
          </button>
        </div>
      </div>
    </div>
  );
}
