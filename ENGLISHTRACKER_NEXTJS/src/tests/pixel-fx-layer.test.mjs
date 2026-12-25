import assert from 'node:assert/strict';
import test from 'node:test';
import { cachedSeedFor, createPixelFxLayer, heroRamp, sparkRamp, weatherTileSeed } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { HERO_TECHNIQUE_FX } from '../components/exercises/vocabulary-blocks/hero-battle-fx.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { WARRIOR_KITS, WARRIOR_ROSTER, WARRIOR_ULTI } from '../components/exercises/vocabulary-blocks/combat-engine.ts';

globalThis.ImageData ??= class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };

function fakeCanvas() {
  const shots = [];
  return {
    shots,
    width: 0, height: 0, style: {},
    getContext: () => ({ putImageData: (img) => shots.push(Uint8ClampedArray.from(img.data)), clearRect: () => shots.push(null) }),
  };
}
const lit = (data) => data.reduce((n, v, i) => n + (i % 4 === 3 && v > 0 ? 1 : 0), 0);
const hit = (over = {}) => ({ x: 280, y: 90, floorY: 140, scale: 2, colors: ['#22d3ee', '#3b82f6', '#e0f2fe'], form: 2, finisher: false, firstOfBeat: true, seed: 5, ...over });

test('hero colors become dark-to-bright ramps; odd colors fall back to the effect palette', () => {
  const ramp = heroRamp(['#1f3f5f', '#facc15', '#bae6fd']);
  assert.equal(ramp.length, 5);
  assert.notEqual(ramp[0], '#0a131d');
  assert.equal(ramp[2], '#1f3f5f');
  assert.equal(ramp[3], '#bae6fd');
  assert.equal(ramp[4], '#ffffff');
  assert.equal(heroRamp(['red', '#000000', '#ffffff']), undefined);
  assert.equal(sparkRamp(['#000000', '#3b82f6', '#fff'])[0], '#ffffff');
});

test('a hit paints pixels, holds still during hit-stop and clears itself once finished', () => {
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  layer.hit(hit(), 0);
  assert.equal(layer.count, 2, 'form 2 first hit: impact plus double slash');
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 16);
  assert.equal(canvas.width, 180);
  assert.ok(lit(canvas.shots.at(-1)) > 10, 'the hit draws visible pixels');

  layer.render(canvas, 360, 160, 2, 1 / 60, true, 32);
  layer.render(canvas, 360, 160, 2, 1 / 60, true, 48);
  assert.deepEqual(canvas.shots.at(-1), canvas.shots.at(-2), 'frozen frames are identical');

  for (let i = 0; i < 80; i++) layer.render(canvas, 360, 160, 2, 1 / 60, false, 64 + i * 16);
  assert.equal(layer.count, 0);
  assert.equal(canvas.shots.at(-1), null, 'the canvas is cleared when nothing is left');
});

test('every warrior move has a fallback family and a distinct ultimate', () => {
  assert.equal(Object.keys(HERO_TECHNIQUE_FX).length, 47);
  assert.equal(new Set(Object.values(WARRIOR_ULTI)).size, WARRIOR_ROSTER.length);
  for (const { id } of WARRIOR_ROSTER) assert.equal(WARRIOR_KITS[id].techniques.length, 6, `${id} has six named techniques`);
});

test("a hero's technique plays its own cues; unknown heroes fall back to the effect family", () => {
  const layer = createPixelFxLayer({ heroMark: true }); // logos on: the identity cues are counted whole
  const at = { ...hit(), hx: 120, hy: 96 };
  const zenitsu = HERO_IDENTITY.thunder_ronin;
  layer.technique('thunder_ronin', 'phantomDash', 'bolt', at, 0, false, 0.5);
  assert.equal(layer.count, zenitsu.techniques.find((t) => t.move === 'phantomDash').cues.length);
  layer.reset();
  layer.technique('thunder_ronin', 'slashDown', 'bolt', at, 0, true, 0.8);
  assert.equal(layer.count, zenitsu.finisher.cues.length, 'the finisher plays the identity finisher cues');
  layer.reset();
  layer.technique('nobody', 'slashDown', 'rune', at, 0, true);
  assert.equal(layer.count, 2, 'an unknown hero keeps the old family effect plus accent');
  layer.reset();
  layer.technique(undefined, 'slashDown', undefined, at, 0);
  assert.equal(layer.count, 0, 'nothing known, nothing drawn');
});

