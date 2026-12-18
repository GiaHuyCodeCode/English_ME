import test from "node:test";
import assert from "node:assert/strict";
import { TIER_GEAR, resolveTierOverride } from "../lib/hero-3d/tier-gear.ts";
import { ALL_100_LOOKS } from "../lib/hero-3d/base-looks-100.ts";

test("every hero has 4 distinct tier gear sheets", () => {
  const ids = Object.keys(ALL_100_LOOKS);
  assert.equal(ids.length, 100);
  for (const id of ids) {
    assert.ok(TIER_GEAR[id], `missing gear for ${id}`);
    const sigs = new Set();
    for (const t of [1, 2, 3, 4]) {
      const o = resolveTierOverride(id, t);
      assert.ok(o, `${id} tier ${t}`);
      sigs.add(JSON.stringify(o));
    }
    assert.equal(sigs.size, 4, `${id} tiers not distinct`);
  }
});
