// "Cover the hero, and the move still tells who it is": what that asks of the first 100 heroes (the heroines #101-#150
// have the same guard in heroine-moves.test.mjs).
import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_IDENTITY, heroKitAt } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { heroUltiAt } from '../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts';
import { AIR_MOVES, LANDING_MOVES, LAUNCH_MOVES, buildComboScript, getWarriorKit, getWarriorTechnique } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { PFX, STRUCK_BY } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { PFX_COST_MS } from '../components/exercises/vocabulary-blocks/pixel-fx-cost.ts';
import * as heroes from '../lib/pixelfx/fx/signature/heroes/index.js';
import { createFrame, clearFrame, createFx } from '../lib/pixelfx/core/index.js';
import { Painter } from '../lib/pixelfx/core/painter.js';

const camel = (id) => id.replace(/_(\w)/g, (_, ch) => ch.toUpperCase());
const ids = Object.keys(HERO_IDENTITY).filter((id) => heroes[camel(id) + 'Mark']);
const STARS = [1, 2, 3, 4];
const ownOf = (id) => new Set(Object.keys(heroes).filter((fx) => new RegExp(`^${camel(id)}(Mark|Strike|Finish|Star\\d)$`).test(fx)));
const payoffOf = (id, star) => heroUltiAt(id, star).phases.filter((p) => !p.aftershock).at(-1).fx;
const blowsOf = (kit) => [...kit.techniques, kit.finisher];
const shown = (cue) => STRUCK_BY[cue.fx] ?? cue.fx;

test('all 100 heroes have a mark and a strike of their own', () => {
  assert.equal(ids.length, 100);
  for (const id of ids) assert.ok(heroes[camel(id) + 'Strike'], id);
});

test('every blow at every star shows the hero own mark, and never something drawn for another hero', () => {
  for (const id of ids) {
    const own = ownOf(id);
    for (const star of STARS) {
      for (const blow of blowsOf(heroKitAt(id, star))) {
        assert.equal(blow.cues.filter((c) => c.fx === camel(id) + 'Mark').length, 1, `${id} ★${star} ${blow.name}`);
        for (const cue of blow.cues) assert.ok(own.has(cue.fx) || !heroes[cue.fx], `${id} ★${star} ${blow.name} borrows ${cue.fx}`);
      }
      const phases = heroUltiAt(id, star).phases;
      for (const { fx } of phases) assert.ok(own.has(fx) || !heroes[fx], `${id} ★${star} ultimate borrows ${fx}`);
    }
  }
});

test('every ultimate shows something no other hero has', () => {
  const users = new Map();
  for (const id of Object.keys(HERO_IDENTITY)) for (const star of STARS) {
    for (const { fx } of heroUltiAt(id, star).phases) (users.get(fx) ?? users.set(fx, new Set()).get(fx)).add(id);
  }
  for (const id of ids) for (const star of STARS) {
    assert.ok(heroUltiAt(id, star).phases.some((p) => users.get(p.fx).size === 1), `${id} ★${star}`);
  }
});

test('the four stars end in four different ultimates, none of them seen in an ordinary blow', () => {
  for (const id of ids) {
    const payoffs = new Set(STARS.map((s) => payoffOf(id, s)));
    assert.equal(payoffs.size, 4, `${id}: ${[...payoffs]}`);
    for (const star of STARS) for (const blow of blowsOf(heroKitAt(id, star))) for (const cue of blow.cues) {
      assert.ok(!payoffs.has(cue.fx) && !payoffs.has(shown(cue)), `${id} ★${star} ${blow.name} shows ${cue.fx}`);
    }
  }
});

test('a star rewrites two techniques and the finisher: new name, new motion, a stronger strike', () => {
  for (const id of ids) for (const star of [2, 3, 4]) {
    const was = heroKitAt(id, star - 1);
    const now = heroKitAt(id, star);
    const fresh = now.techniques.filter((t) => !was.techniques.includes(t));
    assert.equal(fresh.length, 2, `${id} ★${star}`);
    for (const t of fresh) {
      assert.notEqual(t.move, was.techniques[now.techniques.indexOf(t)].move, `${id} ★${star} ${t.name}`);
      assert.equal(t.cues.find((c) => c.fx !== camel(id) + 'Mark' && c.fx.startsWith(camel(id)))?.opts?.v, star, `${id} ★${star} ${t.name}`);
    }
    assert.notEqual(now.finisher.name, was.finisher.name, id);
    assert.notDeepEqual(now.finisher.cues, was.finisher.cues, `${id} ★${star} finisher only changed its name`);
  }
});

