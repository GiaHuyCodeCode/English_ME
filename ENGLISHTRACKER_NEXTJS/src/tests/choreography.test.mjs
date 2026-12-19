import assert from 'node:assert/strict';
import test from 'node:test';
import { DANCE_COUNT, DANCE_NAMES } from '../lib/hero-3d/dances-3d.ts';
import { choreographyFor, choreoJoints, moveAt, PHRASE_BEATS } from '../lib/hero-3d/choreography.ts';

const BPM = 100;
const flat = (j) => [j.rootYaw, j.hipsY, ...j.spine, ...j.head, ...j.armL, ...j.armR, ...j.legL, ...j.legR];

test('the library holds at least 24 named moves with unique names', () => {
  assert.ok(DANCE_COUNT >= 24);
  assert.equal(DANCE_NAMES.length, DANCE_COUNT);
  assert.equal(new Set(DANCE_NAMES).size, DANCE_COUNT);
});

test('a choreography is deterministic per seed and differs between seeds', () => {
  const a = choreographyFor(7, 120, BPM);
  assert.deepEqual(choreographyFor(7, 120, BPM), a);
  assert.notDeepEqual(choreographyFor(8, 120, BPM).phrases, a.phrases);
});

test('it covers the whole song in whole phrases', () => {
  const c = choreographyFor(3, 95, BPM);
  const phraseSec = (PHRASE_BEATS * 60) / BPM;
  assert.ok(c.phrases.length * phraseSec >= 95);
  assert.ok((c.phrases.length - 1) * phraseSec < 95);
});

test('the same move never plays twice in a row', () => {
  for (let seed = 0; seed < 30; seed++) {
    const { phrases } = choreographyFor(seed, 150, BPM);
    for (let i = 1; i < phrases.length; i++) assert.notEqual(phrases[i], phrases[i - 1], `seed ${seed} phrase ${i}`);
  }
});

test('a two minute song uses many different moves and repeats its chorus', () => {
  const { phrases } = choreographyFor(11, 120, BPM);
  assert.ok(new Set(phrases).size >= 10, 'variety');
  const seen = new Map();
  let repeatedStretch = false;
  for (let i = 0; i + 3 < phrases.length; i++) {
    const key = phrases.slice(i, i + 4).join(',');
    if (seen.has(key) && seen.get(key) !== i) repeatedStretch = true;
    seen.set(key, i);
  }
  assert.ok(repeatedStretch, 'a four-phrase pattern comes back');
});

test('moveAt follows the phrase grid', () => {
  const c = choreographyFor(5, 100, BPM);
  const phraseSec = (PHRASE_BEATS * 60) / BPM;
  assert.equal(moveAt(c, 0.1, BPM).move, c.phrases[0]);
  assert.equal(moveAt(c, phraseSec * 2 + 0.1, BPM).move, c.phrases[2]);
  assert.equal(moveAt(c, 9999, BPM).move, c.phrases[c.phrases.length - 1]);
});

test('moves crossfade: pose is continuous across a phrase boundary', () => {
  const c = choreographyFor(5, 100, BPM);
  const phraseSec = (PHRASE_BEATS * 60) / BPM;
  const eps = 0.004;
  const before = flat(choreoJoints(c, phraseSec - eps, BPM));
  const after = flat(choreoJoints(c, phraseSec + eps, BPM));
  const d = Math.sqrt(before.reduce((s, v, i) => s + (v - after[i]) ** 2, 0));
  assert.ok(d < 0.35, `jump of ${d}`);
});
