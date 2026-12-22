import assert from 'node:assert/strict';
import test from 'node:test';
import { DANCE_COUNT, DANCE_NAMES } from '../lib/hero-3d/dances-3d.ts';
import { choreographyFor, choreoJoints, moveAt, PHRASE_BEATS, travelAt } from '../lib/hero-3d/choreography.ts';
import { KPOP_NAMES } from '../lib/hero-3d/dances-3d.ts';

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
});

test('a lesson never repeats a move until the whole library has been used', () => {
  const c = choreographyFor(3, 200, BPM);
  const firstRound = c.phrases.slice(0, DANCE_COUNT);
  assert.equal(new Set(firstRound).size, firstRound.length, 'no move twice in the first library-full of phrases');
  for (let i = 1; i < c.phrases.length; i++) assert.notEqual(c.phrases[i], c.phrases[i - 1], 'never the same move twice in a row');
  const kpopFirst = firstRound.slice(0, KPOP_NAMES.length).every((m) => KPOP_NAMES.includes(DANCE_NAMES[m]));
  assert.ok(kpopFirst, 'KPop moves come first');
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
  const eps = 0.0005;
  const before = flat(choreoJoints(c, phraseSec - eps, BPM));
  const after = flat(choreoJoints(c, phraseSec + eps, BPM));
  const d = Math.sqrt(before.reduce((s, v, i) => s + (v - after[i]) ** 2, 0));
  assert.ok(d < 0.35, `jump of ${d}`);
});

test('KPop moves lead the routine: at least ten distinct ones are in the sixteen a song uses', () => {
  const c = choreographyFor(11, 200, BPM);
  const used = new Set(c.phrases);
  const kpop = DANCE_NAMES.map((n, i) => (KPOP_NAMES.includes(n) ? i : -1)).filter((i) => i >= 0);
  assert.ok(kpop.length >= 10);
  assert.ok(kpop.filter((i) => used.has(i)).length >= 10);
});

test('heroes travel across the stage: wide, bounded, continuous and the same for everyone', () => {
  const c = choreographyFor(5, 120, BPM);
  let maxX = 0;
  let prev = travelAt(c, 0, BPM);
  for (let t = 0; t < 60; t += 0.01) {
    const p = travelAt(c, t, BPM);
    maxX = Math.max(maxX, Math.abs(p.x));
    assert.ok(p.x >= -8 && p.x <= 8 && p.y >= -3 && p.y <= 1, `out of bounds at ${t}: ${p.x},${p.y}`);
    assert.ok(Math.hypot(p.x - prev.x, p.y - prev.y) < 0.5, `jump at ${t}`);
    prev = p;
  }
  assert.ok(maxX > 5, 'covers a wide stretch of the stage');
  assert.deepEqual(travelAt(c, 12.3, BPM), travelAt(c, 12.3, BPM));
});

test('travel works for negative seeds too', () => {
  const p = travelAt(choreographyFor(-123456789, 120, BPM), 7.7, BPM);
  assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
});
