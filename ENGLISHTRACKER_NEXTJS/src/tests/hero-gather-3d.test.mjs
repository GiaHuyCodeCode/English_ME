import test from "node:test";
import assert from "node:assert/strict";
import { createSharedHero3DSkeleton } from "../lib/hero-3d/skeleton.ts";
import { MAX_BODY_FRAMES } from "../lib/hero-3d/prebake.ts";
import { applyBodyKey, lowestPoint } from "../lib/hero-3d/body-motion-3d.ts";
import { bossWarmFrames } from "../lib/hero-3d/boss-poses-3d.ts";
import { hurtWarmFrames } from "../lib/hero-3d/hero-hurt-3d.ts";
import { GATHER_FRAMES, REST_MS, SPIN_MS, gatherFrameAt, gatherKey, gatherSlotAt, gatherWarmFrames, isGatherStreak, bodyFrameKey } from "../lib/hero-3d/hero-gather-3d.ts";
import { isWarriorMilestone } from "../components/exercises/vocabulary-blocks/combat-engine.ts";

const STYLES = ["blade", "brawler", "mage", "agile", "heavy", "polearm"];
const colors = { skin: "#fca", eyeColor: "#000", sleeveColor: "#111", pantsColor: "#222", bootColor: "#333", slashColor: "#fff" };
const flat = (k) => [...k.spine, ...k.head, ...k.armL, ...k.armR, k.elbowL, k.elbowR, ...k.legL, ...k.legR, k.kneeL, k.kneeR, k.yaw, k.lift];
const gap = (a, b) => Math.max(...flat(a).map((v, i) => Math.abs(v - flat(b)[i])));

test("the hero gathers exactly one answer before each ultimate", () => {
  for (let s = 0; s <= 40; s++) assert.equal(isGatherStreak(s), isWarriorMilestone(s + 1), `streak ${s}`);
});

test("six styles, six gathering stances", () => {
  for (const a of STYLES) for (const b of STYLES) if (a < b) {
    assert.ok(gap(gatherKey(a, "hold", 0).body, gatherKey(b, "hold", 0).body) > 0.3, `${a} looks like ${b}`);
  }
});

test("the weapon turns whole circles and is back in the grip before the hold", () => {
  for (const s of STYLES) {
    let x = 0, y = 0;
    for (let u = 0; u < 0.76; u += 0.001) { const k = gatherKey(s, "spin", u); x = k.right.x; y = k.right.y; }
    const turns = (Math.abs(x) + Math.abs(y)) / (Math.PI * 2);
    if (s !== "brawler") assert.ok(turns > 1.9, `${s} spins ${turns.toFixed(2)}`);
    assert.ok(Math.abs(turns - Math.round(turns)) < 0.03, `${s} stops part-way: ${turns.toFixed(2)}`);
    const end = gatherKey(s, "spin", 1);
    assert.deepEqual([end.right, end.left], [{ x: 0, y: 0, reach: 1 }, { x: 0, y: 0, reach: 1 }]);
    assert.ok(gap(end.body, gatherKey(s, "hold", 0).body) < 1e-6, s);
  }
});

test("no frame jumps, sinks or hovers by accident", () => {
  const rig = createSharedHero3DSkeleton(colors);
  for (const s of STYLES) {
    let last = null;
    for (const f of gatherWarmFrames()) {
      const { body } = gatherKey(s, f.act, gatherSlotAt(f));
      assert.ok(flat(body).every(Number.isFinite));
      applyBodyKey(rig, body);
      assert.ok(Math.abs(lowestPoint(rig) - 0.07 - body.lift) < 1e-6);
      if (last && f.act === "spin") assert.ok(gap(last, body) < 1.5, `${s} ${f.slot}: ${gap(last, body).toFixed(2)}`);
      last = body;
    }
  }
});

test("spin, hold, then spin again for as long as the word takes, without skipping a frame", () => {
  assert.deepEqual(gatherFrameAt(0), { act: "spin", slot: 0 });
  assert.equal(gatherFrameAt(SPIN_MS + 10).act, "hold");
  assert.equal(gatherFrameAt(SPIN_MS + REST_MS + 900).act, "spin");
  let last = gatherFrameAt(0);
  for (let ms = 0; ms < 40000; ms += 10) {
    const f = gatherFrameAt(ms);
    assert.ok(f.slot >= 0 && f.slot < GATHER_FRAMES[f.act]);
    if (f.act === "spin" && last.act === "spin") assert.ok(Math.abs(f.slot - last.slot) <= 1, `${ms}: ${last.slot} to ${f.slot}`);
    if (f.act !== last.act) assert.ok((f.act === "spin" ? f : last).slot >= GATHER_FRAMES.spin - 2, `${ms}`);
    last = f;
  }
  assert.deepEqual(gatherFrameAt(9999, true), { act: "hold", slot: 0 });
});

test("boss, hurt and gathering frames fit in memory together", () => {
  // The boss gathers while it charges a blow, so its own gathering set is in the cache too.
  assert.ok(bossWarmFrames().length + 2 + hurtWarmFrames().length + 2 * gatherWarmFrames().length <= MAX_BODY_FRAMES);
});

test("a charging boss gets gathering frames of its own, never one of its acting frames", () => {
  const boss = new Set(bossWarmFrames().map((bossFrame) => bodyFrameKey("boss", false, { bossFrame })));
  const gather = gatherWarmFrames().map((gatherFrame) => bodyFrameKey("boss", false, { gatherFrame }));
  assert.equal(new Set(gather).size, gather.length);
  assert.ok(gather.every((key) => !boss.has(key)));
});
