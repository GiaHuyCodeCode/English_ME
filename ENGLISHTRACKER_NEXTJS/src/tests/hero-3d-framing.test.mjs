import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { createSharedHero3DSkeleton } from "../lib/hero-3d/skeleton.ts";
import { applyHero3DMoveAndPose } from "../lib/hero-3d/moves-3d.ts";
import { chinSink, faceTurn, headOverflow, spriteCamera } from "../lib/hero-3d/framing-3d.ts";
import { HERO_DUEL_ACTS, duelWarmFrames } from "../lib/hero-3d/duel-3d.ts";
import { AIR_MOVES, LANDING_MOVES, LAUNCH_MOVES } from "../components/exercises/vocabulary-blocks/combat-engine.ts";
import { bakeSlotFor, ultiWarmJobs } from "../lib/hero-3d/prebake.ts";

/** A plain body, and one under a hat as wide and as high as the roster's largest. */
const bodies = [0, 0.7].map((brim) => {
  const rig = createSharedHero3DSkeleton({ skin: "#fca", eyeColor: "#000", sleeveColor: "#111", pantsColor: "#222", bootColor: "#333", slashColor: "#fff" });
  if (brim > 0) {
    const hat = new THREE.Mesh(new THREE.ConeGeometry(brim, 0.25, 12), new THREE.MeshBasicMaterial());
    hat.position.y = 0.5;
    rig.headgearSocket.add(hat);
  }
  return rig;
});
/** Both eyes are on the near side of the head below this angle between the face and the viewer. */
const READABLE = 0.9;
const LEVEL = 1e-6;

/** Every painted frame of an act: how many show the face, and what the worst one does. */
function watch(frames, rig) {
  let seen = 0, over = 0, sunk = 0;
  for (const ctx of frames) {
    applyHero3DMoveAndPose(rig, ctx);
    if (faceTurn(rig) < READABLE) seen++;
    over = Math.max(over, Math.abs(headOverflow(rig)));
    sunk = Math.max(sunk, chinSink(rig));
  }
  return { seen: seen / frames.length, over, sunk };
}
const travel = (pose) => [...new Set(Array.from({ length: 41 }, (_, i) => bakeSlotFor(pose, i / 40)))].map((slot) => ({ pose, moveT: slot / 12 }));
const swing = (move, over = {}) => Array.from({ length: 13 }, (_, slot) => ({ pose: "attack", move, moveT: slot / 12, ...over }));

test("every jump shows the face in all of its frames, hat and head on the picture, chin out of the chest", () => {
  for (const [n, rig] of bodies.entries()) for (const pose of ["flip", "land", "backdash", "dash"]) {
    const { seen, over, sunk } = watch(travel(pose), rig);
    assert.equal(seen, 1, `${pose} ${n}: face seen in ${Math.round(seen * 100)}%`);
    assert.ok(over < LEVEL, `${pose} ${n}: head ${over.toFixed(3)} off the picture`);
    assert.ok(sunk < 0.05, `${pose} ${n}: chin ${sunk.toFixed(3)} inside the chest`);
  }
});

test("the somersault goes all the way round without ever turning its back", () => {
  const rig = bodies[0];
  let upside = false;
  for (const ctx of travel("flip")) {
    applyHero3DMoveAndPose(rig, ctx);
    assert.ok(faceTurn(rig) < 0.75, `at ${ctx.moveT}`);
    upside ||= rig.head.matrixWorld.elements[5] < -0.6;
  }
  assert.ok(upside, "it never is head over heels");
});

test("every blow shows the face on its contact and in most of its frames, on the ground, in the air and awakened", () => {
  const moves = new Set([...AIR_MOVES, ...LANDING_MOVES, ...LAUNCH_MOVES, ...ultiWarmJobs(["slashDown", "roundKick", "drillSpin", "kiBeam", "cloneRush", "finisher"]).flatMap((j) => j.move ?? [])]);
  for (const [n, rig] of bodies.entries()) for (const move of moves) for (const over of [{}, { alt: true }, { isUlti: true, tier: 4 }, ...(AIR_MOVES.has(move) ? [{ air: true }] : [])]) {
    const frames = swing(move, over);
    const { seen, over: off, sunk } = watch(frames, rig);
    const label = `${move} ${n} ${JSON.stringify(over)}`;
    // A whirl has its back to the viewer for one or two of its thirteen frames; nothing else ever does.
    assert.ok(seen >= (/Spin|spinSlash|tripleTornado/.test(move) ? 0.84 : 1), `${label}: face seen in ${Math.round(seen * 100)}%`);
    assert.ok(watch([frames[6]], rig).seen === 1, `${label}: no face on the contact`);
    assert.ok(off < LEVEL, `${label}: head ${off.toFixed(3)} off the picture`);
    assert.ok(sunk < 0.06, `${label}: chin ${sunk.toFixed(3)} inside the chest`);
  }
});

test("the duel is fought face to the viewer as well", () => {
  for (const style of ["blade", "brawler", "mage", "agile", "heavy", "polearm"]) for (const frame of duelWarmFrames(HERO_DUEL_ACTS)) {
    const { seen, over, sunk } = watch([{ pose: "idle", duel: { style, frame } }], bodies[1]);
    assert.ok(seen === 1 && over < LEVEL && sunk < 0.06, `${style} ${frame.act}:${frame.slot} seen ${seen} over ${over.toFixed(3)} sunk ${sunk.toFixed(3)}`);
  }
});

test("a standing hero looks exactly where it did: straight ahead, head square on the neck", () => {
  const rig = bodies[0];
  applyHero3DMoveAndPose(rig, { pose: "flip", moveT: 0.4 });
  applyHero3DMoveAndPose(rig, { pose: "idle" });
  assert.deepEqual([rig.head.rotation.x, rig.head.rotation.y, rig.head.rotation.z, rig.head.position.x, rig.head.position.z], [0, 0, 0, 0, 0]);
  assert.ok(Math.abs(rig.head.position.y - 0.72) < 1e-9 && rig.hips.position.y === 0.68);
});

test("what the maths calls the edge of the picture is where the camera has it", () => {
  const rig = bodies[1];
  applyHero3DMoveAndPose(rig, { pose: "attack", move: "aerialRave", moveT: 0.5 });
  rig.root.updateMatrixWorld(true);
  const camera = spriteCamera();
  let top = -Infinity;
  rig.head.traverse((o) => {
    const p = o.isMesh && o.visible ? o.geometry.getAttribute("position") : null;
    for (let i = 0; p && i < p.count; i++) top = Math.max(top, new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(camera).y);
  });
  assert.ok(top < 1, `the hat reaches ${top.toFixed(3)} of the half picture`);
});