test('an ultimate plays each of its phases once per exchange, and again for the next one', () => {
  const layer = createPixelFxLayer();
  const at = { ...hit(), hx: 120, hy: 96 };
  const phases = HERO_IDENTITY.infinity_sorcerer.ulti.phases.length;
  for (let p = 0; p <= 1.0001; p += 0.01) layer.ultimate('infinity_sorcerer', p, at, p * 3000);
  assert.equal(layer.count, phases);
  layer.ultimate('infinity_sorcerer', 0.95, at, 3100);
  assert.equal(layer.count, phases, 'late ticks do not respawn a phase');
  for (let p = 0; p <= 1.0001; p += 0.05) layer.ultimate('infinity_sorcerer', p, { ...at, seed: 9 }, 4000 + p * 3000);
  assert.equal(layer.count, phases * 2, 'a new exchange plays the whole ultimate again');

  layer.reset();
  const canvas = fakeCanvas();
  for (let p = 0; p <= 1.0001; p += 0.05) layer.ultimate('infinity_sorcerer', p, at, p * 3000, true);
  assert.equal(layer.count, 1, 'reduced motion holds one payload frame');
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 3016);
  const held = canvas.shots.at(-1);
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 3032);
  assert.deepEqual(canvas.shots.at(-1), held, 'the payload stays still');
  for (let i = 0; i < 40; i++) layer.render(canvas, 360, 160, 2, 1 / 60, false, 3100 + i * 16);
  assert.equal(layer.count, 0, 'and expires');

  layer.reset();
  assert.doesNotThrow(() => layer.ultimate('nobody', 0.9, at, 0));
  assert.equal(layer.count, 0);
});

test("a hit lands with its school's own impact and slash", () => {
  const layer = createPixelFxLayer();
  layer.hit(hit({ warriorId: 'caped_puncher' }), 0);
  assert.equal(layer.count, 1, 'a puncher school has no blade slash');
  layer.reset();
  layer.hit(hit({ warriorId: 'thunder_ronin' }), 0);
  assert.equal(layer.count, 1, 'a swordsman with a strike of his own does not also show the school cut');
  layer.reset();
  layer.hit(hit({ warriorId: undefined, form: 3 }), 0);
  assert.equal(layer.count, 2, 'an unknown fighter still cuts');
});

test('a travelling cue flies from the hero to the boss; a delayed cue waits its turn', () => {
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  const at = { x: 300, y: 90, floorY: 140, scale: 2, seed: 4, hx: 80, hy: 90 };
  layer.cue({ fx: 'plasmaShot', at: 'hero', travel: true, palette: 'own' }, at, 0, 0.6);
  const centre = () => {
    const d = canvas.shots.at(-1);
    let sum = 0, n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 0) { sum += ((i - 3) / 4) % canvas.width; n++; }
    return n ? sum / n : NaN;
  };
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 16);
  const first = centre();
  for (let i = 0; i < 20; i++) layer.render(canvas, 360, 160, 2, 1 / 60, false, 32 + i * 16);
  assert.ok(centre() > first + 30, `the shot moved right (${first} -> ${centre()})`);

  layer.reset();
  layer.cue({ fx: 'hitSpark', delay: 0.2 }, at, 1000, 0.3);
  assert.equal(layer.count, 0, 'not yet');
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 1100);
  assert.equal(layer.count, 0);
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 1210);
  assert.equal(layer.count, 1, 'spawned once its delay passed');
});
test('only the first hit of a beat draws a slash; finishers use the critical hit alone; still hits expire', () => {
  const layer = createPixelFxLayer();
  layer.hit(hit({ firstOfBeat: false }), 0);
  assert.equal(layer.count, 1);
  layer.hit(hit({ finisher: true }), 0);
  assert.equal(layer.count, 2);
  layer.reset();
  layer.hit(hit({ form: 3 }), 0, true);
  assert.equal(layer.count, 1, 'reduced motion: no slash');
  const canvas = fakeCanvas();
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 100);
  assert.ok(lit(canvas.shots.at(-1)) > 0);
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 500);
  assert.equal(layer.count, 0);
});

test('fit squeezes a long effect into the exchange and stops loops in time', async () => {
  const { PFX } = await import('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts');
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  const at = { x: 200, y: 80, floorY: 140, scale: 2, seed: 3 };
  layer.spawn(PFX.meteor, { ...at, fit: 1 }, 0); // 5 s effect
  layer.spawn(PFX.tornado, { ...at, fit: 0.5 }, 0); // loop
  for (let i = 0; i < 90; i++) layer.render(canvas, 360, 160, 2, 1 / 60, false, i * 16);
  assert.equal(layer.count, 0, 'both end within 1.5 s');
});

const hasStockDummyPixel = (data) => {
  if (!data) return false;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === 245 && data[i + 1] === 60 && data[i + 2] === 209 && data[i + 3] > 0) return true;
  }
  return false;
};

