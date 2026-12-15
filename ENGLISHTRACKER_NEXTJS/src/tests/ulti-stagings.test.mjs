import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { HERO_ULTI_CAST } from '../components/exercises/vocabulary-blocks/hero-identity/ultimates.ts';
import * as stagingsMod from '../components/exercises/vocabulary-blocks/hero-identity/stagings.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { createPixelFxLayer, FINISHER_MAX_S } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';

const { stagePhases } = stagingsMod;

const EXPECTED_DIRECTORS = [
  'D01_DOMAIN_OVERRIDE',
  'D02_DUAL_ELEMENT',
  'D03_IAIDO_DELAYED',
  'D04_CRITTER_SWARM',
  'D05_BEAM_OVERDRIVE',
  'D06_CHRONO_GLITCH',
  'D07_COLOSSAL_DROP',
  'D08_FORTRESS_COUNTER',
  'D09_SPEED_BLITZ',
  'D10_THEATRICAL_FINALE',
];

const heroes = Object.entries(HERO_IDENTITY);
const payload = (cast, h) => {
  const slot = stagingsMod.STAGING_PAYLOAD?.[cast[0]];
  if (slot) {
    const part = cast[{ a: 1, b: 2, c: 3 }[slot]];
    return typeof part === 'string' ? part : part.fx;
  }
  return h.ulti.phases.at(-1)?.fx;
};

test('every hero has a cast and is assigned to one of the 10 Ulti Director Archetypes (>= 4 each)', () => {
  assert.equal(heroes.length, 100);
  assert.deepEqual(Object.keys(HERO_ULTI_CAST).sort(), heroes.map(([id]) => id).sort());

  const exported = stagingsMod.ULTI_DIRECTORS;
  assert.ok(exported, 'stagings.ts must export ULTI_DIRECTORS');
  const directorList = Array.isArray(exported) ? exported : Object.keys(exported);
  assert.deepEqual([...directorList].sort(), [...EXPECTED_DIRECTORS].sort());

  const count = {};
  for (const [id, h] of heroes) {
    const director = h.ulti.director;
    assert.ok(
      EXPECTED_DIRECTORS.includes(director),
      `${id} must declare a valid UltiDirectorId in HERO_IDENTITY[id].ulti.director, got ${String(director)}`,
    );
    count[director] = (count[director] ?? 0) + 1;
  }
  for (const d of EXPECTED_DIRECTORS) {
    assert.ok((count[d] ?? 0) >= 4, `director ${d} must have at least 4 heroes, got ${count[d] ?? 0}`);
  }
});

test('impactFrame is reserved for 18-22 heavyweight ultimates across the 100 heroes', () => {
  let count = 0;
  for (const [id, h] of heroes) {
    const flashes = h.ulti.phases.filter((p) => p.fx === 'impactFrame').length;
    assert.ok(flashes <= 1, `${id} has ${flashes} impactFrames (max 1)`);
    if (flashes > 0) count++;
  }
  assert.ok(count >= 18 && count <= 22, `expected 18 <= impactFrame hero count <= 22, got ${count}`);
});

test('school mates on the same staging or director land a different payload', () => {
  const seen = new Map();
  for (const [id, h] of heroes) {
    const group = h.ulti.director ?? h.ulti.staging;
    const key = `${h.school}:${group}:${payload(HERO_ULTI_CAST[id], h)}`;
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
