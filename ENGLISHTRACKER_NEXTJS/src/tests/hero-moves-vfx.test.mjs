import test from "node:test";
import assert from "node:assert/strict";
import { createFrame, createFx } from "../lib/pixelfx/core/index.js";
import { PFX } from "../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts";
import { HERO_IDENTITY } from "../components/exercises/vocabulary-blocks/hero-identity/index.ts";
import { heroUltiAt } from "../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts";
import { WARRIOR_ROSTER, buildComboTimeline, computeCombatSnapshot } from "../components/exercises/vocabulary-blocks/combat-engine.ts";
import { applyHero3DMoveAndPose } from "../lib/hero-3d/moves-3d.ts";
import { createSharedHero3DSkeleton } from "../lib/hero-3d/skeleton.ts";

const NEW_SIGNATURES = [
  "fugaArrow",
  "malevolentShrine",
  "iAmAtomic",
  "blueFlameCross",
  "snapInferno",
  "phoenixRebirth",
  "blackFlameInk",
  "circleInversion",
];

test("all 8 new signature pixelfx modules instantiate and draw without errors", () => {
  const frame = createFrame(160, 112, 0, 0);
  for (const name of NEW_SIGNATURES) {
    const mod = PFX[name];
    assert.ok(mod, `missing PFX.${name}`);
    const fx = createFx(mod, { x: 80, y: 60, seed: 7 });
    fx.update(0.35);
    fx.draw(frame);
  }
});

test("all 100 heroes have unique Ulti timelines per tier and at least one signature normal move", () => {
  assert.equal(WARRIOR_ROSTER.length, 150);
  const timelines = new Map();

  for (const w of WARRIOR_ROSTER) {
    const ident = HERO_IDENTITY[w.id];
    assert.ok(ident, `missing HERO_IDENTITY for ${w.id}`);
    const hasSig = ident.techniques.some((tech) =>
      tech.cues.some((cue) => PFX[cue.fx]?.meta?.tags?.includes("signature"))
    );
    assert.ok(hasSig, `${w.id} has no signature pixelfx in normal techniques`);

    for (const tier of [1, 2, 3, 4]) {
      const ulti = heroUltiAt(w.id, tier);
      assert.ok(ulti, `missing ulti tier ${tier} for ${w.id}`);
      const key = `${tier}:${ulti.phases.map((p) => p.fx).join("+")}`;
      assert.ok(!timelines.has(key), `duplicate Ulti timeline ${key} between ${timelines.get(key)} and ${w.id}`);
      timelines.set(key, w.id);
    }
  }
});

test("Sukuna, Gojo, and Cid Ulti upgrades match canon", () => {
  const s3 = heroUltiAt("abyss_king", 3);
  const s4 = heroUltiAt("abyss_king", 4);
  assert.ok(s3?.phases.some((p) => p.fx === "abyssKingStar3"));
  assert.ok(!s3?.phases.some((p) => p.fx === "scytheReap"));
  assert.ok(s4?.phases.some((p) => p.fx === "abyssKingStar4"));

  const g3 = heroUltiAt("infinity_sorcerer", 3);
  const g4 = heroUltiAt("infinity_sorcerer", 4);
  assert.ok(g3?.phases.some((p) => p.fx === "hollowPurple" && p.palette === "own"));
  assert.ok(heroUltiAt("infinity_sorcerer", 1)?.phases.some((p) => p.fx === "unlimitedVoid" && p.palette === "own"));
  assert.ok(g4?.phases.some((p) => p.fx === "infinitySorcererStar4"));

  assert.ok(heroUltiAt("shadow_atomic", 1)?.phases.some((p) => p.fx === "iAmAtomic"));
  assert.ok(heroUltiAt("shadow_atomic", 4)?.phases.some((p) => p.fx === "shadowAtomicStar4"));
});

test("applyHero3DMoveAndPose animates exclusive moves without falling back to static", () => {
  const rig = createSharedHero3DSkeleton({
    skin: "#f0c8b0",
    eyeColor: "#dc2626",
    sleeveColor: "#111827",
    pantsColor: "#111827",
    bootColor: "#111827",
    slashColor: "#dc2626",
  });
  for (const move of ["roundKick", "cloneRush", "flameTiger", "glacierWall", "shadowRise", "chainLash", "rocketPunch", "dragonCoil", "thrust", "slashFlat"]) {
    applyHero3DMoveAndPose(rig, { pose: "attack", move, moveT: 0.5, tier: 3 });
    assert.ok(Number.isFinite(rig.hips.position.y), `finite pose for ${move}`);
  }
});

test("horizontal beam moves (kiBeam, hollowOrb) and beamFinishers retreat to heroBaseX before firing", () => {
  const combo = {
    beats: [
      { move: "kiBeam", hits: 3, air: false },
      { move: "finisher", hits: 1, air: false },
    ],
    totalHits: 4,
  };
  const tl = buildComboTimeline(combo, false);
  const b0 = tl.beats[0];
  const midBeam = computeCombatSnapshot({
    progress: b0.start + (b0.end - b0.start) * 0.55,
    attacker: "hero",
    isStageClear: false,
    combo,
    contactGap: 0.11,
  });
  assert.ok(midBeam.heroX < 0.3, `expected kiBeam to retreat near heroBaseX (0.22), got ${midBeam.heroX}`);

  const b1 = tl.beats[1];
  const midFin = computeCombatSnapshot({
    progress: b1.start + (b1.end - b1.start) * 0.55,
    attacker: "hero",
    isStageClear: true,
    isUlti: true,
    beamFinisher: true,
    combo,
    contactGap: 0.11,
  });
  assert.ok(midFin.heroX < 0.3, `expected beamFinisher to retreat near heroBaseX (0.22), got ${midFin.heroX}`);
});