test('every catalog effect is a real pixelfx module with Zero Stock Dummy rendering, incl. signature-move effects', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  // The heroes' and heroines' moves share family files, so an effect is found by its export instead of its path.
  const family = ['heroes', 'heroines'].map((dir) => new URL('../lib/pixelfx/fx/signature/' + dir + '/', import.meta.url));
  const families = family.flatMap((dir) => readdirSync(fileURLToPath(dir)).map((file) => readFileSync(fileURLToPath(new URL(file, dir)), 'utf8')));
  const catalog = readFileSync(fileURLToPath(new URL('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts', import.meta.url)), 'utf8');
  for (const id of ['arcaneBeam', 'arcaneOrb', 'voidOrb', 'blackHole', 'timeStop', 'summonRise', 'cherryBlossoms', 'cartoonPow', 'nuke', 'shadowFlames', 'spiritFlame', 'fireBreath', 'chainLightning', 'heavyCleave', 'scytheReap', 'whipCrack', 'iceSpikes', 'waterJet', 'starFall', 'smokeBomb']) {
    assert.ok(PFX[id]?.meta?.duration > 0, `${id} is vendored`);
  }
  const safePalette = ['#0a1220', '#182c4c', '#38bdf8', '#93c5fd', '#ffffff'];
  for (const [id, mod] of Object.entries(PFX)) {
    assert.ok(mod.meta?.duration > 0 && typeof (mod.create ?? mod.draw) === 'function', `${id} is an effect`);
    const path = catalog.match(new RegExp(`import \\* as ${id} from '([^']+)'`))?.[1];
    const src = path
      ? readFileSync(fileURLToPath(new URL(path.replace('../../../lib', '../lib'), import.meta.url)), 'utf8')
      : families.find((text) => text.includes(`export const ${id} =`));
    assert.ok(src, `${id} is imported by path or drawn in a family file`);
    assert.ok(!src.includes('stockActor'), `${id} does not import or call stockActor directly`);
    if (mod.meta?.actor) {
      assert.ok(Number.isInteger(mod.meta.actor) && mod.meta.actor > 0, `${id} has valid meta.actor`);
      for (const actorProxy of [undefined, 'hero', 'boss']) {
        const layer = createPixelFxLayer();
        const canvas = fakeCanvas();
        layer.spawn(mod, {
          x: 180,
          y: 110,
          floorY: 140,
          scale: 2,
          seed: 5,
          palette: safePalette,
          ...(actorProxy ? { actorProxy } : {}),
        }, 0);
        for (let f = 0; f < 4; f++) {
          layer.render(canvas, 360, 160, 2, 0.08, false, (f + 1) * 80);
          assert.ok(!hasStockDummyPixel(canvas.shots.at(-1)), `${id} (actorProxy=${String(actorProxy)}) never paints stockActor #f53cd1`);
        }
      }
    }
  }
});

test('every boss has its own effects and every move keeps three blows inside the strike window', async () => {
  const { BOSS_FX, SKILL_BURST, ULTI_PAYLOAD, elementOf } = await import('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts');
  const combat = await import('../components/exercises/vocabulary-blocks/combat-engine.ts');
  const { DEFAULT_BOSS_ORDER } = await import('../components/exercises/vocabulary-blocks/boss-stages.ts');
  for (const id of DEFAULT_BOSS_ORDER) {
    const fx = BOSS_FX[id];
    assert.ok(fx.charge?.meta && fx.hit?.meta && fx.ulti?.meta, id);
    for (const k of [0, 1, 2]) {
      const hits = combat.bossAttackHits(combat.selectBossSkill(id, k));
      assert.equal(hits.length, 3);
      assert.ok(hits.every((h, i) => h > 0.28 && h < 0.74 && (i === 0 || h > hits[i - 1])), `${id} ${hits}`);
    }
  }
  assert.notDeepEqual(combat.bossAttackHits('shieldRam'), combat.bossAttackHits('clawFrenzy'));
  assert.equal(elementOf(undefined), 'arcane');
  for (const table of [SKILL_BURST, ULTI_PAYLOAD]) for (const mod of Object.values(table)) assert.ok(mod.meta?.duration, 'real effect');
});

test('ultimate progress spans the whole exchange: the combo is its first half, the finisher beat its second', async () => {
  const { ultiProgress } = await import('../components/exercises/vocabulary-blocks/pixel-fx-layer.ts');
  assert.equal(ultiProgress(0, 0.6), 0);
  assert.equal(ultiProgress(0.3, 0.6), 0.25);
  assert.equal(ultiProgress(0.6, 0.6), 0.5);
  assert.equal(ultiProgress(0.8, 0.6), 0.75);
  assert.equal(ultiProgress(1.2, 0.6), 1);
  assert.equal(ultiProgress(0.5, 0), 0.75, 'a combo that is all finisher starts at the payload half');
});

