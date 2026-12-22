import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_100_LOOKS } from '../lib/hero-3d/base-looks-100.ts';
import { resolveTierOverride } from '../lib/hero-3d/tier-gear.ts';
import { HERO_ARCS } from '../lib/hero-arcs.ts';
import { FORM_LOOKS } from '../lib/form-looks.ts';

/** Human skin sits in a narrow band of warm hues; heroes may be lighter or darker, never green, violet, pink or yellow. */
function isNatural(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const spread = r - b;
  const hue = (60 * (g - b)) / spread;
  return r > g && g > b && hue >= 14 && hue <= 34 && spread / r >= 0.12 && spread / r <= 0.55;
}

test('every hero keeps a natural skin tone in all four forms', () => {
  assert.equal(isNatural('#d8b4fe'), false);
  const bad = [];
  for (const [id, look] of Object.entries(ALL_100_LOOKS)) {
    for (const tier of [1, 2, 3, 4]) {
      const skins = [
        resolveTierOverride(id, tier)?.skin ?? HERO_ARCS[id]?.stars[tier - 2]?.look?.skin ?? look.skin,
        FORM_LOOKS[id]?.[tier]?.skin,
      ].filter(Boolean);
      for (const skin of skins) if (!isNatural(skin)) bad.push(`${id} form ${tier}: ${skin}`);
    }
  }
  assert.deepEqual(bad, []);
});
