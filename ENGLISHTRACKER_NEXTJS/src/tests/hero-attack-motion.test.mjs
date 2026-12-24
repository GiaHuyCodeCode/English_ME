import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  WARRIOR_KITS, getWarriorKit, HERO_SKILL_MOTION, MIN_SWING_MS, buildComboScript, buildComboTimeline, computeCombatSnapshot, heldPhase,
  heroExchangeDurationMs, selectHeroSkill, swingHits,
} from "../components/exercises/vocabulary-blocks/combat-engine.ts";
import { bakeSlotFor, ultiWarmJobs } from "../lib/hero-3d/prebake.ts";
import { familyOf } from "../lib/hero-3d/combat-keys-3d.ts";
import { applyHero3DMoveAndPose } from "../lib/hero-3d/moves-3d.ts";
import { createSharedHero3DSkeleton } from "../lib/hero-3d/skeleton.ts";

const FRAME = 1000 / 60;
const ids = Object.keys(WARRIOR_KITS);

/** Every frame of a hero's exchange, as the scene plays it at 60 Hz. */
function play(warriorId, form, n) {
  const skillId = selectHeroSkill(form, n);
  const combo = buildComboScript({ form, skillId, warriorId, seed: n + 1 });
  const ms = heroExchangeDurationMs({ combo, keyboardOpen: false, isUlti: false, warriorId });
  const frames = [];
  for (let t = FRAME; t < ms; t += FRAME) {
    frames.push(computeCombatSnapshot({
      progress: t / ms, attacker: "hero", isStageClear: false, heroMotion: HERO_SKILL_MOTION[skillId], combo, contactGap: 0.1, comboMs: ms,
    }));
  }
  return { combo, ms, frames };
}

test("the hero never crosses the arena in a blink: only blink techniques outrun the rush in", () => {
  const blinks = new Set(["phantomDash", "godspeedBlink"]);
  for (const id of ids) for (const form of [0, 2, 4]) for (let n = 0; n < 4; n++) {
    const { frames, combo } = play(id, form, n);
    for (let i = 1; i < frames.length; i++) {
      const [a, b] = [frames[i - 1], frames[i]];
      if (blinks.has(a.heroMove) || blinks.has(b.heroMove)) continue;
      const step = Math.abs(b.heroX - a.heroX);
      assert.ok(step < 0.12, `${id} ${combo.beats.map((x) => x.move)}: ${step.toFixed(3)} of the arena in one frame at ${b.heroMove ?? b.beat}`);
    }
  }
});

test("a beam: leap back facing the boss, palms out once, no return between two beams, no flip on the spot", () => {
  const combo = { beats: [{ move: "kiBeam", hits: 3, air: false }, { move: "finisher", hits: 3, air: false, beam: true }], totalHits: 6 };
  const tl = buildComboTimeline(combo);
  const at = (p) => computeCombatSnapshot({ progress: p, attacker: "hero", isStageClear: false, combo, contactGap: 0.1 });
  const [ki, fin] = tl.beats;
  assert.equal(at(ki.start + (ki.end - ki.start) * 0.1).heroTravel, "backdash");
  for (let i = 0; i <= 20; i++) {
    const s = at(ki.hitAt[0] + ((fin.end - 1e-6 - ki.hitAt[0]) * i) / 20);
    assert.ok(s.heroX < 0.23, "stays at range from the first beam to the last");
    assert.notEqual(s.heroPose, "dash");
  }
  const mid = at((fin.hitAt[0] + fin.hitAt.at(-1)) / 2);
  assert.equal(mid.heroBodyMove, "kiBeam");
  assert.equal(familyOf(mid.heroBodyMove), "cast");
  assert.ok(mid.heroPoseT >= 0.5 && mid.heroPoseT <= 0.66, "palms held out");
  for (let p = tl.strikeEnd; p < 1; p += 0.01) assert.equal(at(p).heroFlip, 0);
  assert.equal(heldPhase(0.5, [0.5, 0.7]), 0.5);
  assert.equal(heldPhase(1, [0.5]), 1);
});

test("blows too close together share a swing, the first always has one, and readable ones keep theirs", () => {
  assert.deepEqual(swingHits([0.3, 0.4, 0.5, 0.6], 400), [0.3, 0.6]);
  assert.deepEqual(swingHits([0.3, 0.4, 0.5, 0.6], 300), [0.3]);
  assert.deepEqual(swingHits([0.3, 0.5, 0.7], 300), [0.3, 0.7]);
  assert.deepEqual(swingHits([0.3, 0.5, 0.7], 1000), [0.3, 0.5, 0.7]);
  assert.deepEqual(swingHits([0.42], 200), [0.42]);
  assert.deepEqual(swingHits([0.3, 0.7], 0), [0.3, 0.7]);
  assert.equal(MIN_SWING_MS, 110);
});

