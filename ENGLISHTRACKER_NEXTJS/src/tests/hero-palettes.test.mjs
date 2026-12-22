import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_PALETTE } from '../components/exercises/vocabulary-blocks/hero-palettes.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { WARRIOR_ROSTER, buildHeroSkillSpec, getWarriorDef } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { heroRamp } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';

const ids = WARRIOR_ROSTER.map((w) => w.id);

// OKLab: distances and lightness the way the eye sees them.
const lab = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const dist = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
const mean = (a, b) => (dist(a[0], b[0]) + dist(a[1], b[1]) + dist(a[2], b[2])) / 3;

test('every roster hero has its own palette', () => {
  assert.deepEqual(Object.keys(HERO_PALETTE).sort(), [...ids].sort());
  for (const id of ids) {
    assert.equal(HERO_PALETTE[id].length, 3, id);
    for (const tone of HERO_PALETTE[id]) assert.match(tone, /^#[0-9a-f]{6}$/, id);
  }
});

test('no two palettes look alike, least of all inside a school', () => {
  for (let i = 0; i < ids.length; i++) {
    for (let j = 0; j < i; j++) {
      const a = HERO_PALETTE[ids[i]], b = HERO_PALETTE[ids[j]];
      assert.ok(mean(a, b) >= 0.05, `${ids[j]} ~ ${ids[i]}`);
      if (HERO_IDENTITY[ids[i]].school === HERO_IDENTITY[ids[j]].school) {
        assert.ok(dist(a[1], b[1]) >= 0.09 || mean(a, b) >= 0.11, `same school: ${ids[j]} ~ ${ids[i]}`);
      }
    }
  }
});

test('ramps brighten and stay visible on the night arena', () => {
  for (const id of ids) {
    const [dark, main, hot] = HERO_PALETTE[id].map((c) => lab(c)[0]);
    assert.ok(dark < main, `${id}: dark ${dark.toFixed(2)} < main ${main.toFixed(2)}`);
    assert.ok(main <= hot, `${id}: main ${main.toFixed(2)} <= hot ${hot.toFixed(2)}`);
    assert.ok(main >= 0.38, `${id}: main too dim`);
    assert.ok(hot >= 0.6, `${id}: hot too dim`);
  }
});

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const luminance = (hex) => channels(hex).reduce((sum, v, i) => sum + v ** 2.2 * [0.2126, 0.7152, 0.0722][i], 0);
const hue = (hex) => {
  const [r, g, b] = channels(hex);
  const max = Math.max(r, g, b);
  const span = max - Math.min(r, g, b) || 1;
  const h = max === r ? (g - b) / span : max === g ? 2 + (b - r) / span : 4 + (r - g) / span;
  return (h * 60 + 360) % 360;
};

test('battle colours come from the palette; sparks keep the secondary colour', () => {
  for (const id of ids) {
    const [dark, main, hot] = HERO_PALETTE[id];
    const spec = buildHeroSkillSpec({ form: 0, skillId: 'slash', streak: 1, warriorId: id });
    assert.deepEqual(spec.colors, [main, getWarriorDef(id).secondaryColor, hot], id);
    const ramp = heroRamp(spec.colors, id);
    assert.equal(ramp.length, 5, id);
    assert.deepEqual([ramp[0], ramp[3], ramp[4]], [dark, hot, '#ffffff'], id);
    // The main colour is worn as it is, unless it is too dark to be seen in the arena: then it is the same hue, lit up.
    if (ramp[2] !== main) {
      assert.ok(luminance(main) < 0.12, `${id}: ${main} was bright enough`);
      assert.ok(luminance(ramp[2]) >= 0.1, `${id}: ${ramp[2]} still sinks into the night`);
      const turn = Math.abs(hue(main) - hue(ramp[2]));
      assert.ok(Math.min(turn, 360 - turn) < 12, `${id}: ${ramp[2]} is another colour`);
    }
  }
});

test('a ramp without a known hero uses hue-shifted shadows (boss attacks, unknown warriors)', () => {
  const colors = ['#7f1d1d', '#f87171', '#fecaca'];
  const plain = heroRamp(colors);
  assert.equal(plain.length, 5);
  assert.notEqual(plain[0], '#260909');
  assert.notEqual(plain[1], '#4c1111');
  assert.equal(plain[2], '#7f1d1d');
  assert.equal(plain[3], '#fecaca');
  assert.equal(plain[4], '#ffffff');
  assert.deepEqual(heroRamp(colors, 'no_such_hero'), plain);
});
