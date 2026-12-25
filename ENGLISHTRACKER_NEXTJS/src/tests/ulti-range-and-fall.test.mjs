import test from "node:test";
import assert from "node:assert/strict";
import {
  WARRIOR_KITS, buildComboScript, buildComboTimeline, computeCombatSnapshot, heroExchangeTiming, ultiElapsedAt, ultiFallMs, ultiProgressAt,
  ultiReleaseMs,
} from "../components/exercises/vocabulary-blocks/combat-engine.ts";
import { BATTLE_PROFILES, exchangeHoldFor } from "../components/exercises/vocabulary-blocks/battle-mode.ts";
import { DEFEAT_FALL_MS, DEFEAT_MS } from "../components/exercises/vocabulary-blocks/boss-defeat.ts";
import { beamFinisherCues, firesFromAfar } from "../components/exercises/vocabulary-blocks/hero-identity/long-range.ts";
import { heroKitAt } from "../components/exercises/vocabulary-blocks/hero-identity/index.ts";
import { heroUltiAt } from "../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts";
import { PFX } from "../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts";
import { aimAt } from "../components/exercises/vocabulary-blocks/pixel-fx-layer.ts";
import { PFX_MUZZLE } from "../components/exercises/vocabulary-blocks/pixel-fx-muzzle.ts";
import { ultiEffectSpans, ultiEffectsFloor } from "../components/exercises/vocabulary-blocks/ulti-tail.ts";
import { clearFrame, createFrame, createFx } from "../lib/pixelfx/core/fx.js";

const ids = Object.keys(WARRIOR_KITS);
const forms = [1, 2, 3, 4];

/** Leftmost and rightmost columns an effect paints over its life, aimed from `hand` at `boss` on an arena `w` art px wide. */
function painted(fx, w, hand, boss) {
  const mod = PFX[fx], h = 200, frame = createFrame(w, h), aim = aimAt(mod, hand, boss, 1);
  const live = createFx(mod, { x: aim.x, y: 120, seed: 5, ...aim.extra });
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < 14; i++) {
    live.update((mod.meta.duration ?? 1) / 15);
    clearFrame(frame);
    live.draw(frame);
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (frame.color[y * w + x] >>> 24) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
  }
  return { lo, hi };
}

test("a fired effect starts at the hero's hand and reaches the boss, however wide the arena", () => {
  const wrong = [];
  for (const fx of Object.keys(PFX_MUZZLE)) for (const w of [320, 440]) {
    const hand = Math.round(w * 0.22 + 13), boss = Math.round(w * 0.78), { lo, hi } = painted(fx, w, hand, boss);
    if (lo > hand + 24 || hi < boss - 12) wrong.push(`${fx} on ${w}: ${lo}..${hi}, hand ${hand}, boss ${boss}`);
  }
  assert.deepEqual(wrong, []);
});

test("up close a fired effect is drawn as it always was", () => {
  for (const fx of ["sunSaiyanStar2", "kiMasterStar3", "abyssKingStar3"]) assert.equal(aimAt(PFX[fx], 100, 148, 1).extra.stretch, undefined, fx);
});

test("Goku's Kamehameha and everything out of Bulma's capsules are fired from the hero's own side", () => {
  for (const [id, form] of [["sun_saiyan", 2], ["sun_saiyan", 4], ["greatest_builder", 1], ["greatest_builder", 2], ["greatest_builder", 3], ["greatest_builder", 4]]) {
    assert.equal(firesFromAfar(id, form, true), true, `${id} ${form}`);
  }
});

