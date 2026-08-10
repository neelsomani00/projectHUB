// Floating "created by" badge — the second, more persistent place your name
// shows up (the first is the small chip under the logo in Header.jsx).
export default function Signature() {
  return (
    <div className="fixed bottom-[18px] left-3.5 right-3.5 z-30 flex items-center justify-center gap-1.5 rounded-full border border-border bg-[rgba(12,15,22,.85)] px-3.5 py-2 text-[10.5px] text-ink-dim shadow-[0_8px_24px_rgba(0,0,0,.35)] backdrop-blur-md sm:bottom-[18px] sm:left-auto sm:right-[18px] sm:w-fit">
      <span className="text-cyan">⚡</span> ProjectHUB — created by <b className="font-semibold text-ink">Neel Somani</b>
    </div>
  );
}
