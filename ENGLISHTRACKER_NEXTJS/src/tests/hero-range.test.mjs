import test from "node:test";
import assert from "node:assert/strict";
import {
  HERO_SKILL_MOTION, WARRIOR_KITS, buildComboScript, buildComboTimeline, computeCombatSnapshot,
} from "../components/exercises/vocabulary-blocks/combat-engine.ts";
import { LONG_RANGE_FX, firesFromAfar } from "../components/exercises/vocabulary-blocks/hero-identity/long-range.ts";
import { PFX } from "../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts";

const ids = Object.keys(WARRIOR_KITS);
const skills = Object.keys(HERO_SKILL_MOTION);

/** Where the hero stands, and how, on the last blow of its finisher. */
function lastBlow(warriorId, form, skillId, isUlti) {
  const combo = buildComboScript({ form, skillId, warriorId, isStageClear: isUlti, seed: 5 });
  const fin = buildComboTimeline(combo).beats.at(-1);
  return computeCombatSnapshot({
    progress: (fin.hitAt[0] + fin.hitAt.at(-1)) / 2, attacker: "hero", isStageClear: isUlti, isUlti,
    heroMotion: HERO_SKILL_MOTION[skillId], combo, contactGap: 0.1,
  });
}

test("a finisher is struck at the boss unless the technique itself is a long-range one", () => {
  const wrong = [];
  for (const id of ids) for (const form of [0, 1, 2, 3, 4]) for (const skill of skills) for (const ulti of [false, true]) {
    const s = lastBlow(id, form, skill, ulti);
    const far = firesFromAfar(id, form, ulti);
    if (far ? s.heroX > 0.3 || s.heroBodyMove !== "kiBeam" : s.heroX < 0.55 || s.heroBodyMove !== null) {
      wrong.push(`${id} form ${form} ${skill}${ulti ? " ulti" : ""}: x ${s.heroX.toFixed(2)}`);
    }
  }
  assert.deepEqual([...new Set(wrong.map((w) => w.split(" ")[0]))], [], wrong.slice(0, 5).join("; "));
});

test("cuts, punches and lances stay in close; beams, breaths and shots keep their distance", () => {
  for (const [id, form] of [["flame_pillar", 1], ["iron_monk", 1], ["titania_knight", 1], ["thunder_ronin", 4], ["soul_swordsman", 2], ["spiral_ninja", 3], ["mecha_pilot", 1], ["sun_saiyan", 3]]) {
    assert.equal(firesFromAfar(id, form, true), false, `${id} ${form}`);
  }
  for (const [id, form] of [["sun_saiyan", 2], ["ki_master", 1], ["infinity_sorcerer", 3], ["eternal_elf", 1], ["railgun_ace", 1], ["phantom_sniper", 1]]) {
    assert.equal(firesFromAfar(id, form, true), true, `${id} ${form}`);
  }
  for (const id of ["sun_saiyan", "ki_master", "infinity_sorcerer"]) assert.equal(firesFromAfar(id, 0, false), true, id);
  for (const id of ["azure_blade", "caped_puncher", "tower_rak"]) assert.equal(firesFromAfar(id, 0, false), false, id);
});

test("only heroes whose technique is a beam have a beam in their combo", () => {
  const beams = new Set();
  for (const id of ids) for (let seed = 0; seed < 30; seed++) {
    if (buildComboScript({ form: 4, skillId: "slash", warriorId: id, seed }).beats.some((b) => b.move === "kiBeam" || b.move === "hollowOrb")) beams.add(id);
  }
  assert.deepEqual([...beams].sort(), ["infinity_sorcerer", "ki_master", "sun_saiyan"]);
});

test("every long-range effect exists in the catalog", () => {
  for (const fx of LONG_RANGE_FX) assert.ok(PFX[fx], fx);
});
