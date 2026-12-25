/**
 * Thin, typed wrapper over `localStorage`.
 *
 * The demo has no backend, so this is the "database". Every access is guarded:
 * private browsing, a full quota or a disabled storage API must not crash the
 * page, they just make the app behave like a first visit.
 */
const PREFIX = 'mrclinic.portfolio.';

export function storageKey(key: string): string {
  return `${PREFIX}${key}`;
}

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(storageKey(key));
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStored<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(storageKey(key), JSON.stringify(value));
  } catch {
    // Storage unavailable or full: the request still succeeds in this tab,
    // it just will not survive a reload.
  }
}
