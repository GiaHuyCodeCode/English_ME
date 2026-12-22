import test from "node:test";
import assert from "node:assert/strict";
import { createSharedHero3DSkeleton } from "../lib/hero-3d/skeleton.ts";
import { MAX_BODY_FRAMES } from "../lib/hero-3d/prebake.ts";
import { applyBodyKey, lowestPoint } from "../lib/hero-3d/body-motion-3d.ts";
import { bossWarmFrames } from "../lib/hero-3d/boss-poses-3d.ts";
import {
  DOWN_MS, HERO_STANDING, HURT_ACT_FRAMES, LAND_MS, REEL_MS, hurtFrameInAir, hurtFrameOnFloor, hurtHomeward, hurtKey, hurtSlotAt, hurtStill, hurtStyleOf, hurtTouchesDown, hurtWarmFrames,
} from "../lib/hero-3d/hero-hurt-3d.ts";
import { WARRIOR_WEAPON } from "../lib/warrior-weapons.ts";

const STYLES = ["blade", "brawler", "mage", "agile", "heavy", "polearm"];
const colors = { skin: "#fca", eyeColor: "#000", sleeveColor: "#111", pantsColor: "#222", bootColor: "#333", slashColor: "#fff" };
const flat = (k) => [k.y, ...k.spine, ...k.head, ...k.armL, ...k.armR, k.elbowL, k.elbowR, ...k.legL, ...k.legR, k.kneeL, k.kneeR, k.yaw, k.tilt, k.lift];
const gap = (a, b) => Math.max(...flat(a).map((v, i) => Math.abs(v - flat(b)[i])));

test("the roster fights in all six styles, and each lands and kneels its own way", () => {
  assert.deepEqual(new Set(Object.values(WARRIOR_WEAPON).map(hurtStyleOf)), new Set(STYLES));
  for (const a of STYLES) for (const b of STYLES) if (a < b) {
    assert.ok(gap(hurtKey(a, "land", 0.4), hurtKey(b, "land", 0.4)) > 0.3, `land: ${a} looks like ${b}`);
    assert.ok(gap(hurtKey(a, "kneel", 0), hurtKey(b, "kneel", 0)) > 0.2, `kneel: ${a} looks like ${b}`);
  }
});

test("reel, throw, fall and get-up follow on without a jump", () => {
  for (const s of STYLES) {
    const near = (a, b, what) => assert.ok(gap(a, b) < 0.12, `${s} ${what}: ${gap(a, b).toFixed(2)}`);
    for (const kind of [0, 1, 2]) near(hurtKey(s, "reel", 1, kind), hurtKey(s, "air", 0), "reel to throw");
    near(hurtKey(s, "air", 1, 1), hurtKey(s, "down", 0), "throw to floor");
    near(hurtKey(s, "land", 1), hurtKey(s, "down", 1), "both end standing");
    near(hurtKey(s, "kneel", 0), hurtKey(s, "kneel", 1), "breathing loop");
  }
});

test("the lowest point of the body is on the floor in every frame", () => {
  const rig = createSharedHero3DSkeleton(colors);
  for (const s of STYLES) for (const f of hurtWarmFrames()) {
    const k = hurtKey(s, f.act, hurtSlotAt(f), f.kind);
    applyBodyKey(rig, k);
    assert.ok(flat(k).every(Number.isFinite));
    assert.ok(Math.abs(lowestPoint(rig) - 0.07 - k.lift) < 1e-6, `${s} ${f.act} ${f.slot}`);
  }
});

test("each blow restarts the reel; between blows the hero hangs in the air", () => {
  const c = { hitIndex: 1, blowsLeft: 1, flight: 0.3, floored: false };
  assert.deepEqual(hurtFrameInAir({ ...c, sinceHitMs: 0 }), { act: "reel", slot: 0, kind: 1 });
  assert.equal(hurtFrameInAir({ ...c, sinceHitMs: REEL_MS }).act, "air");
});

test("it never comes down while a blow is still to land", () => {
  const c = { sinceHitMs: 900, hitIndex: 2, flight: 0.9, floored: true };
  assert.equal(hurtTouchesDown({ ...c, blowsLeft: 1 }), false);
  assert.equal(hurtFrameInAir({ ...c, blowsLeft: 1 }).slot, 0);
  assert.equal(hurtTouchesDown({ ...c, blowsLeft: 0 }), true);
  assert.equal(hurtTouchesDown({ ...c, blowsLeft: 0, sinceHitMs: REEL_MS }), false);
});

test("the hero gets up by itself, unless it is out of hearts", () => {
  for (const [floored, ms] of [[false, LAND_MS], [true, DOWN_MS]]) {
    assert.equal(hurtFrameOnFloor({ ms, floored, beaten: false }), null);
    assert.equal(hurtFrameOnFloor({ ms: ms * 20, floored, beaten: true }).act, "kneel");
    assert.equal(hurtFrameOnFloor({ ms: 0, floored, beaten: true }).slot, 0);
    const h = { ...HERO_STANDING, downAt: 0, floored, dx: -40 };
    assert.equal(hurtHomeward(h, 0, false), -40);
    assert.ok(Math.abs(hurtHomeward(h, ms, false)) < 1e-9, "home once it stands");
    assert.ok(hurtHomeward(h, ms * 20, true) < -40, "a beaten hero stays where it fell");
  }
  const still = (ms) => hurtFrameOnFloor({ ms, floored: true, beaten: true, still: true }).slot;
  assert.equal(still(5000), still(5900));
});

test("stills and warm frames are real frames, and fit in memory beside the boss's", () => {
  for (const p of ["hit", "stunned", "defeated"]) assert.ok(hurtStill(p).slot < HURT_ACT_FRAMES[hurtStill(p).act]);
  assert.equal(hurtStill("idle"), null);
  assert.ok(hurtWarmFrames().length + bossWarmFrames().length + 2 <= MAX_BODY_FRAMES);
});
