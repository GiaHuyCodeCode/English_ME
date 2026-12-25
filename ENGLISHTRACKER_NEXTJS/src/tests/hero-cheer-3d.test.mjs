import test from 'node:test';
import assert from 'node:assert/strict';
import { CHEER_FRAMES, CHEER_FULL_MS, CHEER_SHORT_MS, CHEER_SHOW_MS, cheerFrameAt, cheerKey, cheerSlotAt, cheerWarmFrames, laughOf } from '../lib/hero-3d/hero-cheer-3d.ts';
import { applyHero3DMoveAndPose } from '../lib/hero-3d/moves-3d.ts';
import { createSharedHero3DSkeleton } from '../lib/hero-3d/skeleton.ts';
import { MAX_BODY_FRAMES } from '../lib/hero-3d/prebake.ts';
import { bossWarmFrames } from '../lib/hero-3d/boss-poses-3d.ts';
import { hurtWarmFrames } from '../lib/hero-3d/hero-hurt-3d.ts';
import { bodyFrameKey, gatherWarmFrames } from '../lib/hero-3d/hero-gather-3d.ts';
import { BOSS_DUEL_ACTS, HERO_DUEL_ACTS, duelWarmFrames } from '../lib/hero-3d/duel-3d.ts';
import { STAGE_CLEAR_PAUSE_MS } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { HERO_CATALOG } from '../lib/gacha/catalog.ts';

const STYLES = ['blade', 'brawler', 'mage', 'agile', 'heavy', 'polearm'];
const LAUGHS = ['hearty', 'belly', 'smirk', 'villain', 'soft'];
const TAU = Math.PI * 2;
const flat = (k) => [...k.spine, ...k.head, ...k.armL, ...k.armR, k.elbowL, k.elbowR, ...k.legL, ...k.legR, k.kneeL, k.kneeR, Math.cos(k.yaw), Math.sin(k.yaw), k.lift];
const far = (a, b) => Math.max(...flat(a).map((v, i) => Math.abs(v - flat(b)[i])));

test('every hero has a laugh of its own temper, and each laugh is used', () => {
  const used = {};
  for (const h of HERO_CATALOG) { const k = laughOf(h.id); used[k] = (used[k] ?? 0) + 1; }
  assert.deepEqual(Object.keys(used).sort(), [...LAUGHS].sort());
  // The fallback is "hearty": a hero left out of the table would swell it.
  assert.equal(used.hearty, 37);
  assert.equal(HERO_CATALOG.length, 150);
});

test('six poses and five laughs, none like another', () => {
  for (const a of STYLES) for (const b of STYLES) if (a < b) assert.ok(far(cheerKey(a, 'hearty', 'flourish', 1).body, cheerKey(b, 'hearty', 'flourish', 1).body) > 0.3, `${a} ${b}`);
  for (const a of LAUGHS) for (const b of LAUGHS) if (a < b) assert.ok(far(cheerKey('blade', a, 'laugh', 0.15).body, cheerKey('blade', b, 'laugh', 0.15).body) > 0.3, `${a} ${b}`);
});

test('the acts follow on without a jump', () => {
  for (const s of STYLES) for (const l of LAUGHS) for (const shaft of [false, true]) {
    const at = (act, u) => cheerKey(s, l, act, u, shaft);
    assert.ok(far(at('flourish', 1).body, at('turn', 0).body) < 1e-6, `${s} ${l} pose to turn`);
    assert.ok(far(at('turn', 1).body, at('laugh', 0).body) < 1e-6, `${s} ${l} turn to laugh`);
    assert.ok(far(at('laugh', 1).body, at('laugh', 0).body) < 1e-6, `${s} ${l} loops`);
    assert.ok(far(at('laugh', 0).body, at('rest', 0).body) < 1e-6, `${s} ${l} laugh to rest`);
    assert.ok(far(at('flourish', 1).body, at('glee', 0).body) < 1e-6, `${s} ${l} pose to glee`);
  }
});