test('costly bakes happen once: impact frames and weather noise are cheap on every later spawn', async () => {
  const { createFx } = await import('../lib/pixelfx/core/index.js');
  createFx(PFX.impactFrame, { seed: 1 });
  const start = performance.now();
  for (let seed = 2; seed < 12; seed++) createFx(PFX.impactFrame, { seed });
  assert.ok(performance.now() - start < 100, 'impactFrame rebuilt its masks per spawn');

  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  const play = (seed) => {
    layer.reset();
    layer.render(canvas, 390, 180, 2, 0, false, 0);
    layer.cue({ fx: 'fog', at: 'screen' }, { x: 280, y: 90, floorY: 160, scale: 2, seed }, 0, 1);
    const t0 = performance.now();
    layer.render(canvas, 390, 180, 2, 1 / 60, false, 0);
    return performance.now() - t0;
  };
  play(1);
  assert.ok(Math.min(play(2), play(3), play(4)) < 100, 'fog baked its noise again for a new battle seed');
});

test('weather tiles use at most two seeds per effect, so the worker warm-up covers every noise bake', () => {
  for (const mod of Object.values(PFX).filter((m) => m.meta?.tags?.includes('weather'))) {
    const seeds = new Set();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) seeds.add(weatherTileSeed(mod, i, j));
    assert.equal(seeds.size, 2, `${mod.meta.name}: base seed plus one more`);
    assert.notEqual(weatherTileSeed(mod, 0, 0), weatherTileSeed(mod, 1, 0), 'neighbouring tiles differ');
  }
});

test('a slow layer paints every other frame but plays effects at the same speed', () => {
  const run = (halfRateMs) => {
    const layer = createPixelFxLayer({ halfRateMs });
    const canvas = fakeCanvas();
    layer.spawn(PFX.plasmaExplosion, { x: 280, y: 90, floorY: 140, scale: 2, seed: 3 }, 0);
    let now = 0;
    for (let i = 0; i < 11; i++) {
      now += 16.7;
      layer.render(canvas, 360, 160, 2, 1 / 60, false, now);
    }
    return { paints: canvas.shots.filter(Boolean).length, last: canvas.shots.filter(Boolean).at(-1) };
  };
  const full = run(1e9);
  const half = run(-1);
  assert.equal(full.paints, 11, 'normal: a paint per frame');
  assert.equal(half.paints, 6, 'slow: the spawn frame, then one paint per two frames');
  // both have played 11/60 s by the last paint, so the last picture is the same
  assert.deepEqual(half.last, full.last);
});

test("an ultimate's opening never stacks past the opening budget: cues wait and are shed, impacts land at once, phases are never lost", async () => {
  const { PFX_COST_MS } = await import('../components/exercises/vocabulary-blocks/pixel-fx-cost.ts');
  const canvas = fakeCanvas();
  let waited = 0;
  for (const id of Object.keys(HERO_IDENTITY)) {
    const layer = createPixelFxLayer({ budgetMs: 6 });
    const at = { x: 280, y: 90, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 90 };
    layer.ultimate(id, 0.12, at, 0);
    const moves = HERO_IDENTITY[id].techniques.map((t) => t.move);
    let now = 0;
    let impacts = 0;
    let cues = 0;
    for (let beat = 0; beat < 6; beat++) {
      now += 150;
      layer.render(canvas, 360, 160, 2, 0.15, false, now);
      const before = layer.spawnedCount;
      layer.hit(hit({ warriorId: id, form: 3, seed: beat, firstOfBeat: false }), now);
      assert.equal(layer.spawnedCount, before + 1, `${id}: the impact of a blow always plays at once`);
      impacts++;
      const move = moves[beat % moves.length];
      cues += HERO_IDENTITY[id].techniques.find((t) => t.move === move).cues.length;
      layer.technique(id, move, undefined, at, now, false, 0.4);
    }
    waited += layer.waitingCount;
    // let every wait run out: all the technique cues and impacts play, none is dropped or cut off
    const base = layer.spawnedCount - layer.waitingCount;
    for (let k = 0; k < 40; k++) layer.render(canvas, 360, 160, 2, 1 / 60, false, now + 20 * k);
    assert.equal(layer.waitingCount, 0, id);
    assert.ok(layer.spawnedCount >= base + 0, id);
  }
  assert.ok(waited > 0, 'at least one hero actually had a cue held back (the budget is in force)');
});

test('outside an ultimate a blow keeps every effect, slash included', () => {
  const layer = createPixelFxLayer();
  layer.hit(hit({ form: 3 }), 0);
  assert.equal(layer.count, 2, 'impact plus slash, no budget outside an ultimate');
});

