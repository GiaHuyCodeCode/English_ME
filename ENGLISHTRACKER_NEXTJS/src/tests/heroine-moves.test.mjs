import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_IDENTITY, heroKitAt } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { WAVE_E_A } from '../components/exercises/vocabulary-blocks/hero-identity/wave-e-a.ts';
import { WAVE_E_B } from '../components/exercises/vocabulary-blocks/hero-identity/wave-e-b.ts';
import { heroUltiAt } from '../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts';
import { AIR_MOVES, LANDING_MOVES, LAUNCH_MOVES, buildComboScript, getWarriorKit, getWarriorTechnique } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { PFX, STRUCK_BY } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { PFX_COST_MS } from '../components/exercises/vocabulary-blocks/pixel-fx-cost.ts';
import { heroRamp } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { HERO_PALETTE } from '../components/exercises/vocabulary-blocks/hero-palettes.ts';
import { buildHeroSkillSpec } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import * as heroines from '../lib/pixelfx/fx/signature/heroines/index.js';
import { createFrame, clearFrame, createFx } from '../lib/pixelfx/core/index.js';
import { Painter } from '../lib/pixelfx/core/painter.js';

const ids = Object.keys({ ...WAVE_E_A, ...WAVE_E_B });
const STARS = [1, 2, 3, 4];
const payoffOf = (id, star) => heroUltiAt(id, star).phases.filter((p) => !p.aftershock).at(-1).fx;
const blowsOf = (kit) => [...kit.techniques, kit.finisher];
const shown = (cue) => STRUCK_BY[cue.fx] ?? cue.fx;
const markOf = (id) => id.replace(/_(\w)/g, (_, ch) => ch.toUpperCase()) + 'Mark';

test('a heroine keeps four different ultimates, and no other heroine has any of them', () => {
  assert.equal(ids.length, 50);
  const owner = new Map();
  for (const id of ids) for (const star of STARS) {
    const fx = payoffOf(id, star);
    assert.ok(!owner.has(fx), `${id} ★${star} pays off with ${fx}, already ${owner.get(fx)}`);
    owner.set(fx, `${id} ★${star}`);
  }
});

test('her ordinary blows never play one of her ultimates', () => {
  for (const id of ids) {
    const payoffs = new Set(STARS.map((s) => payoffOf(id, s)));
    for (const star of STARS) for (const blow of blowsOf(heroKitAt(id, star))) for (const cue of blow.cues) {
      assert.ok(!payoffs.has(cue.fx) && !payoffs.has(shown(cue)), `${id} ★${star} ${blow.name} shows ${cue.fx}`);
    }
  }
});

test('every blow carries her own mark, in her own colours, and marks are never shared', () => {
  for (const id of ids) for (const star of STARS) for (const blow of blowsOf(heroKitAt(id, star))) {
    const marks = blow.cues.filter((c) => c.fx.endsWith('Mark'));
    assert.deepEqual(marks.map((c) => c.fx), [markOf(id)], `${id} ${blow.name}`);
    assert.ok(PFX[marks[0].fx], markOf(id));
    for (const cue of blow.cues) assert.ok(!cue.palette || cue.palette === 'hero', `${id} ${blow.name}: ${cue.fx} leaves her palette`);
  }
});

test('a star rewrites the fight: new names, new motions, new effects, a new finisher', () => {
  for (const id of ids) for (const star of [2, 3, 4]) {
    const was = heroKitAt(id, star - 1);
    const now = heroKitAt(id, star);
    const fresh = now.techniques.filter((t) => !was.techniques.includes(t));
    assert.equal(fresh.length, 2, `${id} ★${star}`);
    assert.notEqual(now.finisher.name, was.finisher.name, id);
    const key = (kit) => kit.finisher.cues.map((c) => c.fx).join();
    assert.notEqual(key(now), key(was), `${id} ★${star} finisher only changed its name`);
    fresh.forEach((t) => {
      const old = was.techniques[now.techniques.indexOf(t)];
      assert.notDeepEqual([t.move, ...t.cues.map((c) => c.fx)], [old.move, ...old.cues.map((c) => c.fx)], `${id} ★${star} ${t.name}`);
    });
  }
});

