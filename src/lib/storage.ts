import { storedSessionV2Schema, type StoredSessionV2 } from './types';

const STORAGE_KEY = 'kompas_sensu:session:v2';

// Cache raw string -> parsed session for referentially stable useSyncExternalStore snapshots
let cachedRaw: string | null | undefined;
let cachedSession: StoredSessionV2 | null = null;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeStoredSession(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(listener);
    };
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

export function loadStoredSession(): StoredSessionV2 | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSession;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedSession = null;
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    const result = storedSessionV2Schema.safeParse(parsed);
    cachedSession = result.success ? result.data : null;
    return cachedSession;
  } catch {
    cachedRaw = null;
    cachedSession = null;
    return null;
  }
}

export function getServerStoredSession(): StoredSessionV2 | null {
  return null;
}

export function saveStoredSession(session: StoredSessionV2): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const raw = JSON.stringify(session);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedSession = session;
    notifyListeners();
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
}

export function clearStoredSession(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cachedSession = null;
    notifyListeners();
  } catch {
    // Ignore
  }
}
