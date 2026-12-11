import assert from 'node:assert/strict';
import test from 'node:test';

const listeners = new Map();
globalThis.window = {
  addEventListener: (t, f) => listeners.set(t, [...(listeners.get(t) ?? []), f]),
  removeEventListener: (t, f) => listeners.set(t, (listeners.get(t) ?? []).filter((x) => x !== f)),
};
const setOnline = (v) => Object.defineProperty(globalThis, 'navigator', { value: { onLine: v }, configurable: true });

const { subscribeOnlineStatus, getOnlineSnapshot } = await import('../hooks/useOnlineStatus.ts');

test('snapshot follows navigator.onLine', () => {
  setOnline(true);
  assert.equal(getOnlineSnapshot(), true);
  setOnline(false);
  assert.equal(getOnlineSnapshot(), false);
});

test('subscribers are notified on online/offline and removed on cleanup', () => {
  let n = 0;
  const off = subscribeOnlineStatus(() => n++);
  listeners.get('offline').forEach((f) => f());
  listeners.get('online').forEach((f) => f());
  assert.equal(n, 2);
  off();
  assert.equal(listeners.get('online').length, 0);
  assert.equal(listeners.get('offline').length, 0);
});
