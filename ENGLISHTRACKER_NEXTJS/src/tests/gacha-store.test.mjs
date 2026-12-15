import assert from 'node:assert/strict';
import test from 'node:test';

const mem = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });

const calls = [];
let serverState = null;
const json = (body, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));
globalThis.fetch = (url, init = {}) => {
  const method = (init.method || 'GET').toUpperCase();
  calls.push({ url: String(url), method, body: init.body ? JSON.parse(init.body) : null });
  if (String(url).endsWith('/api/gacha/state')) return json(serverState);
  if (String(url).endsWith('/api/gacha/open')) return json({ openingId: 1, heroId: 'azure_blade', isNew: true, mpGained: 0, starBefore: 1, starAfter: 1, pityAfter: 1, coinsAfter: 100, legendary: false });
  return json({});
};

const store = await import('../lib/gacha/store.ts');
const { DEFAULT_PLAY_STYLE } = await import('../lib/gacha/play-style.ts');

const baseState = () => ({
  coins: 500, cards: [], pity: 0, pityScope: null, bagsToday: 0, dailyLimit: 5, starterLeft: 4, freeKhamPha: 0, freeThuong: 0,
  goal: { words: 0, target: 50, claimed: false, streak: 0 }, shop: [],
  config: { factMode: 'BI', weeklySchool: 'ki', animeEnabled: [] }, playStyle: null,
});

test('play style defaults to Normal + Random from chest', () => {
  assert.deepEqual(store.getPlayStyle(), { mode: 'NORMAL', hero: 'RANDOM' });
  assert.deepEqual(DEFAULT_PLAY_STYLE, { mode: 'NORMAL', hero: 'RANDOM' });
});

test('a saved play style survives a refresh from the server', async () => {
  serverState = baseState();
  await store.savePlayStyle({ mode: 'CINEMATIC', hero: 'FIXED', fixedHeroId: 'azure_blade' });
  await store.refreshGachaState();
  assert.deepEqual(store.getPlayStyle(), { mode: 'CINEMATIC', hero: 'FIXED', fixedHeroId: 'azure_blade' });
  assert.equal(store.getGachaState().coins, 500);
  const put = calls.find((c) => c.method === 'PUT' && c.url.endsWith('/api/gacha/prefs'));
  assert.ok(put, 'preference was sent to the server');
});

test('the server copy of the play style is used when present', async () => {
  serverState = { ...baseState(), playStyle: JSON.stringify({ mode: 'NORMAL', hero: 'RANDOM' }) };
  await store.refreshGachaState();
  assert.deepEqual(store.getPlayStyle(), { mode: 'NORMAL', hero: 'RANDOM' });
});

test('two openings use different idempotency keys', async () => {
  serverState = baseState();
  calls.length = 0;
  const req = { kind: 'THUONG', scopeType: 'SCHOOL', scopeId: 'breathing' };
  await store.openBag(req);
  await store.openBag(req);
  const keys = calls.filter((c) => c.url.endsWith('/api/gacha/open')).map((c) => c.body.idempotencyKey);
  assert.equal(keys.length, 2);
  assert.notEqual(keys[0], keys[1]);
  assert.ok(keys.every((k) => typeof k === 'string' && k.length >= 8));
});

test('a retry after a network failure reuses the same key', async () => {
  const realFetch = globalThis.fetch;
  let failOnce = true;
  calls.length = 0;
  globalThis.fetch = (url, init) => {
    if (String(url).endsWith('/api/gacha/open')) {
      if (failOnce) {
        failOnce = false;
        calls.push({ url: String(url), body: JSON.parse(init.body) });
        return Promise.reject(new TypeError('Failed to fetch'));
      }
    }
    return realFetch(url, init);
  };
  const req = { kind: 'KHAM_PHA', scopeType: 'SCHOOL', scopeId: 'ki' };
  await assert.rejects(() => store.openBag(req));
  await store.openBag(req);
  const keys = calls.map((c) => c.body.idempotencyKey);
  assert.equal(keys.length, 2);
  assert.equal(keys[0], keys[1]);
  globalThis.fetch = realFetch;
  // after success the next opening gets a fresh key
  await store.openBag(req);
  assert.notEqual(calls.at(-1)?.body?.idempotencyKey, keys[0]);
});

test('resetGachaState forgets the previous student heroes and play style', async () => {
  const store = await import('../lib/gacha/store.ts');
  store.applyBootstrapConfig({ factMode: 'EN' });
  store.resetGachaState();
  assert.deepEqual(store.getGachaState().cards, []);
  assert.equal(store.getGachaState().coins, 0);
  assert.deepEqual(store.getPlayStyle(), { mode: 'NORMAL', hero: 'RANDOM' });
});