test('the techniques of one hero are not all the same picture when the hero has several', () => {
  for (const id of ids) {
    const strike = PFX[camel(id) + 'Strike'];
    if ((strike.meta.dances?.length ?? 0) < 2) continue;
    for (const star of STARS) {
      const shown = heroKitAt(id, star).techniques.flatMap((t) => t.cues.filter((c) => c.fx !== camel(id) + 'Mark').map((c) => c.fx + (c.opts?.dance ?? '')));
      assert.ok(new Set(shown).size >= 2, `${id} ★${star}: ${shown}`);
    }
  }
});

test('an evolved kit still makes a playable combo out of its own moves', () => {
  for (const id of ids) for (const star of STARS) {
    const moves = getWarriorKit(id, star).techniques.map((t) => t.move);
    assert.equal(new Set(moves).size, 6, `${id} ★${star} repeats a move`);
    assert.ok(moves.some((m) => LAUNCH_MOVES.has(m)) && moves.some((m) => LANDING_MOVES.has(m)), `${id} ★${star}`);
    assert.ok(moves.filter((m) => AIR_MOVES.has(m)).length >= 2, `${id} ★${star} has too few air moves`);
    for (let seed = 1; seed <= 6; seed++) for (const b of buildComboScript({ form: star, skillId: 'slash', warriorId: id, seed }).beats) {
      if (b.move !== 'finisher') assert.ok(getWarriorTechnique(id, b.move, star), `${id} ★${star} plays ${b.move}, not in its kit`);
    }
  }
});

test('blows stay light enough for a phone', () => {
  for (const id of ids) for (const star of STARS) for (const blow of blowsOf(heroKitAt(id, star))) {
    const cost = blow.cues.reduce((sum, c) => sum + (PFX_COST_MS[shown(c)] ?? 0), 0);
    assert.ok(cost < 16, `${id} ★${star} ${blow.name} costs ${cost.toFixed(1)} ms`);
  }
});

/** The shape of an effect at one moment, colours ignored: every hero painted in the same grey ramp. */
const GREY = ['#202020', '#606060', '#a0a0a0', '#d0d0d0', '#ffffff'];
const shapeOf = (mod, at) => {
  const frame = createFrame(130, 110);
  const fx = createFx(mod, { x: 65, y: 62, seed: 5, palette: GREY, grow: 1 });
  for (let t = 0; t < at; t += 1 / 30) { clearFrame(frame); fx.update(1 / 30); fx.draw(frame); }
  return Uint8Array.from(frame.color, (c) => (c ? 1 + (((c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255)) >> 8) : 0));
};

test('no two marks look alike, even without their colours', () => {
  const shapes = Object.entries(heroes).filter(([fx]) => fx.endsWith('Mark')).map(([fx, mod]) => [fx, shapeOf(mod, 0.25)]);
  for (const [fx, s] of shapes) assert.ok(s.reduce((n, v) => n + (v > 0), 0) > 250, `${fx} is too small to recognise`);
  shapes.forEach(([a, sa], i) => shapes.slice(i + 1).forEach(([b, sb]) => {
    let any = 0;
    let same = 0;
    for (let k = 0; k < sa.length; k++) if (sa[k] || sb[k]) { any++; if (sa[k] === sb[k]) same++; }
    assert.ok(same / any < 0.6, `${a} and ${b} are ${Math.round((same / any) * 100)}% the same drawing`);
  }));
});

test('every new effect draws real coordinates', () => {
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
    for (const [name, mod] of Object.entries(heroes)) {
      now = name;
      const fx = createFx(mod, { x: 120, y: 90, seed: 5 });
      for (let t = 0; t < mod.meta.duration; t += 1 / 15) { clearFrame(frame); fx.update(1 / 15); fx.draw(frame); }
    }
  } finally {
    Object.assign(Painter.prototype, kept);
  }
  assert.deepEqual([...bad], []);
});
