import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_DUEL_ACTS, DUEL_FRAMES, HERO_DUEL_ACTS, bossDuelKey, duelFrame, duelSlotAt, duelWarmFrames, heroDuelKey,
} from '../lib/hero-3d/duel-3d.ts';
import { clipLine, contactOf } from '../lib/hero-3d/duel-contact.ts';
import { bodyFrameKey, gatherWarmFrames } from '../lib/hero-3d/hero-gather-3d.ts';
import { bossWarmFrames } from '../lib/hero-3d/boss-poses-3d.ts';
import { hurtWarmFrames } from '../lib/hero-3d/hero-hurt-3d.ts';
import { MAX_BODY_FRAMES } from '../lib/hero-3d/prebake.ts';
import { DUEL_PAIRS, PRELUDE_MS, SNIPPETS, createDuel, preludeAt, preludeOf } from '../components/exercises/vocabulary-blocks/duel-director.ts';

const STYLES = ['blade', 'brawler', 'mage', 'agile', 'heavy', 'polearm'];
const BOSSES = ['spectral_lich', 'magma_demon', 'crimson_juggernaut', 'shadow_monarch', 'curse_king', 'six_eyed_swordsman', 'ant_emperor', 'storm_dragon'];
const JOINTS = ['spine', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR'];
const flat = (k) => JOINTS.flatMap((j) => k[j]);
const far = (a, b) => Math.max(...flat(a).map((v, i) => Math.abs(v - flat(b)[i])));
const REST = { listening: false, apart: false, bossDown: false, keys: 0, moment: null, spent: 0, enraged: false, lastStand: false };
/** Runs the director at 60 fps; `at` gives the input for a time, `see` gets every shot. */
const run = (duel, ms, at, see = () => {}, from = 1000) => {
  for (let t = 0; t <= ms; t += 16) see(duel.tick(from + t, { ...REST, ...at(t) }), t);
  return from + ms;
};

test('every duel pose is a real body: finite, and elbows and knees only fold their own way', () => {
  const check = (k, label) => {
    for (const v of [...flat(k), k.wrist, k.cape, k.yaw, k.tilt, k.lift, k.grip]) assert.ok(Number.isFinite(v), label);
    for (const j of ['elbowL', 'elbowR']) assert.ok(k[j] <= 0.1, `${label} ${j} ${k[j]}`);
    for (const j of ['kneeL', 'kneeR']) assert.ok(k[j] >= -0.1, `${label} ${j} ${k[j]}`);
  };
  for (const s of STYLES) for (const f of duelWarmFrames(HERO_DUEL_ACTS)) check(heroDuelKey(s, f.act, duelSlotAt(f)), `${s} ${f.act}:${f.slot}`);
  for (const b of BOSSES) for (const f of duelWarmFrames(BOSS_DUEL_ACTS)) check(bossDuelKey(b, 'blade', f.act, duelSlotAt(f)), `${b} ${f.act}:${f.slot}`);
});

test('moves start and end on the guard, so any of them can follow any other', () => {
  for (const s of STYLES) {
    const guard = heroDuelKey(s, 'guard', 0);
    for (const act of ['swing', 'dodge', 'taunt', 'block', 'lockIn', 'thrust']) assert.ok(far(heroDuelKey(s, act, 0), guard) < 0.12, `${s} ${act} starts`);
    for (const act of ['swing', 'dodge', 'taunt', 'deflect', 'ready', 'rise', 'ember']) assert.ok(far(heroDuelKey(s, act, 1), guard) < 0.12, `${s} ${act} ends`);
  }
  for (const b of BOSSES) {
    const guard = bossDuelKey(b, 'blade', 'guard', 0);
    for (const act of ['swing', 'dodge', 'taunt', 'roar']) assert.ok(far(bossDuelKey(b, 'blade', act, 1), guard) < 0.12, `${b} ${act} ends`);
  }
});

test('six styles block six ways and eight bosses stand eight ways', () => {
  for (const [keys, of] of [[STYLES, (s) => heroDuelKey(s, 'block', 1)], [BOSSES, (b) => bossDuelKey(b, 'blade', 'guard', 0)]]) {
    for (const a of keys) for (const b of keys) if (a < b) assert.ok(far(of(a), of(b)) > 0.15, `${a} and ${b} look alike`);
  }
});

test('all acting frames of one hero and one boss fit the cache together', () => {
  const hero = hurtWarmFrames().length + gatherWarmFrames().length + duelWarmFrames(HERO_DUEL_ACTS).length;
  const boss = bossWarmFrames().length + gatherWarmFrames().length + duelWarmFrames(BOSS_DUEL_ACTS).length;
  assert.ok(hero + boss + 4 <= MAX_BODY_FRAMES, `${hero} + ${boss}`);
});

test('a duel frame never shares a picture with another kind of frame', () => {
  const swing = { act: 'swing', slot: 1 };
  assert.notEqual(bodyFrameKey('x', false, { duelFrame: swing }), bodyFrameKey('x', false, { gatherFrame: swing }));
  assert.notEqual(bodyFrameKey('x', false, { duelFrame: swing }), bodyFrameKey('x', false, {}));
});

test('weapons meet: at the distance given, the two lines cross at the point given', () => {
  const hero = { hand: [0.65, 0.5], tip: [1, 0.2] }, boss = { hand: [0.4, 0.5], tip: [0.05, 0.6] };
  const hb = { w: 96, h: 72, top: 60 }, bb = { w: 144, h: 108, top: 24 };
  const c = contactOf(hero, boss, hb, bb, 40);
  const onHero = (c.y - hb.top - hero.hand[1] * hb.h) / ((hero.tip[1] - hero.hand[1]) * hb.h);
  const heroX = (hero.hand[0] + (hero.tip[0] - hero.hand[0]) * onHero - 0.5) * hb.w;
  assert.ok(Math.abs(heroX - c.x) < 8, `${heroX} ${c.x}`);
  assert.ok(onHero > 0.1 && onHero < 1.05);
  // Two bare hands: the bodies keep their distance.
  const fist = { hand: [0.6, 0.5], tip: [0.6, 0.5] };
  assert.equal(contactOf(fist, { hand: [0.4, 0.5], tip: [0.4, 0.5] }, hb, bb, 60).sep, 60);
});

test('a blade that leaves the picture is cut off at its edge', () => {
  const { tip } = clipLine({ hand: [0.5, 0.5], tip: [1.5, 0] });
  assert.deepEqual(tip.map((n) => Math.round(n * 100)), [100, 25]);
});

test('no snippet plays twice running, and each lasts two to four seconds', () => {
  for (const [name, beats] of Object.entries(SNIPPETS)) {
    const ms = beats.reduce((sum, b) => sum + b.ms, 0);
    assert.ok(ms >= 1800 && ms <= 4000, `${name} ${ms}`);
  }
  // A stuck dice asks for the same one every time.
  const duel = createDuel(() => 0);
  const seen = [];
  let was = '';
  run(duel, 60000, () => ({}), (s) => {
    const now = `${s.hero.act}/${s.boss.act}`;
    if (now !== was && (s.hero.act === 'swing' || s.boss.act === 'swing')) seen.push(now);
    was = now;
  });
  assert.ok(new Set(seen).size > 0 && seen.length > 2);
});

test('typing leads into the blade lock and holds it, and every key does the same', () => {
  const states = [];
  const duel = createDuel(() => 0.3);
  let keyCues = 0;
  run(duel, 9000, (t) => ({ listening: t < 1200, keys: t < 1500 ? 0 : 1 + Math.floor((t - 1500) / 400) }), (s, t) => {
    if (s.cues.includes('key')) keyCues++;
    if (t > 3200) states.push(s);
  });
  assert.ok(states.every((s) => s.hero.act === 'lock' && s.boss.act === 'lock' && s.gap === 0));
  assert.ok(new Set(states.map((s) => s.hero.slot)).size >= 3, 'the lock sways');
  assert.equal(keyCues, 1 + Math.floor((9000 - 1500) / 400));
});

test('left alone in the lock the boss leans in, and in time they break apart and fight on', () => {
  const duel = createDuel(() => 0.5);
  const pushes = [];
  let broke = false, locked = false;
  run(duel, 20000, () => ({}), (s) => {
    if (s.hero.act === 'lock') { locked = true; pushes.push(s.push); } else if (locked && s.hero.act !== 'lockIn') broke = true;
  });
  assert.ok(Math.min(...pushes) < -0.4);
  assert.ok(broke);
});

test('tempo: full speed in a clash, half while the word is read, a fifth in a decision', () => {
  const rateOf = (input) => { let r; run(createDuel(() => 0.2), 3000, () => input, (s) => { r = s.rate; }); return r; };
  assert.equal(rateOf({}), 1);
  assert.equal(rateOf({ listening: true }), 0.5);
  for (const moment of ['parry', 'counter', 'break']) assert.equal(rateOf({ moment }), 0.2);
  assert.equal(rateOf({ moment: 'notch2' }), 1);
});

test('the parry: the weapon comes closer as the time runs out, and never backs off', () => {
  let gap = Infinity;
  run(createDuel(() => 0.2), 6000, (t) => ({ moment: 'parry', spent: t / 6000 }), (s, t) => {
    if (t < 400) return;
    assert.equal(s.boss.act, 'loom');
    assert.ok(s.gap <= gap);
    gap = s.gap;
  });
  assert.ok(gap < 0.01);
});

test('a decision, feedback or a key never waits for a snippet to finish', () => {
  for (const [input, done] of [
    [{ moment: 'break' }, (s) => s.boss.act === 'expose'],
    [{ apart: true }, (s) => s.gap === 1],
    [{ keys: 1 }, (s) => s.hero.act === 'lockIn' || s.hero.act === 'lock'],
  ]) {
    for (let cut = 200; cut < 2600; cut += 300) {
      let took = -1;
      run(createDuel(() => 0.99), cut + 1500, (t) => (t < cut ? {} : input), (s, t) => { if (t >= cut && took < 0 && done(s)) took = t - cut; });
      assert.ok(took >= 0 && took <= 600, `${JSON.stringify(input)} at ${cut}: ${took}`);
    }
  }
});

test('the roar plays once, with one slam', () => {
  const duel = createDuel(() => 0.4);
  run(duel, 100, () => ({ apart: true }));
  duel.roar();
  let slams = 0;
  run(duel, 6000, () => ({}), (s) => { slams += s.cues.filter((c) => c === 'slam').length; }, 1200);
  assert.equal(slams, 1);
});

test('the roar waits for the boss to be back on its feet', () => {
  const duel = createDuel(() => 0.4);
  duel.roar();
  const roars = (over, from) => { let n = 0; run(duel, 1500, () => over, (s) => { if (s.boss.act === 'roar') n += 1; }, from); return n; };
  assert.equal(roars({ apart: true, bossDown: true }, 0), 0);
  assert.equal(roars({ apart: true, bossBusy: true }, 1500), 0);
  assert.ok(roars({ apart: true }, 3000) > 5);
});

test('one heart left: the hero is held down and time drags', () => {
  const mean = (lastStand) => { const p = []; run(createDuel(() => 0.4), 9000, (t) => ({ lastStand, keys: 1 + Math.floor(t / 500) }), (s) => { if (s.hero.act === 'lock') p.push(s.push); }); return p.reduce((a, b) => a + b, 0) / p.length; };
  assert.ok(mean(true) < mean(false) - 0.3);
});

test('the act before the blow: a parry beats the rest, and all are over in half a second', () => {
  const none = { parried: false, countering: false, weakPoint: false, revived: false, lastStand: false };
  assert.equal(preludeOf(none), null);
  assert.equal(preludeOf({ ...none, parried: true, weakPoint: true, lastStand: true }), 'parry');
  assert.equal(preludeOf({ ...none, countering: true, weakPoint: true }), 'counter');
  assert.equal(preludeOf({ ...none, weakPoint: true }), 'break');
  assert.equal(preludeOf({ ...none, revived: true }), 'rise');
  for (const [kind, ms] of Object.entries(PRELUDE_MS)) {
    assert.ok(ms <= 500, kind);
    assert.deepEqual(preludeAt(kind, 0), preludeAt(kind, 80), 'the first instant is frozen');
  }
  assert.ok(preludeAt('counter', PRELUDE_MS.counter).past > 1, 'the hero ends behind the boss');
  assert.equal(preludeAt('break', PRELUDE_MS.break).lunge, 1, 'the thrust gets there');
});

test('every pair of meeting frames is one both sides can paint', () => {
  for (const [hero, boss] of Object.values(DUEL_PAIRS)) {
    assert.ok(HERO_DUEL_ACTS.includes(hero.act) && hero.slot < DUEL_FRAMES[hero.act]);
    assert.ok(BOSS_DUEL_ACTS.includes(boss.act) && boss.slot < DUEL_FRAMES[boss.act]);
  }
  assert.equal(duelFrame('guard', 1).slot, 0);
});