test('ultimates do not share one staging per star', () => {
  for (const star of STARS) {
    const count = {};
    const frames = {};
    for (const id of ids) {
      const { director, phases } = heroUltiAt(id, star);
      count[director] = (count[director] ?? 0) + 1;
      const frame = `${director}:${phases[0].fx}`;
      frames[frame] = (frames[frame] ?? 0) + 1;
    }
    assert.ok(Object.keys(count).length >= 5, `★${star} uses ${Object.keys(count)}`);
    assert.ok(Math.max(...Object.values(frames)) <= 5, `★${star} repeats an opening: ${JSON.stringify(frames)}`);
  }
  for (const id of ids) assert.ok(new Set(STARS.map((s) => heroUltiAt(id, s).director)).size >= 3, `${id} is staged the same way at every star`);
});

test('technique names are unique across every star and every hero', () => {
  const seen = new Map();
  for (const [id, h] of Object.entries(HERO_IDENTITY)) {
    const blows = [...h.techniques, ...(h.stars ?? []).flatMap((s) => s.techniques)];
    for (const { name } of blows) {
      assert.ok(!seen.has(name), `${name}: ${id} and ${seen.get(name)}`);
      seen.set(name, id);
    }
  }
});

test('an evolved kit still makes a playable combo out of its own moves', () => {
  for (const id of ids) for (const star of STARS) {
    const kit = getWarriorKit(id, star);
    const moves = kit.techniques.map((t) => t.move);
    assert.equal(new Set(moves).size, 6, `${id} ★${star} repeats a move`);
    assert.ok(moves.some((m) => LAUNCH_MOVES.has(m)) && moves.some((m) => LANDING_MOVES.has(m)), `${id} ★${star}`);
    assert.ok(moves.filter((m) => AIR_MOVES.has(m)).length >= 2, `${id} ★${star} has too few air moves`);
    for (let seed = 1; seed <= 12; seed++) for (const b of buildComboScript({ form: star, skillId: 'slash', warriorId: id, seed }).beats) {
      if (b.move === 'finisher') continue;
      assert.ok(getWarriorTechnique(id, b.move, star), `${id} ★${star} plays ${b.move}, not in its kit`);
    }
  }
  assert.equal(getWarriorKit('water_breather', 4), getWarriorKit('water_breather'), 'a hero without star kits keeps its one kit');
});

test('evolved blows stay light enough for a phone', () => {
  for (const id of ids) for (const star of STARS) for (const blow of blowsOf(heroKitAt(id, star))) {
    const cost = blow.cues.reduce((sum, c) => sum + (PFX_COST_MS[shown(c)] ?? 0), 0);
    assert.ok(cost < 16, `${id} ★${star} ${blow.name} costs ${cost.toFixed(1)} ms`);
  }
});

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));

test('her colour stays hers at every star, instead of bleaching to white', () => {
  for (const id of ids) {
    const base = heroRamp(buildHeroSkillSpec({ form: 1, skillId: 'slash', streak: 1, warriorId: id }).colors, id);
    for (const form of [2, 3, 4]) {
      const ramp = heroRamp(buildHeroSkillSpec({ form, skillId: 'slash', streak: 1, warriorId: id }).colors, id);
      assert.equal(ramp[2], base[2], `${id} ★${form} loses her main colour`);
      assert.ok(far(ramp[3], '#ffffff') > 25, `${id} ★${form} bright step is white`);
    }
  }
});

test('no two heroines wear the same pair of colours', () => {
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
    const gap = far(HERO_PALETTE[a][1], HERO_PALETTE[b][1]) + far(HERO_PALETTE[a][2], HERO_PALETTE[b][2]);
    assert.ok(gap > 45, `${a} and ${b} look alike (${gap.toFixed(0)})`);
  }));
});

test('every new effect draws real coordinates at any throwing distance (point blank once hung the fight)', () => {
  const bad = new Set();
  let now = '';
  const kept = {};
  for (const shape of ['line', 'beam', 'disc', 'ellipse', 'ring', 'polyline', 'poly', 'tri', 'rect']) {
    const draw = kept[shape] = Painter.prototype[shape];
    Painter.prototype[shape] = function (...args) {
      if (args.flat(2).some((v) => typeof v === 'number' && !Number.isFinite(v))) return void bad.add(now);
      return draw.apply(this, args);
    };
  }
  try {
    const frame = createFrame(240, 140);
    for (const [name, mod] of Object.entries(heroines)) for (const reach of mod.meta.options.reach ? [12, 30, 60, 210] : [0]) {
      const fx = createFx(mod, { x: 40, y: 90, seed: 5, ...(reach ? { reach } : {}) });
      now = `${name} at ${reach}`;
      for (let t = 0; t < mod.meta.duration; t += 1 / 20) { clearFrame(frame); fx.update(1 / 20); fx.draw(frame); }
    }
  } finally {
    Object.assign(Painter.prototype, kept);
  }
  assert.deepEqual([...bad], []);
});
