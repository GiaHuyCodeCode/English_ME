import assert from 'node:assert/strict';
import test from 'node:test';
import { adaptScript, scriptMs, shotAt, skipTarget } from '../components/exercises/vocabulary-blocks/cinematic-director.ts';

const shot = (kind, ms, extra = {}) => ({ kind, ms, costMs: 1, ...extra });
const script = () => ({
  id: 'demo',
  skippable: true,
  shots: [
    shot('cutaway', 350, { layers: [{ type: 'prop', weapon: 'sword' }] }),
    shot('cutaway', 450, { layers: [{ type: 'hero', scale: 6, eyes: 'closed' }] }),
    shot('cutaway', 600, { layers: [{ type: 'sunwheel', spin: 0.4, color: '#f00' }, { type: 'hero', scale: 6, eyes: 'glow' }], particles: { fx: 'embers', count: 12 } }),
    shot('transition', 250, { enter: 'whiteout', exit: 'whiteout' }),
  ],
});

test('scriptMs adds the shots up, or only the kind asked for', () => {
  assert.equal(scriptMs(script()), 1650);
  assert.equal(scriptMs(script(), 'cutaway'), 1400);
  assert.equal(scriptMs(script(), 'arena'), 0);
});

test('shotAt finds the shot a moment falls in and how far into it', () => {
  const at = shotAt(script(), 400);
  assert.equal(at.index, 1);
  assert.ok(Math.abs(at.localU - 50 / 450) < 1e-9);
  assert.equal(shotAt(script(), 0).index, 0);
  assert.equal(shotAt(script(), 349).index, 0);
  assert.equal(shotAt(script(), 350).index, 1);
  assert.equal(shotAt(script(), 1649).index, 3);
});

test('shotAt is null once the script is over, and clamps before it starts', () => {
  assert.equal(shotAt(script(), 1650), null);
  assert.equal(shotAt(script(), 99999), null);
  assert.equal(shotAt(script(), -20).index, 0);
  assert.equal(shotAt({ id: 'x', skippable: true, shots: [] }, 0), null);
});

test('skipTarget jumps to the closing transition and never backwards', () => {
  assert.equal(skipTarget(script(), 100), 1400);
  assert.equal(skipTarget(script(), 1500), 1500);
  const none = { id: 'x', skippable: true, shots: [shot('cutaway', 300)] };
  assert.equal(skipTarget(none, 10), 300);
});

test('an open keyboard drops every cutaway and transition but keeps the arena', () => {
  const withArena = { ...script(), shots: [...script().shots, shot('arena', 900)] };
  const out = adaptScript(withArena, { keyboardOpen: true, reducedMotion: false });
  assert.deepEqual(out.shots.map((s) => s.kind), ['arena']);
  assert.equal(adaptScript(script(), { keyboardOpen: true, reducedMotion: false }).shots.length, 0);
});

test('reduced motion stops the spin and removes particles, and leaves the original alone', () => {
  const original = script();
  const out = adaptScript(original, { keyboardOpen: false, reducedMotion: true });
  assert.equal(out.shots.length, 4);
  for (const s of out.shots) {
    assert.equal(s.particles, undefined);
    for (const layer of s.layers ?? []) if (layer.type === 'sunwheel') assert.equal(layer.spin, 0);
  }
  assert.equal(original.shots[2].layers[0].spin, 0.4);
  assert.deepEqual(original.shots[2].particles, { fx: 'embers', count: 12 });
});

test('with nothing to adapt the script comes back as it was', () => {
  const original = script();
  assert.deepEqual(adaptScript(original, { keyboardOpen: false, reducedMotion: false }), original);
});

test('a phase-two cut-away is 800 ms for every boss and ends on a flash', async () => {
  const { BOSS_ARCHETYPES } = await import('../components/exercises/vocabulary-blocks/boss-stages.ts');
  const { bossPhaseTwoScript } = await import('../components/exercises/vocabulary-blocks/cinematic-scripts.ts');
  for (const id of Object.keys(BOSS_ARCHETYPES)) {
    const script = bossPhaseTwoScript(id);
    assert.equal(scriptMs(script), 800, id);
    assert.equal(script.shots[script.shots.length - 1].exit, 'whiteout', id);
  }
});

test('every Cinematic ultimate cut-away is letterboxed; a normal profile never gets one', async () => {
  const { HERO_IDENTITY } = await import('../components/exercises/vocabulary-blocks/hero-identity/index.ts');
  const { ultiCutawayScript, cinematicFor } = await import('../components/exercises/vocabulary-blocks/cinematic-scripts.ts');
  const { BATTLE_PROFILES } = await import('../components/exercises/vocabulary-blocks/battle-mode.ts');
  for (const id of Object.keys(HERO_IDENTITY)) {
    const bars = ultiCutawayScript(id).shots.filter((s) => s.kind === 'cutaway').every((s) => (s.layers ?? []).some((l) => l.type === 'letterbox'));
    assert.ok(bars, id);
  }
  assert.equal(cinematicFor(BATTLE_PROFILES.normal, 'ulti', { warriorId: 'thunder_ronin', keyboardOpen: false, reducedMotion: false }), null);
});

test('stingers: cinematicStinger names exist for intro, ulti and phase2', async () => {
  const { STINGER_KINDS } = await import('../components/exercises/vocabulary-blocks/cinematic-scripts.ts');
  assert.deepEqual([...STINGER_KINDS].sort(), ['intro', 'phase2', 'ulti']);
});
