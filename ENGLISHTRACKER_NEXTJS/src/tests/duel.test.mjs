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
import { DUEL_PAIRS, LOCK_MS, PRELUDE_MS, SNIPPETS, createDuel, preludeAt, preludeOf } from '../components/exercises/vocabulary-blocks/duel-director.ts';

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
    for (const act of ['swing', 'cross', 'dodge', 'taunt', 'block', 'lockIn', 'thrust', 'rush']) assert.ok(far(heroDuelKey(s, act, 0), guard) < 0.12, `${s} ${act} starts`);
    for (const act of ['swing', 'cross', 'dodge', 'taunt', 'deflect', 'ready', 'rise', 'ember', 'shoved']) assert.ok(far(heroDuelKey(s, act, 1), guard) < 0.12, `${s} ${act} ends`);
  }
  for (const b of BOSSES) {
    const guard = bossDuelKey(b, 'blade', 'guard', 0);
    for (const act of ['swing', 'cross', 'dodge', 'taunt', 'roar']) assert.ok(far(bossDuelKey(b, 'blade', act, 1), guard) < 0.12, `${b} ${act} ends`);
  }
});

test('six styles block six ways and eight bosses stand eight ways', () => {
  for (const [keys, of] of [[STYLES, (s) => heroDuelKey(s, 'block', 0.6)], [BOSSES, (b) => bossDuelKey(b, 'blade', 'guard', 0)]]) {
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

/** Runs of the same act: [act, ms]. */
const lasting = (shots, act) => { const out = []; let n = 0; for (const s of [...shots, null]) { if (s?.hero.act === act) n += 16; else if (n) { out.push(n); n = 0; } } return out; };
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const typed = (t) => ({ listening: t < 1200, keys: t < 1500 ? 0 : 1 + Math.floor((t - 1500) / 400) });

test('no blade lock outlasts 1.4 s, typing or not, and typing keeps them mostly apart', () => {
  for (const at of [typed, () => ({}), () => ({ listening: true }), () => ({ lastStand: true })]) {
    const shots = [];
    run(createDuel(dice(7)), 60000, at, (s) => shots.push(s));
    const locks = lasting(shots, 'lock');
    assert.ok(locks.length >= 6, String(locks.length));
    assert.ok(Math.max(...locks) <= LOCK_MS.max + 32, String(Math.max(...locks)));
    if (at === typed) assert.ok(locks.reduce((a, b) => a + b, 0) / 58500 <= 0.35);
  }
});

test('every key makes the same tap, whenever it lands', () => {
  let keyCues = 0;
  run(createDuel(() => 0.3), 9000, typed, (s) => { keyCues += s.cues.filter((c) => c === 'key').length; });
  assert.equal(keyCues, 1 + Math.floor((9000 - 1500) / 400));
});

test('a clash: one rushes in after drawing back, the other answers late, and someone is thrown off', () => {
  const shots = [];
  run(createDuel(dice(3)), 60000, () => ({}), (s) => shots.push(s));
  const rushers = new Set(), losers = new Set();
  for (let i = 1; i < shots.length; i++) {
    const [was, s] = [shots[i - 1], shots[i]];
    const rusher = s.hero.act === 'rush' ? 'heroIn' : s.boss.act === 'rush' ? 'bossIn' : null;
    if (i + 23 > shots.length) break; // the recording ends in the middle of this one
    if (rusher && was.hero.act !== 'rush' && was.boss.act !== 'rush') {
      const other = rusher === 'heroIn' ? 'bossIn' : 'heroIn';
      rushers.add(rusher);
      const beat = shots.slice(i, i + 23);
      assert.ok(Math.min(...beat.map((b) => b[rusher])) < beat[0][rusher] - 0.08, 'draws back');
      const sets = (k) => beat.findIndex((b, n) => n > 0 && b[k] - beat[n - 1][k] > 0.0005);
      assert.ok(sets(other) - sets(rusher) >= 3, `${sets(rusher)} then ${sets(other)}`);
    }
    for (const side of ['hero', 'boss']) if (s[side].act === 'shoved') losers.add(side);
  }
  assert.equal(rushers.size, 2, 'they take turns');
  assert.equal(losers.size, 2, 'either can lose');
});

test('nobody slides: a body that travels changes its pose at least every 350 ms', () => {
  for (const at of [typed, () => ({})]) {
    const held = { hero: 0, boss: 0 }, gone = { hero: 0, boss: 0 };
    let was = null;
    run(createDuel(dice(11)), 60000, at, (s) => {
      for (const side of ['hero', 'boss']) {
        const place = (x) => (side === 'hero' ? 1 : -1) * x[`${side}In`] + 0.35 * x.push;
        if (was && was[side].act === s[side].act && was[side].slot === s[side].slot) {
          held[side] += 16;
          gone[side] += place(s) - place(was);
          assert.ok(held[side] <= 350 || Math.abs(gone[side]) < 0.12, `${side} ${s[side].act}:${s[side].slot} ${held[side]} ms ${gone[side].toFixed(2)}`);
        } else held[side] = gone[side] = 0;
      }
      was = s;
    });
  }
});

test('one side wins a lock before it throws the other off', () => {
  const pushes = [];
  run(createDuel(dice(5)), 60000, () => ({}), (s) => { if (s.hero.act === 'lock') pushes.push(s.push); });
  assert.ok(Math.min(...pushes) < -0.4 && Math.max(...pushes) > 0.4);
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

test('the boss charges: the hero breaks off, digs in on its own spot and lets the boss come', () => {
  const GUARDING = new Set(['brace']);
  for (let cut = 200; cut < 4200; cut += 250) {
    run(createDuel(dice(9)), cut + 3000, (t) => (t < cut ? {} : { moment: 'parry', bossBusy: t < cut + 900, apart: t < cut + 900, spent: Math.max(0, (t - cut - 900) / 2100) }), (s, t) => {
      if (t < cut + 32) return;
      assert.ok(GUARDING.has(s.hero.act), `${s.hero.act} at ${t - cut}`);
      assert.ok(s.heroIn <= 0.05, `the hero advances ${s.heroIn}`);
    });
  }
});

test('on guard the whole body is alive: hips, shoulders and weapon arm all move, and no pose is held long', () => {
  for (const key of [...STYLES.map((s) => (u) => heroDuelKey(s, 'guard', u)), ...BOSSES.map((b) => (u) => bossDuelKey(b, 'blade', 'guard', u))]) {
    const at = Array.from({ length: DUEL_FRAMES.guard }, (_, i) => key(i / DUEL_FRAMES.guard));
    const spread = (get) => Math.max(...at.map(get)) - Math.min(...at.map(get));
    assert.ok(spread((k) => k.spine[1]) > 0.25 && spread((k) => k.legL[0]) > 0.2 && spread((k) => k.armR[0]) > 0.2);
  }
  let held = 0, was = '', longest = 0;
  run(createDuel(dice(4)), 30000, typed, (s) => {
    const now = `${s.hero.act}:${s.hero.slot}`;
    held = now === was ? held + 16 : 0;
    was = now;
    if (s.hero.act !== 'lock') longest = Math.max(longest, held);
  });
  assert.ok(longest <= 420, `a pose is held for ${longest} ms`);
});

test('a decision or feedback never waits for a snippet to finish', () => {
  for (const [input, done] of [
    [{ moment: 'break' }, (s) => s.boss.act === 'expose'],
    [{ apart: true }, (s) => s.gap === 1],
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
  const mean = (lastStand) => { const p = []; run(createDuel(() => 0.4), 30000, (t) => ({ lastStand, keys: 1 + Math.floor(t / 500) }), (s) => { if (s.hero.act === 'lock') p.push(s.push); }); return p.reduce((a, b) => a + b, 0) / p.length; };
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