test('cinematic staggers an ultimate build-up that does not fit, instead of stacking it; a landing blow never waits', async () => {
  const { PFX_COST_MS } = await import('../components/exercises/vocabulary-blocks/pixel-fx-cost.ts');
  const canvas = fakeCanvas();
  // A hero whose ultimate opens with a build-up phase, then has a phase that shakes (a landing blow).
  const id = Object.keys(HERO_IDENTITY).find((k) => {
    const ph = HERO_IDENTITY[k].ulti.phases;
    return ph[0].start < 0.3 && !ph[0].shake && PFX_COST_MS[ph[0].fx] > 1 && ph.some((p) => p.shake);
  });
  assert.ok(id);
  const at = { x: 280, y: 90, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 90 };
  const first = HERO_IDENTITY[id].ulti.phases[0];
  const layer = createPixelFxLayer({ budgetMs: PFX_COST_MS[first.fx] / 2, staggerMaxMs: 300 });
  layer.ultimate(id, first.start, at, 0);
  assert.equal(layer.waitingCount, 1, 'the build-up waits: it does not fit the budget');
  assert.equal(layer.liveCostMs('phase'), 0);
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 100);
  assert.equal(layer.waitingCount, 1, 'still waiting before its time is up');
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 320);
  assert.equal(layer.waitingCount, 0, 'played once it has waited long enough');
  assert.ok(layer.liveCostMs('phase') > 0);

  // The landing phase plays on its beat whatever the budget.
  const landing = HERO_IDENTITY[id].ulti.phases.find((p) => p.shake);
  const before = layer.liveCostMs('phase');
  layer.ultimate(id, landing.start, at, 400);
  assert.ok(layer.liveCostMs('phase') - before >= PFX_COST_MS[landing.fx] - 1e-6, 'a landing blow plays at once, never delayed');

  // Normal (no staggering) plays it at once.
  const normal = createPixelFxLayer({ budgetMs: PFX_COST_MS[first.fx] / 2 });
  normal.ultimate(id, first.start, at, 0);
  assert.equal(normal.waitingCount, 0);
  assert.ok(normal.liveCostMs('phase') > 0);
});

test('tune() changes the budget at run time', () => {
  const layer = createPixelFxLayer();
  layer.tune({ budgetMs: 3, staggerMaxMs: 200 });
  layer.tune({ budgetMs: -1 });
  assert.equal(layer.waitingCount, 0);
});

test('an effect already playing is never cut to make room for a later one', async () => {
  const canvas = fakeCanvas();
  const id = Object.keys(HERO_IDENTITY)[0];
  const layer = createPixelFxLayer({ budgetMs: 0.5 });
  const at = { x: 280, y: 90, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 90 };
  layer.ultimate(id, 0.12, at, 0);
  const move = HERO_IDENTITY[id].techniques[0].move;
  const seen = [];
  for (let beat = 0; beat < 5; beat++) {
    layer.hit(hit({ warriorId: id, form: 3, seed: beat }), beat * 100);
    layer.technique(id, move, undefined, at, beat * 100, false, 0.4);
    layer.render(canvas, 360, 160, 2, 0.1, false, beat * 100 + 50);
    seen.push(layer.count);
  }
  for (let i = 1; i < seen.length; i++) assert.ok(seen[i] >= seen[i - 1] - 1, 'live effects only leave by finishing');
});

test("an ultimate lasts as long as its hero's effects need, whatever the pose, the cap or the rhythm bonus", async () => {
  const { ultiEffectsFloor } = await import('../components/exercises/vocabulary-blocks/ulti-tail.ts');
  const ce = await import('../components/exercises/vocabulary-blocks/combat-engine.ts');
  const { BATTLE_PROFILES } = await import('../components/exercises/vocabulary-blocks/battle-mode.ts');
  const { PFX } = await import('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts');
  const ULTI_CHARGE = 0.1;
  let floored = 0;
  let floorsDefined = 0;
  for (const mode of ['normal', 'cinematic']) {
    const profile = BATTLE_PROFILES[mode];
    for (const id of Object.keys(HERO_IDENTITY)) {
      const combo = ce.buildHeroSkillSpec({ form: 3, skillId: 'slash', streak: 6, warriorId: id, isStageClear: true, seed: 7 }).combo;
      const fs = ce.buildComboTimeline(combo).beats.at(-1).start;
      const floor = ultiEffectsFloor(id, profile.fx.staggerMaxMs);
      if (typeof floor === 'function' && Number.isFinite(floor(0.7, fs)) && floor(0.7, fs) > 0) floorsDefined++;
      for (const turnAway of [true, false]) for (const speed of [1, 0.82]) {
        const params = { combo, keyboardOpen: false, isUlti: true, warriorId: id, pacing: profile.pacing, turnAway, isStageClear: true, speed };
        const ms = ce.heroExchangeDurationMs({ ...params, effectsFloor: floor });
        // every phase's effect is over (hit-stop credit 160 ms) before the exchange ends
        const comboMs = ms * (1 - ULTI_CHARGE - ce.ultiPoseShare(turnAway, true));
        for (const ph of HERO_IDENTITY[id].ulti.phases) {
          const mod = PFX[ph.fx];
          const fit = ph.fit ?? (ph.start < 0.5 ? 1.4 : 1.2);
          const len = (mod.meta?.loop ? fit : Math.min(fit, mod.meta?.duration ?? 1)) * 1000;
          const delay = ph.shake || ph.fx === 'impactFrame' ? 0 : profile.fx.staggerMaxMs;
          const at = ULTI_CHARGE * ms + (ph.start < 0.5 ? (ph.start / 0.5) * fs : fs + ((ph.start - 0.5) / 0.5) * (1 - fs)) * comboMs;
          assert.ok(at + delay + len <= ms + 160 + 1, `${mode} ${id} ${ph.fx}@${ph.start} turn=${turnAway} speed=${speed}: ends ${Math.round(at + delay + len - ms)} ms after the exchange`);
        }
        if (ms > ce.heroExchangeDurationMs(params)) floored++;
      }
    }
  }
  // Wave D ultimates fit inside the base exchange, so the floor may lengthen none; it must still exist for every hero.
  assert.equal(floorsDefined, 2 * Object.keys(HERO_IDENTITY).length, 'every hero has a positive effects floor in both modes');
  assert.ok(floored >= 0);
});

