// gistDb.js — GitHub Gist as a persistent database
//
// READ  : uses the raw Gist URL (no CORS issues, no token needed)
// WRITE : uses GitHub API PATCH with a token (requires GIST_TOKEN secret)
//
// Both the Gist ID and token come from window globals injected by the Vite
// plugin (vite.config.js) so esbuild can't constant-fold them away.
//
// FUTURE UPDATE: swap this file for Supabase/Firebase — keep the same
// { loadFromGist, saveToGist } exports and nothing else needs to change.

// The filename inside your Gist — must match EXACTLY what you named it
// when you created the Gist on github.com. Check your Gist and update this
// if it's different (e.g. 'data.json', 'projecthub.json', etc.)
const GIST_FILE = 'projects.json';

const LS_KEY = 'projectHub.items';
const LS_SEQ = 'projectHub.seq';

function getCreds() {
  const gistId = (window.__PH_GIST_ID__ || '').trim();
  const token   = (window.__PH_TOKEN__   || '').trim();
  return { gistId, token };
}

function isConfigured(gistId) {
  return gistId && gistId !== '__GIST_ID__' && gistId.length > 10;
}

// ── LOAD ────────────────────────────────────────────────────────────────────

export async function loadFromGist() {
  const { gistId, token } = getCreds();

  if (!isConfigured(gistId)) {
    console.warn('[ProjectHUB] Gist not configured — using localStorage. This is normal in dev mode.');
    return loadLocal();
  }

  // Strategy 1: GitHub API (gives us the file list so we can find the right filename)
  try {
    console.log('[ProjectHUB] Fetching from Gist API…', gistId);
    const headers = { Accept: 'application/vnd.github+json' };
    // Include token in read too if available — avoids rate limiting
    if (token && token !== '__GITHUB_TOKEN__') {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`https://api.github.com/gists/${gistId}`, {
      headers,
      cache: 'no-store',
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(`GitHub API ${res.status}: ${body.message || 'check your GIST_ID secret'}`);
    }

    const data = await res.json();

    // Log available files so you can see what's actually in your Gist
    const fileNames = Object.keys(data.files || {});
    console.log('[ProjectHUB] Gist files found:', fileNames);

    // Try exact name first, then case-insensitive fallback
    let file = data.files[GIST_FILE];
    if (!file) {
      const match = fileNames.find(f => f.toLowerCase() === GIST_FILE.toLowerCase());
      if (match) {
        console.warn(`[ProjectHUB] File "${GIST_FILE}" not found, using "${match}" instead.`);
        file = data.files[match];
      }
    }

    if (!file) {
      console.error(
        `[ProjectHUB] No file named "${GIST_FILE}" in your Gist.\n` +
        `Files available: ${fileNames.join(', ')}\n` +
        `Either rename the file in your Gist to "${GIST_FILE}" or update GIST_FILE in src/lib/gistDb.js`
      );
      return loadLocal();
    }

    // If content is truncated (>1MB gists) fetch via raw_url
    const content = file.truncated
      ? await fetch(file.raw_url, { cache: 'no-store' }).then(r => r.text())
      : file.content;

    if (!content || content.trim() === '') return [];

    const parsed = JSON.parse(content);
    console.log(`[ProjectHUB] Loaded ${parsed.length} projects from Gist ✓`);

    // Cache locally for instant renders on next open
    saveLocal(parsed);
    return parsed;

  } catch (err) {
    console.error('[ProjectHUB] Gist load failed:', err.message);
    console.warn('[ProjectHUB] Falling back to localStorage cache');
    return loadLocal();
  }
}

// ── SAVE ────────────────────────────────────────────────────────────────────

export async function saveToGist(items) {
  const { gistId, token } = getCreds();

  // Always save to local cache first (instant, never fails)
  saveLocal(items);

  if (!isConfigured(gistId)) {
    console.warn('[ProjectHUB] Gist not configured — saved to localStorage only (dev mode)');
    return;
  }

  if (!token || token === '__GITHUB_TOKEN__') {
    throw new Error(
      'GIST_TOKEN secret is missing or not injected. ' +
      'Check Settings → Secrets → Actions → GIST_TOKEN exists and the workflow ran.'
    );
  }

  console.log('[ProjectHUB] Saving to Gist…');

  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    method: 'PATCH',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      files: {
        // Always write to the exact filename the Gist was created with
        [GIST_FILE]: { content: JSON.stringify(items, null, 2) },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      `Gist save failed (HTTP ${res.status}): ${body.message || 'unknown error'}. ` +
      `Check your GIST_TOKEN has "Gists: Read and write" permission.`
    );
  }

  console.log(`[ProjectHUB] Saved ${items.length} projects to Gist ✓`);
}

// ── localStorage helpers ─────────────────────────────────────────────────────

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; }
  catch { return []; }
}

function saveLocal(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function nextSeq() {
  const n = parseInt(localStorage.getItem(LS_SEQ) || '0', 10) + 1;
  localStorage.setItem(LS_SEQ, String(n));
  return n;
}
