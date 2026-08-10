// db.js — Supabase as the persistent database
//
// WHY SUPABASE:
//   Static sites have no server to hide secrets behind, so any token you
//   embed in the page is visible. Supabase solves this properly:
//   - The ANON key (public, embedded) can ONLY read — Supabase's Row Level
//     Security policy on the server rejects any write/delete from it
//   - The SERVICE key (secret, NOT embedded here) stays in Supabase only
//   - The password gate on this frontend controls the UI; Supabase RLS
//     controls the actual data — two independent layers
//
// SETUP (one time, ~5 minutes):
//   See README.md → "Supabase setup" for the full walkthrough.
//
// FUTURE UPDATE: to swap for a different backend, keep the same
//   { loadProjects, saveProject, deleteProject, updateProject } exports.

const TABLE = 'projects';

function getCreds() {
  return {
    url:     (window.__PH_SUPABASE_URL__  || '').trim(),
    anonKey: (window.__PH_SUPABASE_ANON__ || '').trim(),
  };
}

function isConfigured(url) {
  return url && url !== '__SUPABASE_URL__' && url.startsWith('https://');
}

// ── Generic fetch wrapper ────────────────────────────────────────────────────

async function sbFetch(path, opts = {}) {
  const { url, anonKey } = getCreds();
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...opts,
    headers: {
      'apikey': anonKey,
      'Authorization': `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation',
      ...(opts.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(`Supabase ${res.status}: ${body.message || body.hint || JSON.stringify(body)}`);
  }
  // 204 No Content has no body
  if (res.status === 204) return null;
  return res.json();
}

// ── PUBLIC API ───────────────────────────────────────────────────────────────

export async function loadProjects() {
  const { url } = getCreds();

  if (!isConfigured(url)) {
    console.warn('[ProjectHUB] Supabase not configured — using localStorage (dev mode)');
    return loadLocal();
  }

  try {
    console.log('[ProjectHUB] Loading from Supabase…');
    const rows = await sbFetch(`${TABLE}?order=seq.asc&select=*`);
    console.log(`[ProjectHUB] Loaded ${rows.length} projects ✓`);
    saveLocal(rows); // cache locally for instant next render
    return rows;
  } catch (err) {
    console.error('[ProjectHUB] Load failed:', err.message);
    return loadLocal(); // graceful fallback
  }
}

export async function insertProject(project) {
  const { url } = getCreds();
  if (!isConfigured(url)) { saveLocal([...loadLocal(), project]); return; }

  const rows = await sbFetch(TABLE, {
    method: 'POST',
    body: JSON.stringify(project),
  });
  syncLocal(rows);
  return rows?.[0];
}

export async function updateProjectInDb(id, data) {
  const { url } = getCreds();
  if (!isConfigured(url)) {
    saveLocal(loadLocal().map(p => p.id === id ? { ...p, ...data } : p));
    return;
  }

  const rows = await sbFetch(`${TABLE}?id=eq.${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  syncLocal(rows);
}

export async function deleteProjectFromDb(id) {
  const { url } = getCreds();
  if (!isConfigured(url)) {
    saveLocal(loadLocal().filter(p => p.id !== id));
    return;
  }

  await sbFetch(`${TABLE}?id=eq.${id}`, { method: 'DELETE' });
  saveLocal(loadLocal().filter(p => p.id !== id));
}

// ── localStorage helpers (cache + dev fallback) ───────────────────────────────

const LS_KEY = 'projectHub.items';
const LS_SEQ = 'projectHub.seq';

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; }
  catch { return []; }
}

function saveLocal(items) {
  if (Array.isArray(items)) localStorage.setItem(LS_KEY, JSON.stringify(items));
}

function syncLocal(rows) {
  if (!rows) return;
  const local = loadLocal();
  const updated = local.map(p => rows.find(r => r.id === p.id) || p);
  rows.forEach(r => { if (!updated.find(p => p.id === r.id)) updated.push(r); });
  saveLocal(updated);
}

export function nextSeq() {
  const n = parseInt(localStorage.getItem(LS_SEQ) || '0', 10) + 1;
  localStorage.setItem(LS_SEQ, String(n));
  return n;
}
