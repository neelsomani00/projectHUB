import { useEffect, useState } from 'react';

// Visible only at ?debug=1 — e.g. https://yoursite.com/?debug=1
export default function DebugPanel() {
  const [show, setShow]   = useState(false);
  const [rows, setRows]   = useState([]);
  const [apiRes, setApiRes] = useState(null);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('debug')) return;
    setShow(true);

    const url  = window.__PH_SUPABASE_URL__  || '';
    const anon = window.__PH_SUPABASE_ANON__ || '';
    const hash = window.__PH_HASH__          || '';

    const check = (val, placeholder) =>
      !val              ? '❌ missing' :
      val === placeholder ? '❌ still placeholder — workflow may not have run' :
      `✅ ${val.slice(0, 22)}…`;

    setRows([
      { k: 'SUPABASE_URL',  v: check(url,  '__SUPABASE_URL__')  },
      { k: 'SUPABASE_ANON', v: check(anon, '__SUPABASE_ANON__') },
      { k: 'PASSWORD_HASH', v: check(hash, '__PASSWORD_HASH__') },
    ]);

    // Live test: try to read from Supabase
    if (url && url !== '__SUPABASE_URL__') {
      fetch(`${url}/rest/v1/projects?select=id&limit=1`, {
        headers: { apikey: anon, Authorization: `Bearer ${anon}` },
      }).then(async r => {
        const body = await r.json().catch(() => null);
        setApiRes(r.ok
          ? `✅ Supabase connected — HTTP ${r.status}`
          : `❌ HTTP ${r.status}: ${JSON.stringify(body)}`
        );
      }).catch(e => setApiRes(`❌ Network error: ${e.message}`));
    } else {
      setApiRes('⚠ URL not configured — skipping live test');
    }
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-16 left-4 z-50 w-[380px] rounded-[10px] border border-cyan/30 bg-bg2 p-4 shadow-2xl font-mono text-[11px]">
      <div className="mb-2 text-[10px] uppercase tracking-widest text-cyan">ProjectHUB Debug</div>
      {rows.map((r, i) => (
        <div key={i} className="mb-1 flex gap-2">
          <span className="w-[130px] shrink-0 text-ink-faint">{r.k}</span>
          <span className="text-ink break-all">{r.v}</span>
        </div>
      ))}
      {apiRes && (
        <div className="mt-2 border-t border-border-soft pt-2 text-ink">{apiRes}</div>
      )}
      <div className="mt-2 text-[10px] text-ink-faint">Remove ?debug=1 from URL to hide</div>
    </div>
  );
}
