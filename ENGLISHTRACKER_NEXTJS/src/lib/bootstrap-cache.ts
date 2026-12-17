/**
 * Persists the last successful /api/bootstrap payload in IndexedDB so a returning user sees their
 * lists instantly while fresh data loads in the background (stale-while-revalidate).
 *
 * IndexedDB (not localStorage) because the payload can exceed the ~5MB localStorage quota.
 * Every call is best-effort: private mode, blocked storage or quota errors just mean "no cache".
 */

const DB_NAME = 'et-cache';
const STORE = 'bootstrap';
const DB_VERSION = 1;
// Never show data older than this as a placeholder.
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

interface CacheEntry {
  savedAt: number;
  data: unknown;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onabort = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export function bootstrapCacheKey(user: { username?: string; role?: string } | null | undefined): string | null {
  if (!user?.username || !user.role) return null;
  return `${user.role}:${user.username.trim().toLowerCase()}`;
}

export async function readBootstrapCache(key: string): Promise<unknown | null> {
  const entry = await withStore<CacheEntry>('readonly', (s) => s.get(key));
  if (!entry || typeof entry.savedAt !== 'number' || Date.now() - entry.savedAt > MAX_AGE_MS) return null;
  return entry.data ?? null;
}

export async function writeBootstrapCache(key: string, data: unknown): Promise<void> {
  const entry: CacheEntry = { savedAt: Date.now(), data };
  await withStore('readwrite', (s) => s.put(entry, key));
}

export async function updateBootstrapCacheSnapshot(
  user: { username?: string; role?: string } | null | undefined,
  updater: (prev: Record<string, any>) => Record<string, any> | null,
): Promise<void> {
  const key = bootstrapCacheKey(user);
  if (!key) return;
  const existing = await readBootstrapCache(key);
  if (!existing || typeof existing !== 'object' || Array.isArray(existing)) return;
  const next = updater({ ...(existing as Record<string, any>) });
  if (next === null) {
    await withStore('readwrite', (s) => s.delete(key));
    return;
  }
  await writeBootstrapCache(key, next);
}

/** Key of the class-wide lesson list kept for offline practice without a signed-in student. */
const LIBRARY_KEY = 'library:assignments';

export async function writeOfflineLibrary(assignments: unknown[]): Promise<void> {
  await writeBootstrapCache(LIBRARY_KEY, { assignments });
}

export async function readOfflineLibrary(): Promise<{ assignments: unknown[] } | null> {
  const data = (await readBootstrapCache(LIBRARY_KEY)) as { assignments?: unknown } | null;
  return data && Array.isArray(data.assignments) && data.assignments.length ? { assignments: data.assignments } : null;
}

/** Logout wipes per-student data; the lesson library (no personal data) stays so offline practice keeps working. */
export async function clearBootstrapCache(): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      const req = tx.objectStore(STORE).openKeyCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return;
        if (cursor.key !== LIBRARY_KEY) tx.objectStore(STORE).delete(cursor.key);
        cursor.continue();
      };
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); resolve(); };
    } catch {
      db.close();
      resolve();
    }
  });
}