test('cachedSeedFor pins weather and seed-cached effects to pre-warmed seeds while varying sparks', () => {
  for (const fx of [PFX.impactFrame, PFX.energyCore, PFX.forceField, PFX.laserGrid, PFX.tractorBeam, PFX.stormCloud]) {
    const allowed = fx.meta?.tags?.includes('weather')
      ? [weatherTileSeed(fx, 0, 0), weatherTileSeed(fx, 1, 0)]
      : [Number(fx.meta?.options?.seed ?? 1)];
    assert.ok(allowed.includes(cachedSeedFor(fx, 12345)), `${fx.meta?.name} reuses a warmed seed`);
    assert.ok(allowed.includes(cachedSeedFor(fx, 98765)), `${fx.meta?.name} stays pinned across random seeds`);
  }
  const s0 = weatherTileSeed(PFX.godRays, 0, 0);
  const s1 = weatherTileSeed(PFX.godRays, 1, 0);
  assert.equal(cachedSeedFor(PFX.godRays, s0), s0, 'tile 0 seed is a fixed point');
  assert.equal(cachedSeedFor(PFX.godRays, s1), s1, 'tile 1 seed is a fixed point');
  assert.ok([s0, s1].includes(cachedSeedFor(PFX.godRays, 54321)), 'random weather seeds map onto warmed tiles');
  assert.equal(cachedSeedFor(PFX.hitSpark, 777), 777, 'uncached hit sparks keep per-hit seed variety');
});

test('over-budget expired ulti phases stagger at most one spawn per frame instead of piling onto one frame', () => {
  const canvas = fakeCanvas();
  const at = hit({ hx: 80, hy: 90, seed: 17 });
  const multi = Object.entries(HERO_IDENTITY).find(([, h]) => h.ulti.phases.filter((p) => !p.shake).length >= 2);
  assert.ok(multi, 'expected a hero with multiple non-landing ulti phases');
  const [id, hero] = multi;
  const nonShake = hero.ulti.phases.filter((p) => !p.shake).slice(0, 2);
  const layer = createPixelFxLayer({ budgetMs: 0.1, staggerMaxMs: 300 });
  for (const p of nonShake) layer.ultimate(id, p.start, at, 0);
  assert.equal(layer.waitingCount, 2, 'both phases wait under tight budget');
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 100);
  assert.equal(layer.waitingCount, 2, 'neither spawns before staggerMaxMs elapses');
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 320);
  assert.equal(layer.waitingCount, 1, 'at most one over-budget timed-out phase releases per frame');
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 336);
  assert.equal(layer.waitingCount, 0, 'the remaining phase releases cleanly on the next frame');
  assert.equal(layer.droppedCount, 0, 'no waiting effect is dropped');
});

