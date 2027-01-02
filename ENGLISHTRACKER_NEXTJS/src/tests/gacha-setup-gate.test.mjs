import assert from 'node:assert/strict';
import test from 'node:test';

const mem = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};

const gate = await import('../lib/gacha/setup-gate.ts');
const { parsePlayStyle, serializePlayStyle } = await import('../lib/gacha/play-style.ts');

test('with nothing chosen the play style is Normal with Random heroes', async () => {
  const { DEFAULT_PLAY_STYLE } = await import('../lib/gacha/play-style.ts');
  assert.deepEqual(DEFAULT_PLAY_STYLE, { mode: 'NORMAL', hero: 'RANDOM' });
});

test('play style survives a serialize/parse round trip and rejects junk', () => {
  const fixed = { mode: 'CINEMATIC', hero: 'FIXED', fixedHeroId: 'azure_blade' };
  assert.deepEqual(parsePlayStyle(serializePlayStyle(fixed)), fixed);
  const mine = { mode: 'NORMAL', hero: 'RANDOM', avatarId: 'dumpling_chef' };
  assert.deepEqual(parsePlayStyle(serializePlayStyle(mine)), mine);
  assert.deepEqual(parsePlayStyle('{"mode":"NORMAL","hero":"FIXED"}'), { mode: 'NORMAL', hero: 'RANDOM' });
  assert.equal(parsePlayStyle('nope'), null);
  assert.equal(parsePlayStyle(null), null);
});

test('battle mode follows the chosen play style mode', () => {
  assert.equal(gate.battleModeFor('NORMAL'), 'normal');
  assert.equal(gate.battleModeFor('CINEMATIC'), 'cinematic');
});
