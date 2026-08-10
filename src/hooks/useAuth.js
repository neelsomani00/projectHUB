import { useCallback, useRef, useState } from 'react';
import { sha256Hex } from '../lib/crypto';

const UNLOCK_KEY = 'projectHub.unlocked';

// WHY we read from window.__PH_HASH__ instead of a JS constant:
//
// esbuild (Vite's minifier) does constant-folding. If we wrote:
//   const HASH = '__PASSWORD_HASH__';
//   if (HASH !== '__PASSWORD_HASH__') { ... }
// esbuild evaluates that to `false` at build time and deletes the whole
// auth branch — before the deploy workflow even runs its sed replacement.
// The deployed file then always shows "not configured" no matter what.
//
// Fix: a Vite plugin (vite.config.js → passwordHashPlugin) inserts a tiny
// <script>window.__PH_HASH__="__PASSWORD_HASH__";</script> into the built
// dist/index.html after bundling. The GitHub Actions workflow then replaces
// that placeholder with the real SHA-256 hash of your PASSWORD secret.
// Reading from `window` here means esbuild can't reason about the value at
// build time, so the branch survives intact.
//
// SECURITY NOTE: this is a static site — the hash is visible in page source.
// This gate stops casual visitors from editing your projects; a determined
// attacker could try to crack the hash offline. Don't store sensitive data here.
//
// FUTURE UPDATE: swap this hook for a real auth flow (signed JWT / session
// cookie from a backend) if you ever add a server. Keep the same
// requireAuth(action) call signature and no components will need to change.
function getPasswordHash() {
  return (typeof window !== 'undefined' && window.__PH_HASH__) ? window.__PH_HASH__ : '';
}

export function useAuth() {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(UNLOCK_KEY) === '1');
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const pendingAction = useRef(null);

  const openModal = useCallback(() => {
    setError('');
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    pendingAction.current = null;
  }, []);

  // Call this to wrap any mutating action. If already unlocked this session,
  // the action runs immediately. Otherwise it opens the password modal and
  // re-runs the action after a successful unlock.
  const requireAuth = useCallback(
    (action) => {
      if (unlocked) {
        action();
        return;
      }
      pendingAction.current = action;
      openModal();
    },
    [unlocked, openModal]
  );

  const submit = useCallback(async (password) => {
    if (!password) return;

    const storedHash = getPasswordHash();

    // Still showing the placeholder — the deploy workflow didn't run, or
    // Pages source is set to "Deploy from a branch" instead of "GitHub Actions".
    if (!storedHash || storedHash === '__PASSWORD_HASH__') {
      setError('No password configured. Check README → Deploying to GitHub Pages.');
      return;
    }

    const hash = await sha256Hex(password);
    if (hash === storedHash) {
      setUnlocked(true);
      sessionStorage.setItem(UNLOCK_KEY, '1');
      setModalOpen(false);
      const fn = pendingAction.current;
      pendingAction.current = null;
      if (fn) fn();
    } else {
      setError('Incorrect password.');
    }
  }, []);

  const toggleLock = useCallback(() => {
    if (unlocked) {
      setUnlocked(false);
      sessionStorage.removeItem(UNLOCK_KEY);
    } else {
      requireAuth(() => {});
    }
  }, [unlocked, requireAuth]);

  return { unlocked, modalOpen, error, requireAuth, submit, closeModal, toggleLock };
}
