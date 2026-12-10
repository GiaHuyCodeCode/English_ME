import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { HERO_ULTI_CAST } from '../components/exercises/vocabulary-blocks/hero-identity/ultimates.ts';
import { STAGING_PAYLOAD, stagePhases } from '../components/exercises/vocabulary-blocks/hero-identity/stagings.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { createPixelFxLayer, FINISHER_MAX_S } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';

const heroes = Object.entries(HERO_IDENTITY);
const payload = (cast) => {
  const part = cast[{ a: 1, b: 2, c: 3 }[STAGING_PAYLOAD[cast[0]]]];
  return typeof part === 'string' ? part : part.fx;
};

test('every hero has a cast, spread over the twelve stagings as briefed', () => {
  assert.deepEqual(Object.keys(HERO_ULTI_CAST).sort(), heroes.map(([id]) => id).sort());
  const count = {};
  for (const [k] of Object.values(HERO_ULTI_CAST)) count[k] = (count[k] ?? 0) + 1;
  assert.deepEqual(count, { K1: 11, K2: 6, K3: 6, K4: 4, K5: 4, K6: 15, K7: 10, K8: 8, K9: 11, K10: 7, K11: 9, K12: 9 });
});

test('an impact frame only where one decisive contact ends the ultimate', () => {
  for (const [id, h] of heroes) {
    const flashes = h.ulti.phases.filter((p) => p.fx === 'impactFrame').length;
    assert.equal(flashes, ['K3', 'K4', 'K6', 'K7', 'K9'].includes(h.ulti.staging) ? 1 : 0, `${id} ${h.ulti.staging}`);
  }
});

test('school mates on the same staging land a different payload', () => {
  const seen = new Map();
  for (const [id, h] of heroes) {
    const key = `${h.school}:${h.ulti.staging}:${payload(HERO_ULTI_CAST[id])}`;
    assert.ok(!seen.has(key), `${seen.get(key)} and ${id} look alike (${key})`);
    seen.set(key, id);
  }
});

test('phases keep their order and every cast effect exists', () => {
  for (const cast of Object.values(HERO_ULTI_CAST)) {
    const phases = stagePhases(cast);
    for (const [i, p] of phases.entries()) {
      assert.ok(PFX[p.fx], p.fx);
      assert.ok(i === 0 || p.start >= phases[i - 1].start);
    }
  }
});

test('no ordinary technique effect is shared by more than twelve techniques', () => {
  const use = {};
  for (const [, h] of heroes) for (const t of h.techniques) for (const c of t.cues) use[c.fx] = (use[c.fx] ?? 0) + 1;
  const over = Object.entries(use).filter(([, n]) => n > 12);
  assert.deepEqual(over, []);
});

test('a finisher is over within the time limit', () => {
  assert.equal(FINISHER_MAX_S, 0.8);
  const layer = createPixelFxLayer();
  const fits = [];
  const at = { x: 200, y: 100, floorY: 140, scale: 1, seed: 1 };
  for (const [id, h] of heroes.slice(0, 5)) {
    layer.reset();
    layer.technique(id, 'finisher', undefined, at, 0, true, 3);
    fits.push(...layer.lifetimes().map((s) => ({ id, s, loops: h.finisher.cues.length })));
  }
  assert.ok(fits.length > 0);
  for (const f of fits) assert.ok(f.s <= FINISHER_MAX_S + 0.01, `${f.id} lasts ${f.s}`);
});
