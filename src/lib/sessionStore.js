// sessionStore.js
// In-progress session persistence so a page reload doesn't lose progress.
//
// This is DISTINCT from src/lib/leadStore.js: that persists submitted leads for
// a downstream CRM; this only holds the current visitor's transient assessment
// state (step/page, answers, computed result, gate status) so they can resume.
//
// Storage backend: sessionStorage (NOT localStorage). sessionStorage survives
// page reloads and back/forward navigation within the same tab, but is cleared
// automatically when the tab/browser is closed — so a returning visitor always
// starts fresh, while an in-session refresh still resumes where they left off.
//
// State is stored under a single namespaced key. The 24h age check is kept as a
// secondary guard for very long-lived tabs (sessionStorage itself has no TTL).

const STORAGE_KEY = "saas-growth-finder-state";
const MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Load the saved session state, or null if absent/stale/unparseable.
 * Stale (>24h old) entries are discarded on read.
 */
export function loadSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const envelope = JSON.parse(raw);
    if (!envelope || !envelope.savedAt || !envelope.state) return null;

    const age = Date.now() - new Date(envelope.savedAt).getTime();
    if (!Number.isFinite(age) || age > MAX_AGE_MS) {
      clearSession();
      return null;
    }
    return envelope.state;
  } catch {
    return null;
  }
}

/** Persist the given app state under the namespaced key with a timestamp. */
export function saveSession(state) {
  try {
    const envelope = { savedAt: new Date().toISOString(), state };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    // Storage may be unavailable (private mode / iframe restrictions) — the
    // app still works in-memory; we just can't resume after reload.
  }
}

/** Remove any saved session state (used by "Start Over"). */
export function clearSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