test('a weapon turns whole circles and is in the hand again before the pose', () => {
  for (const s of STYLES) {
    const end = cheerKey(s, 'hearty', 'flourish', 1);
    for (const w of [end.right, end.left]) {
      assert.equal(w.fly, undefined, s);
      for (const v of [w.x, w.y]) assert.ok(Math.abs(v / TAU - Math.round(v / TAU)) < 1e-9, s);
    }
    if (s !== 'brawler') assert.ok(Math.abs(end.right.x) + Math.abs(end.right.y) >= 2 * TAU - 1e-9, s);
    // Leaving and coming back to the hand happens smoothly.
    let last = [0, 0, 0];
    for (let u = 0; u <= 1; u += 0.002) {
      const f = cheerKey(s, 'hearty', 'flourish', u).right.fly ?? [0, 0, 0];
      assert.ok(Math.max(...f.map((v, i) => Math.abs(v - last[i]))) < 0.05, `${s} at ${u}`);
      last = f;
    }
  }
});

test('the mouth opens to laugh and nowhere else, and the face is put back', () => {
  for (const s of STYLES) for (const l of LAUGHS) {
    assert.equal(cheerKey(s, l, 'flourish', 1).face.mouth, 0);
    assert.equal(cheerKey(s, l, 'rest', 1).face.mouth, 0);
    assert.ok(cheerKey(s, l, 'laugh', 0.15).face.mouth > cheerKey(s, l, 'laugh', 0).face.mouth + 0.1);
  }
  const rig = createSharedHero3DSkeleton({ skin: '#fca', eyeColor: '#000', sleeveColor: '#111', pantsColor: '#222', bootColor: '#333', slashColor: '#fff' });
  const shown = () => [rig.mouth.visible, rig.eyesGroup.visible, rig.laughMouth.visible, rig.laughEyes.visible];
  assert.deepEqual(shown(), [false, true, false, false]);
  applyHero3DMoveAndPose(rig, { pose: 'idle', cheer: { style: 'blade', laugh: 'hearty', shaft: false, frame: { act: 'laugh', slot: 1 } } });
  assert.deepEqual(shown(), [false, false, true, true]);
  applyHero3DMoveAndPose(rig, { pose: 'idle' });
  assert.deepEqual(shown(), [false, true, false, false]);
});

test('the short show fits the pause between two bosses, and both use only painted frames', () => {
  assert.ok(CHEER_SHORT_MS < STAGE_CLEAR_PAUSE_MS);
  for (const [ms, full] of [[CHEER_SHORT_MS, false], [CHEER_FULL_MS, true]]) {
    const painted = new Set(cheerWarmFrames(full).map((f) => `${f.act}:${f.slot}`));
    const seen = new Set();
    for (let t = 0; t < ms; t += 5) { const f = cheerFrameAt(t, ms); seen.add(f.act); assert.ok(painted.has(`${f.act}:${f.slot}`), `${f.act}:${f.slot}`); const u = cheerSlotAt(f); assert.ok(u >= 0 && u <= 1); }
    assert.deepEqual([...seen], full ? ['flourish', 'turn', 'laugh', 'rest'] : ['flourish', 'glee']);
    assert.equal(cheerFrameAt(ms, ms), null);
  }
  assert.ok(CHEER_SHOW_MS > CHEER_FULL_MS && CHEER_FRAMES.flourish > 0);
});

test('its frames have their own keys and fit the cache with the whole fight', () => {
  const frame = { act: 'laugh', slot: 3 };
  assert.notEqual(bodyFrameKey('x', false, { cheerFrame: frame }), bodyFrameKey('x', false, { duelFrame: frame }));
  const hero = hurtWarmFrames().length + gatherWarmFrames().length + duelWarmFrames(HERO_DUEL_ACTS).length + cheerWarmFrames(true).length;
  const boss = bossWarmFrames().length + gatherWarmFrames().length + duelWarmFrames(BOSS_DUEL_ACTS).length;
  assert.ok(hero + boss + 4 <= MAX_BODY_FRAMES, `${hero} + ${boss}`);
});