test("a finisher named after a beam leaves the hero's hand: its own redrawn picture at the first star, the beam above it", () => {
  for (const [id, fx, own] of [["sun_saiyan", "kamehameha", "sunSaiyanFinish"], ["ki_master", "finalFlash", "kiMasterFinish"], ["infinity_sorcerer", "hollowPurple", "infinitySorcererFinish"]]) {
    for (const form of [0, 1]) {
      const cues = beamFinisherCues(id, heroKitAt(id, form).finisher.cues);
      assert.ok(cues.some((c) => c.fx === own) && !cues.some((c) => c.fx === fx), `${id} ${form}`);
      assert.ok(PFX_MUZZLE[own], own);
    }
    for (const form of [2, 3, 4]) assert.ok(beamFinisherCues(id, heroKitAt(id, form).finisher.cues).some((c) => c.fx === fx && c.at === "hero"), `${id} ${form}`);
  }
});

const exchange = (id, form, isStageClear, pacing, turnAway) => {
  const combo = buildComboScript({ form, skillId: "slash", warriorId: id, isStageClear: true, seed: 5 });
  const params = { combo, keyboardOpen: false, isUlti: true, warriorId: id, isStageClear, pacing, turnAway };
  const timing = heroExchangeTiming({ ...params, effectsFloor: ultiEffectsFloor(id), effectSpans: ultiEffectSpans(id) });
  return { combo, params, timing, releaseMs: ultiReleaseMs(timing, params, ultiEffectSpans(id, 0, form)) };
};

test("the boss falls only after the ultimate's last blow, and has the time to fall before the exchange ends", () => {
  for (const id of ids) for (const form of forms) for (const clear of [true, false]) for (const mode of ["normal", "cinematic"]) {
    const phases = heroUltiAt(id, form)?.phases;
    if (!phases) continue;
    const name = `${id} ${form} ${mode}${clear ? " clear" : ""}`;
    const { combo, timing, releaseMs } = exchange(id, form, clear, BATTLE_PROFILES[mode].pacing, false);
    const tl = buildComboTimeline(combo);
    const share = timing.knots[4] - timing.knots[1];
    const finisher = tl.beats.at(-1).start;
    for (const ph of phases) {
      if (ph.layer === "back" || ph.start < 0.5) continue;
      const combo01 = finisher + ((ph.start - 0.5) / 0.5) * (1 - finisher);
      const meta = PFX[ph.fx].meta, len = Math.min(ph.fit ?? 1.2, meta.loop ? Infinity : meta.duration) * 1000;
      assert.ok(releaseMs >= ultiElapsedAt(timing.knots[1] + combo01 * share, timing) + len * 0.85, `${name}: ${ph.fx} is still landing`);
    }
    assert.ok(timing.totalMs + 2 >= releaseMs + ultiFallMs(clear), `${name}: no time to fall`);
  }
  assert.equal(ultiFallMs(true), DEFEAT_FALL_MS + DEFEAT_MS);
});

test("before that the engine's own snapshot may call the boss beaten: the exchange clock maps both ways", () => {
  const { combo, timing, releaseMs } = exchange("sun_saiyan", 2, true, BATTLE_PROFILES.normal.pacing, true);
  for (const p of [0.05, 0.1, 0.3, 0.6, 0.9, 1]) assert.ok(Math.abs(ultiProgressAt(ultiElapsedAt(p, timing), timing) - p) < 1e-6);
  const lastHit = buildComboTimeline(combo).hitAt.at(-1);
  assert.equal(computeCombatSnapshot({ progress: lastHit + 0.02, attacker: "hero", isStageClear: true, isUlti: true, combo }).bossPose, "defeated");
  assert.ok(releaseMs > ultiElapsedAt(timing.knots[1] + lastHit * (timing.knots[4] - timing.knots[1]), timing) + 500, "the scene holds it up through the beam");
});

test("the word waits at least as long as the scene plays", () => {
  for (const id of ["sun_saiyan", "greatest_builder", "azure_blade"]) for (const clear of [true, false]) {
    const { params, timing } = exchange(id, 2, clear, BATTLE_PROFILES.normal.pacing, false);
    assert.ok(exchangeHoldFor(BATTLE_PROFILES.normal, { ...params, isPromoting: false }) >= timing.totalMs, id);
  }
});
