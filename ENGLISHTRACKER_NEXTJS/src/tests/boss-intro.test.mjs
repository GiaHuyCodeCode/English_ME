import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_ARCHETYPES } from '../components/exercises/vocabulary-blocks/boss-stages.ts';
import { scriptMs } from '../components/exercises/vocabulary-blocks/cinematic-director.ts';
import { bossIntroScript } from '../components/exercises/vocabulary-blocks/cinematic-scripts.ts';
import { markBossIntro, shouldPlayBossIntro } from '../components/exercises/vocabulary-blocks/boss-intro-seen.ts';

const fakeStore = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
};

test('every boss intro fits 2.4 s, opens on the boss colour and closes on a whiteout', () => {
  for (const [id, boss] of Object.entries(BOSS_ARCHETYPES)) {
    const script = bossIntroScript(id);
    assert.ok(scriptMs(script) <= 2400, `${id} ${scriptMs(script)}`);
    const first = script.shots[0];
    assert.equal(first.enter, 'tintFade');
    assert.equal(first.palette.to[0], boss.color, id);
    const marquees = script.shots.flatMap((s) => s.layers ?? []).filter((l) => l.type === 'marquee').map((l) => l.text);
    assert.ok(marquees.some((t) => t.includes(boss.name)), `${id} name`);
    assert.ok(marquees.some((t) => t.includes(boss.area)), `${id} area`);
    const last = script.shots[script.shots.length - 1];
    assert.equal(last.kind, 'transition');
    assert.equal(last.exit, 'whiteout');
  }
});

test('an intro plays the first time a day and not again that day', () => {
  const store = fakeStore();
  assert.equal(shouldPlayBossIntro('magma_demon', '2026-12-12', store), true);
  markBossIntro('magma_demon', '2026-12-12', store);
  assert.equal(shouldPlayBossIntro('magma_demon', '2026-12-12', store), false);
  assert.equal(shouldPlayBossIntro('magma_demon', '2026-12-13', store), true);
  assert.equal(shouldPlayBossIntro('storm_dragon', '2026-12-12', store), true);
});

test('broken storage never blocks the lesson', () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(shouldPlayBossIntro('magma_demon', '2026-12-12', broken), false);
  assert.doesNotThrow(() => markBossIntro('magma_demon', '2026-12-12', broken));
  assert.equal(shouldPlayBossIntro('magma_demon', '2026-12-12', fakeStore({ me_boss_intro_seen: '{oops' })), false);
});