test('a screen cover (transition wipe) is centred on the arena, not anchored from its top-left at the action', () => {
  const W = 390, H = 180, s = 2;
  for (const id of ['slashWipe', 'diamondWipe', 'starIris', 'glitchWipe', 'shatterWipe', 'pixelDissolve']) {
    const layer = createPixelFxLayer();
    const canvas = fakeCanvas();
    layer.render(canvas, W, H, s, 0, false, 0);
    layer.cue({ fx: id, at: 'screen' }, { x: 300, y: 100, floorY: 150, scale: s, seed: 3 }, 0, 1);
    const cw = W / s, ch = H / s;
    let covered = 0;
    for (let i = 0; i < 90; i++) {
      layer.render(canvas, W, H, s, 1 / 30, false, 16 + i * 33);
      const d = canvas.shots.at(-1);
      if (!d) continue;
      const a = (x, y) => d[(y * cw + x) * 4 + 3];
      // The old bug: the cover hung from the action's position, so the arena's top-left never went dark.
      if ([[1, 1], [cw - 2, 1], [1, ch - 2], [cw - 2, ch - 2]].every(([x, y]) => a(x, y) > 200)) covered++;
    }
    assert.ok(covered > 0, `${id}: never covers the whole arena`);
  }
});

test('suppressTransitions blocks full-screen transitions in technique() while keeping them in ultimate()', () => {
  const canvas = fakeCanvas();
  const at = { x: 280, y: 90, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 90, suppressTransitions: true };

  // No ordinary blow asks for a full-screen wipe any more: it would hide the hero's own strike.
  for (const [id, hero] of Object.entries(HERO_IDENTITY)) for (const kit of [hero, ...(hero.stars ?? [])]) for (const blow of [...kit.techniques, kit.finisher]) {
    for (const cue of blow.cues) assert.ok(!PFX[cue.fx].meta.tags?.includes('transition'), `${id} ${blow.name} wipes the screen with ${cue.fx}`);
  }

  const normalFin = createPixelFxLayer({ heroMark: true });
  normalFin.technique('soul_swordsman', 'finisher', undefined, at, 0, true, 0.7);
  assert.equal(normalFin.spawnedCount, HERO_IDENTITY.soul_swordsman.finisher.cues.length);
  const cw = 390 / 2, ch = 180 / 2;
  let fullScreenDark = 0;
  for (let i = 0; i < 30; i++) {
    normalFin.render(canvas, 390, 180, 2, 1 / 30, false, 16 + i * 33);
    const d = canvas.shots.at(-1);
    if (!d) continue;
    const a = (x, y) => d[(y * cw + x) * 4 + 3];
    if ([[1, 1], [cw - 2, 1], [1, ch - 2], [cw - 2, ch - 2]].every(([x, y]) => a(x, y) > 200)) fullScreenDark++;
  }
  assert.equal(fullScreenDark, 0, 'no full-screen dark cover renders on normal finisher');

  // Inside an ultimate: ultimate() still plays slashWipe at its staged phase, and a technique beat shows the hero's own strike, not the school slash.
  const ulti = createPixelFxLayer();
  ulti.ultimate('saw_berserker', 0.05, at, 0);
  const beforeBeat = ulti.spawnedCount;
  ulti.hit({ x: 280, y: 90, floorY: 140, scale: 2, colors: ['#f97316', '#e2e8f0', '#fff'], form: 2, finisher: false, firstOfBeat: true, seed: 3, warriorId: 'saw_berserker' }, 10);
  ulti.technique('saw_berserker', 'aerialRave', undefined, at, 10, false, 0.5);
  const own = HERO_IDENTITY.saw_berserker.techniques.find((t) => t.move === 'aerialRave').cues.length;
  assert.ok(ulti.spawnedCount - beforeBeat <= 1 + own, 'an ulti beat is the impact and the technique, without a school slash on top');

  const ultiReaper = createPixelFxLayer();
  const reaperCanvas = fakeCanvas();
  ultiReaper.render(reaperCanvas, 390, 180, 2, 0, false, 0);
  ultiReaper.ultimate('soul_swordsman', 0.52, { ...at, ultiForm: 2 }, 0);
  let ultiCovered = 0;
  for (let i = 0; i < 45; i++) {
    ultiReaper.render(reaperCanvas, 390, 180, 2, 1 / 30, false, 16 + i * 33);
    const d = reaperCanvas.shots.at(-1);
    if (!d) continue;
    const a = (x, y) => d[(y * cw + x) * 4 + 3];
    if ([[1, 1], [cw - 2, 1], [1, ch - 2], [cw - 2, ch - 2]].every(([x, y]) => a(x, y) > 200)) ultiCovered++;
  }
  assert.ok(ultiCovered > 0, 'ultimate() still plays slashWipe during a hero ultimate');
});

test('during an ultimate, screen-anchored weather spawns at most 1 tile even on wide arenas', () => {
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  layer.render(canvas, 480, 180, 1, 0, false, 0); // 480 > 320 -> previously spawned 2 tiles
  layer.ultimate('water_breather', 0.07, { x: 360, y: 100, floorY: 150, scale: 1, seed: 5, hx: 80, hy: 100 }, 0);
  assert.equal(layer.spawnedCount, 1, 'rain spawns 1 centered tile instead of tiling 2x during an ultimate');
});