test("flying home the hero is upright when its feet touch, and off the floor while it turns", () => {
  const { frames } = play("azure_blade", 2, 1);
  const home = frames.filter((s) => s.beat === "retreat");
  for (const s of home) {
    if (s.heroTravel === "flip" && s.heroFlip > 0.2 && s.heroFlip < 0.8) assert.ok(s.heroYOffset < -0.1, `turning at height ${s.heroYOffset}`);
    if (s.heroTravel === "land") assert.ok(s.heroYOffset > -0.02);
  }
  assert.ok(home.some((s) => s.heroTravel === "land"));
});

test("a beat starts where the last one ended", () => {
  for (const id of ids) for (const form of [1, 4]) {
    const skillId = selectHeroSkill(form, 0);
    const combo = buildComboScript({ form, skillId, warriorId: id, seed: 3 });
    const at = (progress) => computeCombatSnapshot({ progress, attacker: "hero", isStageClear: false, heroMotion: HERO_SKILL_MOTION[skillId], combo, contactGap: 0.1 });
    const tl = buildComboTimeline(combo);
    for (const p of [tl.approachEnd, ...tl.beats.map((b) => b.end)]) {
      const [a, b] = [at(p - 1e-7), at(p + 1e-7)];
      assert.ok(Math.hypot(a.heroX - b.heroX, a.heroYOffset - b.heroYOffset) < 0.004, `${id} jumps at ${p.toFixed(2)}: ${combo.beats.map((x) => x.move)}`);
    }
  }
});

const rigOf = () => createSharedHero3DSkeleton({ skin: "#fca", eyeColor: "#000", sleeveColor: "#111", pantsColor: "#222", bootColor: "#333", slashColor: "#fff" });
const points = (rig, ctx) => {
  applyHero3DMoveAndPose(rig, ctx);
  rig.root.updateMatrixWorld(true);
  return [rig.head, rig.elbowL, rig.elbowR, rig.weaponSocketR, rig.kneeL, rig.kneeR].map((o) => o.getWorldPosition(new THREE.Vector3()));
};
const gap = (rig, a, b) => { const p = points(rig, a); return Math.max(...points(rig, b).map((v, i) => v.distanceTo(p[i]))); };

test("the body turns into its stance and out of it: idle, rush and landing join without a jump", () => {
  const rig = rigOf();
  assert.ok(gap(rig, { pose: "idle" }, { pose: "dash", moveT: 0 }) < 0.02);
  assert.ok(gap(rig, { pose: "land", moveT: 1 }, { pose: "idle" }) < 0.02);
  assert.ok(gap(rig, { pose: "flip", moveT: 1 }, { pose: "land", moveT: 0 }) < 0.02);
  assert.ok(gap(rig, { pose: "backdash", moveT: 1 }, { pose: "attack", move: "kiBeam", moveT: 0 }) < 0.02);
});

test("in the air the knees are bent, whatever the swing", () => {
  const rig = rigOf();
  for (const move of ["slashDown", "slashFlat", "thrust", "rushJab", "spinSlash", "chronoSlash"]) for (const moveT of [0, 0.25, 0.5, 0.75, 1]) {
    applyHero3DMoveAndPose(rig, { pose: "attack", move, moveT, air: true });
    assert.ok(rig.kneeL.rotation.x > 1 && rig.kneeR.rotation.x > 0.8, `${move} stands on air at ${moveT}`);
  }
});

test("every frame a fight can ask for was baked beforehand", () => {
  const travel = new Set(["dash", "flip", "backdash", "land"]);
  const key = (pose, move, slot, glow, alt, air) => [pose, travel.has(pose) || pose === "idle" ? "-" : move, slot, glow, !travel.has(pose) && move && familyOf(move) === "flurry" && alt, !travel.has(pose) && Boolean(air)].join(":");
  for (const id of ids) {
    for (const form of [0, 2, 3, 4]) {
      const warm = new Set(ultiWarmJobs([...new Set([...getWarriorKit(id, form).techniques.map((t) => t.move), "finisher"])]).map((j) => key(j.pose, j.move, j.slot, j.glow, j.alt, j.air)));
      for (let n = 0; n < 4; n++) for (const s of play(id, form, n).frames) {
      const pose = s.heroTravel ?? (s.heroPose === "windup" ? "attack" : s.heroPose);
      if (pose === "idle") continue;
      const move = s.heroBodyMove ?? s.heroMove;
      const k = key(pose, move, bakeSlotFor(pose, s.heroPoseT, move, s.heroAir), s.heroMove === "finisher", s.heroAlt, s.heroAir);
      assert.ok(warm.has(k), `${id} ★${form}: ${k} is painted mid-fight`);
      }
    }
  }
});
