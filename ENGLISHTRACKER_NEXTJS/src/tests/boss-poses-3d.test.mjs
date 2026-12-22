import test from "node:test";
import assert from "node:assert/strict";
import { createSharedHero3DSkeleton } from "../lib/hero-3d/skeleton.ts";
import { MAX_BODY_FRAMES } from "../lib/hero-3d/prebake.ts";
import { BOSS_ACT_FRAMES, bossFrameAt, bossKey, bossSlotAt, bossSpans, bossWarmFrames } from "../lib/hero-3d/boss-poses-3d.ts";
import { applyBodyKey, lowestPoint } from "../lib/hero-3d/body-motion-3d.ts";
import { BOSS_ARCHETYPES } from "../components/exercises/vocabulary-blocks/boss-stages.ts";

const IDS = Object.keys(BOSS_ARCHETYPES);
const colors = { skin: "#fca", eyeColor: "#000", sleeveColor: "#111", pantsColor: "#222", bootColor: "#333", slashColor: "#fff" };
const flat = (k) => [k.y, ...k.spine, ...k.head, ...k.armL, ...k.armR, k.elbowL, k.elbowR, ...k.legL, ...k.legR, k.kneeL, k.kneeR, k.yaw, k.tilt, k.lift];
const gap = (a, b) => Math.max(...flat(a).map((v, i) => Math.abs(v - flat(b)[i])));
const clock = (over) => ({ pose: "idle", poseMs: 0, sinceHitMs: Infinity, hitIndex: 0, fallMs: 1540, ...over });

test("eight bosses gather power, reel and stagger in eight different bodies", () => {
  for (const act of ["hold", "stagger"]) {
    for (const a of IDS) for (const b of IDS) if (a < b) assert.ok(gap(bossKey(a, act, 0), bossKey(b, act, 0)) > 0.3, `${act}: ${a} looks like ${b}`);
  }
  for (const id of IDS) for (const [x, y] of [[0, 1], [1, 2], [0, 2]]) {
    assert.ok(gap(bossKey(id, "hit", 0.3, x), bossKey(id, "hit", 0.3, y)) > 0.3, `${id} takes blow ${x} and ${y} alike`);
  }
});

test("each act flows into the next without a jump", () => {
  for (const id of IDS) {
    const near = (a, b, what) => assert.ok(gap(a, b) < 0.12, `${id} ${what}: ${gap(a, b).toFixed(2)}`);
    near(bossKey(id, "charge", 1), bossKey(id, "hold", 0), "charge to hold");
    near(bossKey(id, "hold", 0), bossKey(id, "hold", 1), "hold loop");
    near(bossKey(id, "hold", 0), bossKey(id, "windup", 0), "hold to windup");
    near(bossKey(id, "windup", 1), bossKey(id, "attack", 0), "windup to attack");
    near(bossKey(id, "attack", 1), bossKey(id, "windup", 0, 1), "blow to next windup");
    near(bossKey(id, "hit", 1), bossKey(id, "stagger", 0), "reel to stagger");
    near(bossKey(id, "stagger", 0), bossKey(id, "stagger", 1), "stagger loop");
    near(bossKey(id, "stagger", 0), bossKey(id, "recover", 0), "stagger to recover");
    near(bossKey(id, "recover", 1), bossKey(id, "charge", 0), "recover to rest");
    near(bossKey(id, "fall", 1), bossKey(id, "charge", 0), "up again to rest");
  }
});

test("the body always touches the floor unless it is lifted off it", () => {
  const rig = createSharedHero3DSkeleton(colors);
  for (const id of IDS) for (const { act, slot, kind } of bossWarmFrames()) {
    const k = bossKey(id, act, bossSlotAt(act, slot), kind);
    applyBodyKey(rig, k);
    assert.ok(flat(k).every(Number.isFinite));
    assert.ok(Math.abs(lowestPoint(rig) - 0.07 - k.lift) < 1e-6, `${id} ${act} ${slot}`);
  }
});

test("a beaten boss stays on its back, a knocked-down one gets up", () => {
  const down = bossFrameAt(clock({ pose: "defeated", poseMs: 9e3 }));
  assert.ok(bossKey("magma_demon", down.act, bossSlotAt(down.act, down.slot)).tilt < -1.4);
  const up = bossFrameAt(clock({ pose: "fall", poseMs: 1540 }));
  assert.equal(up.slot, BOSS_ACT_FRAMES.fall - 1);
});

test("the frame follows the clock: blows restart the reel, then it staggers, recovers and stands", () => {
  assert.equal(bossFrameAt(clock({ poseMs: 5e3 })), null);
  assert.deepEqual(bossFrameAt(clock({ pose: "stunned", poseMs: 200, sinceHitMs: 0, hitIndex: 2 })), { act: "hit", slot: 0, kind: 2 });
  assert.equal(bossFrameAt(clock({ pose: "hit", poseMs: 900, sinceHitMs: 600 })).act, "stagger");
  assert.equal(bossFrameAt(clock({ poseMs: 100, sinceHitMs: 500 })).act, "recover");
  assert.equal(bossFrameAt(clock({ poseMs: 100, sinceHitMs: 9e3 })), null, "an old fight's blow is forgotten");
  assert.equal(bossFrameAt(clock({ pose: "flex", poseMs: 300 })).act, "charge");
  assert.equal(bossFrameAt(clock({ pose: "flex", poseMs: 3e3 })).act, "hold");
  const spans = bossSpans(2100, true, true);
  assert.equal(bossFrameAt(clock({ pose: "flex", poseMs: spans.flex + 1, spans })).act, "hold", "an ultimate finishes its charge in time");
});

test("a boss's acts fit its own frame cache with the idle frames", () => {
  assert.ok(bossWarmFrames().length + 2 <= MAX_BODY_FRAMES, String(bossWarmFrames().length));
});