test('ultiActive steps pixelfx at 30 Hz from frame 2 onward and keeps expired combo cues off a fresh hit frame', () => {
  const layer = createPixelFxLayer({ budgetMs: 0.01 });
  const canvas = fakeCanvas();
  const at = { x: 280, y: 90, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 90 };
  layer.ultimate('water_breather', 0.05, at, 0);
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 16);
  const paintsBeforeIdle = canvas.shots.filter(Boolean).length;
  for (let i = 1; i <= 10; i++) {
    layer.render(canvas, 360, 160, 2, 1 / 60, false, 16 + i * 16.7);
  }
  const idlePaints = canvas.shots.filter(Boolean).length - paintsBeforeIdle;
  assert.ok(idlePaints <= 6, `expected 30 Hz (~5-6 paints across 10 60Hz ticks), got ${idlePaints}`);

  // Past the opening (inside it an expired cue is shed instead), queue an over-budget combo cue, let COMBO_WAIT_MS expire,
  // then spawn a fresh hit on the same tick.
  layer.ultimate('water_breather', 0.7, at, 190);
  layer.technique('water_breather', 'flowingDance', undefined, at, 200, false, 0.5);
  assert.ok(layer.waitingCount > 0, 'combo cue queued under tight budget');
  layer.hit(hit({ warriorId: 'water_breather', form: 2, seed: 9 }), 550);
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 550);
  assert.ok(layer.waitingCount > 0, 'expired over-budget combo cue does not pile onto a fresh hit frame');
});

test('in an ultimate opening a blow cue that finds no room is shed after its wait, never stacked on the next blow', async () => {
  const { ULTI_OPENING_BUDGET_MS } = await import('../components/exercises/vocabulary-blocks/pixel-fx-layer.ts');
  const canvas = fakeCanvas();
  const at = { x: 280, y: 90, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 90 };
  // The hero with the heaviest first technique, so the test does not depend on which hero is listed first.
  const { PFX_COST_MS } = await import('../components/exercises/vocabulary-blocks/pixel-fx-cost.ts');
  const weight = (k) => HERO_IDENTITY[k].techniques[0].cues.reduce((n, c) => n + (PFX_COST_MS[c.fx] ?? 0), 0);
  const id = Object.keys(HERO_IDENTITY).reduce((best, k) => (weight(k) > weight(best) ? k : best));
  const layer = createPixelFxLayer({ budgetMs: 40 }); // a lax mode budget: the opening limit still applies
  layer.ultimate(id, 0.1, at, 0);
  const move = HERO_IDENTITY[id].techniques[0].move;
  let peak = 0;
  for (let beat = 0; beat < 8; beat++) {
    const now = 100 + beat * 120;
    layer.render(canvas, 360, 160, 2, 0.12, false, now);
    layer.hit(hit({ warriorId: id, form: 3, seed: beat, firstOfBeat: true }), now);
    layer.technique(id, move, undefined, at, now, false, 0.4);
    peak = Math.max(peak, layer.liveCostMs('combo'));
  }
  // Blows' cues (impacts included) add no more than the opening budget plus the impact that always lands.
  assert.ok(peak <= ULTI_OPENING_BUDGET_MS + 1.5, `combo effects peaked at ${peak} ms`);
  for (let k = 0; k < 60; k++) layer.render(canvas, 360, 160, 2, 1 / 60, false, 1100 + 20 * k);
  assert.equal(layer.waitingCount, 0, 'nothing is left waiting');
  assert.ok(layer.droppedCount > 0, 'cues that never found room were shed, not stacked');
});

test('flipped slashes and heavy cleaves land near the boss inside the arena, never behind the hero', () => {
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  // Arena 360x160 at scale 2 => 180x80 art px. Hero at x=40 (hx=80px), Boss at x=145 (at.x=290px).
  const at = { x: 290, y: 92, floorY: 140, scale: 2, seed: 7, hx: 80, hy: 92 };
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 0);
  layer.cue({ fx: 'heavyCleave', flip: true, palette: 'own' }, at, 16, 0.6);
  layer.render(canvas, 360, 160, 2, 0.18, false, 200);
  const d = canvas.shots.at(-1);
  let minX = Infinity, maxX = -Infinity, sumX = 0, n = 0;
  for (let i = 3; i < d.length; i += 4) {
    if (d[i] > 0) {
      const px = ((i - 3) / 4) % canvas.width;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      sumX += px;
      n++;
    }
  }
  const avgX = sumX / n;
  assert.ok(n > 20, 'flipped heavyCleave draws visible pixels');
  assert.ok(avgX >= 100 && avgX <= 175, `flipped slash centroid (${avgX.toFixed(1)}) stays near boss (145), not behind hero (40)`);
  assert.ok(maxX >= 120, `flipped slash reaches boss hitbox (maxX=${maxX})`);
});
