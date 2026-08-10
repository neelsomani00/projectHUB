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

// Supabase column is "description" (desc is a reserved SQL keyword).
// These two functions translate between the app's internal "desc" and the DB column.
function fromDb(row) {
  if (!row) return row;
  const { description, created_at, ...rest } = row;
  return { ...rest, desc: description ?? '' };
}

function toDb(obj) {
  // Strip any "desc" key and replace with "description"
  // Also strip "id", "seq", "created_at" from partial updates if not needed
  const { desc, ...rest } = obj;
  const result = { ...rest };
  // Only include description if desc was actually in the object
  if ('desc' in obj) result.description = desc ?? '';
  return result;
}

async function sbFetch(path, opts = {}) {
  const { url, anonKey } = getCreds();
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...opts,
    headers: {
      'apikey':        anonKey,
      'Authorization': `Bearer ${anonKey}`,
      'Content-Type':  'application/json',
      'Prefer':        'return=representation',
      ...(opts.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(`Supabase ${res.status}: ${body.message || body.hint || JSON.stringify(body)}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

// ── PUBLIC API ────────────────────────────────────────────────────────────────

export async function loadProjects() {
  const { url } = getCreds();
  if (!isConfigured(url)) {
    console.warn('[ProjectHUB] Supabase not configured — using localStorage (dev mode)');
    return loadLocal();
  }
  try {
    const rows = await sbFetch(`${TABLE}?order=seq.asc&select=*`);
    const mapped = rows.map(fromDb);
    saveLocal(mapped);
    return mapped;
  } catch (err) {
    console.error('[ProjectHUB] Load failed:', err.message);
    return loadLocal();
  }
}

export async function insertProject(project) {
  const { url } = getCreds();
  if (!isConfigured(url)) { saveLocal([...loadLocal(), project]); return; }
  const rows = await sbFetch(TABLE, {
    method: 'POST',
    body: JSON.stringify(toDb(project)),
  });
  return rows ? fromDb(rows[0]) : project;
}

export async function updateProjectInDb(id, data) {
  const { url } = getCreds();
  if (!isConfigured(url)) {
    saveLocal(loadLocal().map(p => p.id === id ? { ...p, ...data } : p));
    return;
  }
  await sbFetch(`${TABLE}?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(toDb(data)),
  });
}

export async function deleteProjectFromDb(id) {
  const { url } = getCreds();
  if (!isConfigured(url)) {
    saveLocal(loadLocal().filter(p => p.id !== id));
    return;
  }
  await sbFetch(`${TABLE}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  saveLocal(loadLocal().filter(p => p.id !== id));
}

// ── localStorage helpers ──────────────────────────────────────────────────────

const LS_KEY = 'projectHub.items';
const LS_SEQ = 'projectHub.seq';

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; }
  catch { return []; }
}

function saveLocal(items) {
  if (Array.isArray(items)) localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function nextSeq() {
  const n = parseInt(localStorage.getItem(LS_SEQ) || '0', 10) + 1;
  localStorage.setItem(LS_SEQ, String(n));
  return n;
}
