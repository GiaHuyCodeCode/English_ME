import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { scriptMs } from '../components/exercises/vocabulary-blocks/cinematic-director.ts';
import { ULTI_CUTAWAY_MS, ultiCutawayScript } from '../components/exercises/vocabulary-blocks/cinematic-scripts.ts';

const ids = Object.keys(HERO_IDENTITY);

test('every hero has a 1.65 s cut-away: prop, closed eyes, glowing eyes with a palette shift, then a flash', () => {
  assert.equal(ULTI_CUTAWAY_MS, 1650);
  assert.ok(ids.length >= 90);
  for (const id of ids) {
    const script = ultiCutawayScript(id);
    assert.equal(scriptMs(script), ULTI_CUTAWAY_MS, id);
    assert.deepEqual(script.shots.map((s) => s.ms), [350, 450, 600, 250], id);
    const heroEyes = script.shots.flatMap((s) => s.layers ?? []).filter((l) => l.type === 'hero').map((l) => l.eyes);
    assert.deepEqual(heroEyes, ['closed', 'glow'], id);
    const third = script.shots[2];
    assert.notEqual(third.palette.to[0], third.palette.from[0], id);
    assert.ok(third.particles && third.particles.count > 0, id);
    const marquees = script.shots.flatMap((s) => s.layers ?? []).filter((l) => l.type === 'marquee').map((l) => l.text);
    assert.ok(marquees.includes(HERO_IDENTITY[id].ulti.name), `${id} callout`);
    assert.equal(script.shots[3].kind, 'transition');
    assert.equal(script.shots[3].exit, 'whiteout');
  }
});

test('two heroes of one staging do not get the same cut-away', () => {
  const byStaging = new Map();
  for (const id of ids) {
    const key = HERO_IDENTITY[id].ulti.staging;
    byStaging.set(key, [...(byStaging.get(key) ?? []), id]);
  }
  for (const [staging, members] of byStaging) {
    const looks = new Set(members.map((id) => JSON.stringify(ultiCutawayScript(id).shots.map((s) => [s.layers, s.palette]))));
    assert.ok(looks.size > 1 || members.length === 1, staging);
  }
});

test('a domain (K2) cut-away washes the whole screen instead of spinning a sunwheel', () => {
  const domain = ids.find((id) => HERO_IDENTITY[id].ulti.staging === 'K2');
  const plain = ids.find((id) => HERO_IDENTITY[id].ulti.staging === 'K1');
  assert.ok(domain && plain);
  const types = (id) => ultiCutawayScript(id).shots[2].layers.map((l) => l.type);
  assert.ok(types(plain).includes('sunwheel'));
  assert.ok(!types(domain).includes('sunwheel'));
  assert.ok(ultiCutawayScript(domain).shots[2].enter === 'tintFade');
});

test('a keyboard open drops the cut-away entirely', async () => {
  const { cinematicFor } = await import('../components/exercises/vocabulary-blocks/cinematic-scripts.ts');
  const { BATTLE_PROFILES } = await import('../components/exercises/vocabulary-blocks/battle-mode.ts');
  const ctx = { warriorId: ids[0], bossId: 'magma_demon', keyboardOpen: true, reducedMotion: false };
  const adapted = cinematicFor(BATTLE_PROFILES.cinematic, 'ulti', ctx);
  assert.ok(!adapted || adapted.shots.every((s) => s.kind === 'arena'));
});
