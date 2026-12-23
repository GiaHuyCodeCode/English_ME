import assert from 'node:assert/strict';
import test from 'node:test';

const store = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => void store.set(k, String(v)),
  removeItem: (k) => void store.delete(k),
};
const setOnline = (v) => Object.defineProperty(globalThis, 'navigator', { value: { onLine: v }, configurable: true });
setOnline(true);

const { bffFetch, BffRequestError } = await import('../lib/api-client.ts');
const ls = await import('../lib/local-store.ts');

const failFetch = () => Promise.reject(new TypeError('Failed to fetch'));
const httpFetch = (status) => () => Promise.resolve(new Response(JSON.stringify({ message: 'x' }), { status }));

test('flagged write resolves undefined on network failure, unflagged rejects', async () => {
  globalThis.fetch = failFetch;
  assert.equal(await bffFetch('/api/x', { method: 'POST', skipWhenOffline: true }), undefined);
  await assert.rejects(() => bffFetch('/api/x', { method: 'POST' }), TypeError);
});

test('flagged write skips the request entirely while offline', async () => {
  let calls = 0;
  globalThis.fetch = () => { calls++; return failFetch(); };
  setOnline(false);
  assert.equal(await bffFetch('/api/x', { method: 'POST', skipWhenOffline: true }), undefined);
  setOnline(true);
  assert.equal(calls, 0);
});

test('real HTTP errors still throw when flagged', async () => {
  globalThis.fetch = httpFetch(500);
  await assert.rejects(() => bffFetch('/api/x', { method: 'POST', skipWhenOffline: true }), BffRequestError);
});

test('session survives a network failure and is cleared only by 401', async () => {
  const user = { username: 'an', role: 'student' };
  ls.setLocalSessionMirror(user);
  setOnline(false);
  globalThis.fetch = failFetch;
  assert.deepEqual(await ls.fetchSessionUser(true), user);
  assert.deepEqual(ls.getCurrentUser(), user);
  setOnline(true);
  globalThis.fetch = httpFetch(401);
  assert.equal(await ls.fetchSessionUser(true), null);
  assert.equal(ls.getCurrentUser(), null);
});

test('offline guest is only entered when the device holds a lesson library', async () => {
  const { isOfflineGuest, OFFLINE_GUEST_USERNAME } = await import('../lib/offline.ts');
  assert.equal(isOfflineGuest({ username: OFFLINE_GUEST_USERNAME }), true);
  assert.equal(isOfflineGuest({ username: 'an' }), false);
  ls.setLocalSessionMirror(null);
  // No IndexedDB here, so no library: no guest session may be created.
  assert.equal(await ls.enterOfflineGuest(), null);
  assert.equal(ls.getCurrentUser(), null);
});

test('changing student drops the last one\'s lessons, and a load started for them never lands', async () => {
  const boot = (id) => ({ students: [], assignments: [{ id: 'L', title: 'L', type: 'dictation' }], submissions: [{ id: `sub-${id}`, assignmentId: 'L', studentId: id }] });
  const json = (data) => new Response(JSON.stringify(data), { status: 200 });
  ls.setLocalSessionMirror({ username: 'an', role: 'student', studentId: 'A' });
  globalThis.fetch = async () => json(boot('A'));
  assert.equal(await ls.hydrateFromBackend(true), true);
  assert.deepEqual(ls.getSubmissions().map((s) => s.id), ['sub-A']);

  let answerLate;
  globalThis.fetch = () => new Promise((resolve) => { answerLate = () => resolve(json(boot('A'))); });
  ls.setLocalSessionMirror({ username: 'an', role: 'student', studentId: 'A' });
  assert.equal(ls.getAssignments().length, 1, 'the same student keeps their data');
  ls.setLocalSessionMirror({ username: 'binh', role: 'student', studentId: 'B' });
  assert.deepEqual([ls.getAssignments().length, ls.getSubmissions().length], [0, 0]);
  const forB = ls.hydrateFromBackend();
  ls.setLocalSessionMirror({ username: 'chi', role: 'student', studentId: 'C' });
  globalThis.fetch = async () => json(boot('C'));
  answerLate();
  assert.equal(await forB, true);
  assert.deepEqual(ls.getSubmissions().map((s) => s.id), ['sub-C']);
});
