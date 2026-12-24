import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { createSharedHero3DSkeleton, bindLimbGear } from "../lib/hero-3d/skeleton.ts";
import { LANDING_MOVES, LAUNCH_MOVES, strikePhase, WARRIOR_KITS } from "../components/exercises/vocabulary-blocks/combat-engine.ts";
import { MAX_BAKED_FRAMES, PREBAKE_SLOTS, bakeSlotFor, ultiWarmJobs } from "../lib/hero-3d/prebake.ts";
import { applyHero3DMoveAndPose } from "../lib/hero-3d/moves-3d.ts";

const colors = { skin: "#fca", eyeColor: "#000", sleeveColor: "#111", pantsColor: "#222", bootColor: "#333", slashColor: "#fff" };
const worldY = (o) => o.getWorldPosition(new THREE.Vector3()).y;

test("gear below a joint follows the joint without moving, gear above stays", () => {
  const rig = createSharedHero3DSkeleton(colors);
  const cuff = new THREE.Group(); cuff.position.set(0, -0.38, 0);
  const pad = new THREE.Group(); pad.position.set(0, 0.06, 0);
  const guard = new THREE.Group(); guard.position.set(0, -0.3, 0);
  rig.armR.add(cuff, pad); rig.legL.add(guard);
  rig.root.updateMatrixWorld(true);
  const before = [worldY(cuff), worldY(pad), worldY(guard)];
  bindLimbGear(rig);
  rig.root.updateMatrixWorld(true);
  assert.equal(cuff.parent, rig.elbowR);
  assert.equal(pad.parent, rig.armR);
  assert.equal(guard.parent, rig.kneeL);
  [cuff, pad, guard].forEach((o, i) => assert.ok(Math.abs(worldY(o) - before[i]) < 1e-9));
  assert.equal(rig.weaponSocketR.parent, rig.elbowR);
});

test("strikePhase: contact is exactly 0.5 on every hit, one swing per hit", () => {
  for (const hits of [[0.42], [0.3, 0.56, 0.82]]) {
    hits.forEach((h, k) => assert.deepEqual(strikePhase(h, hits), { t: 0.5, hit: k }));
    for (let i = 0; i <= 100; i++) {
      const s = strikePhase(i / 100, hits);
      assert.ok(s.t >= 0 && s.t <= 1);
    }
    assert.equal(strikePhase(0, hits).t, 0);
    assert.equal(strikePhase(1, hits).t, 1);
  }
});

const rot = (rig) => [rig.root, rig.hips, rig.spine, rig.armL, rig.armR, rig.elbowL, rig.elbowR, rig.legL, rig.legR, rig.kneeL, rig.kneeR]
  .flatMap((o) => [o.rotation.x, o.rotation.y, o.rotation.z]).concat(rig.hips.position.y);
const posed = (rig, ctx) => { applyHero3DMoveAndPose(rig, ctx); return rot(rig); };
const near = (a, b) => a.every((v, i) => Math.abs(Math.sin((v - b[i]) / 2)) < 1e-6 || Math.abs(v - b[i]) < 1e-6);

test("every move: the swing loops cleanly and the windup differs from the contact", () => {
  const rig = createSharedHero3DSkeleton(colors);
  const src = readFileSync(new URL("../components/exercises/vocabulary-blocks/combat-engine.ts", import.meta.url), "utf8");
  const from = src.indexOf("export type HeroMove");
  const union = src.slice(from, src.indexOf("export ", from + 10)).replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "");
  const moves = [...union.matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.ok(moves.length >= 39);
  for (const move of moves) {
    const at = (moveT) => posed(rig, { pose: "attack", move, moveT });
    // A launch starts on the floor and a landing starts in the air: played once, never looped (see combat-engine).
    if (!LAUNCH_MOVES.has(move) && !LANDING_MOVES.has(move)) assert.ok(near(at(0), at(1)), `${move} pops at the wrap`);
    assert.ok(!near(at(0.28), at(0.5)), `${move} shows no swing`);
  }
});

test("idle after a flip or a strike carries no bend or turn over", () => {
  const rig = createSharedHero3DSkeleton(colors);
  const idle = () => posed(rig, { pose: "idle" });
  const clean = idle();
  posed(rig, { pose: "flip", moveT: 0.5 });
  // The somersault turns in the plane of the picture (about z), so the face stays towards the viewer.
  assert.ok(Math.abs(rig.hips.rotation.z) > 3);
  posed(rig, { pose: "attack", move: "roundKick", moveT: 0.5 });
  assert.deepEqual(idle(), clean);
});

test("a warrior's warm set fits in the baked cache, so it never evicts itself", () => {
  for (const [id, kit] of Object.entries(WARRIOR_KITS)) {
    const moves = [...new Set([...kit.techniques.map((t) => t.move), "finisher"])];
    const jobs = ultiWarmJobs(moves);
    // 24 spare: the hero's own hurt frames. The boss keeps its frames in a cache of its own.
    assert.ok(jobs.length + 24 <= MAX_BAKED_FRAMES, `${id}: ${jobs.length}`);
    for (const j of jobs) assert.equal(bakeSlotFor(j.pose, j.slot / (PREBAKE_SLOTS - 1), j.move, j.air), j.slot);
  }
});
