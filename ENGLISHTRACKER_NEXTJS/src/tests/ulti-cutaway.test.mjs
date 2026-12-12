import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { scriptMs } from '../components/exercises/vocabulary-blocks/cinematic-director.ts';
import { ULTI_CUTAWAY_MS, ultiCutawayScript } from '../components/exercises/vocabulary-blocks/cinematic-scripts.ts';

const ids = Object.keys(HERO_IDENTITY);

test('every hero has a 1.65 s cut-away in two beats: closed eyes, then glowing eyes opening the domain, then a flash', () => {
  assert.equal(ULTI_CUTAWAY_MS, 1650);
  assert.ok(ids.length >= 90);
  for (const id of ids) {
    const script = ultiCutawayScript(id);
    assert.equal(scriptMs(script), ULTI_CUTAWAY_MS, id);
    assert.deepEqual(script.shots.map((s) => s.ms), [700, 700, 250], id);
    const layers = script.shots.flatMap((s) => s.layers ?? []);
    assert.ok(!layers.some((l) => l.type === 'prop'), `${id}: no weapon shot, the camera goes straight to the face`);
    assert.deepEqual(layers.filter((l) => l.type === 'hero').map((l) => l.eyes), ['closed', 'glow'], id);
    const second = script.shots[1];
    assert.equal(second.enter, 'tintFade', id);
    assert.notEqual(second.palette.to[0], second.palette.from[0], id);
    assert.ok(second.particles && second.particles.count > 0, id);
    const marquees = layers.filter((l) => l.type === 'marquee').map((l) => l.text);
    assert.ok(marquees.includes(HERO_IDENTITY[id].ulti.name), `${id} callout`);
    assert.equal(script.shots[2].kind, 'transition');
    assert.equal(script.shots[2].exit, 'whiteout');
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

test('every hero opens its own domain in the second beat, whatever its staging', () => {
  for (const id of ids) {
    const second = ultiCutawayScript(id).shots[1];
    assert.ok(!second.layers.some((l) => l.type === 'sunwheel'), id);
  }
});

test('the ulti close-up still plays with the phone keyboard open (it is open the whole time a phone types)', async () => {
  const { cinematicFor } = await import('../components/exercises/vocabulary-blocks/cinematic-scripts.ts');
  const { BATTLE_PROFILES } = await import('../components/exercises/vocabulary-blocks/battle-mode.ts');
  const { scriptMs } = await import('../components/exercises/vocabulary-blocks/cinematic-director.ts');
  const open = cinematicFor(BATTLE_PROFILES.cinematic, 'ulti', { warriorId: ids[0], bossId: 'magma_demon', keyboardOpen: true, reducedMotion: false });
  const closed = cinematicFor(BATTLE_PROFILES.cinematic, 'ulti', { warriorId: ids[0], bossId: 'magma_demon', keyboardOpen: false, reducedMotion: false });
  assert.ok(open && open.shots.some((s) => s.kind === 'cutaway'));
  assert.equal(scriptMs(open), scriptMs(closed));
});

test('moments that step aside for the keyboard give no script at all, never an empty one', async () => {
  const { cinematicFor } = await import('../components/exercises/vocabulary-blocks/cinematic-scripts.ts');
  const { BATTLE_PROFILES } = await import('../components/exercises/vocabulary-blocks/battle-mode.ts');
  const ctx = { warriorId: ids[0], bossId: 'magma_demon', keyboardOpen: true, reducedMotion: false };
  assert.equal(cinematicFor(BATTLE_PROFILES.cinematic, 'bossIntro', ctx), null);
  assert.equal(cinematicFor(BATTLE_PROFILES.cinematic, 'phaseTwo', ctx), null);
});
