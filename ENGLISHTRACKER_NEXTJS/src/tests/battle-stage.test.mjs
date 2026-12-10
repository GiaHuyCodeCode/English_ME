import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pxScaleFor } from '../components/exercises/vocabulary-blocks/battle-presentation.ts';
import { SCHOOLS, SCHOOL_GROUPS } from '../components/exercises/vocabulary-blocks/hero-schools.ts';

const css = readFileSync(new URL('../components/exercises/vocabulary-blocks/VocabularyScene.module.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');

test('one integer pixel scale: 3x desktop, 2x below, 1x only when the arena is squeezed', () => {
  assert.equal(pxScaleFor(1280, 320), 3);
  assert.equal(pxScaleFor(900, 272), 3);
  assert.equal(pxScaleFor(899, 200), 2);
  assert.equal(pxScaleFor(360, 176), 2);
  assert.equal(pxScaleFor(360, 163), 1);
  assert.equal(pxScaleFor(1280, 0), 3, 'an unmeasured arena is not a squeezed one');
});

test('all 16 schools belong to one of 6 groups', () => {
  assert.deepEqual(Object.keys(SCHOOL_GROUPS).sort(), Object.keys(SCHOOLS).sort());
  assert.equal(new Set(Object.values(SCHOOL_GROUPS)).size, 6);
});

test('the battle stylesheet keeps the design contract', () => {
  assert.doesNotMatch(css, /(?<![-\w])filter\s*:/, 'no CSS filters on sprites or backdrops');
  assert.doesNotMatch(css, /(radial|conic|linear)-gradient/);
  assert.doesNotMatch(css, /mix-blend-mode/);
  assert.doesNotMatch(css, /#(576b55|222f27|27362e|0f2028|a78bfa)/i, 'old moss/teal/purple HUD colors');
  for (const [, n] of css.matchAll(/font-size:\s*(?:clamp\()?\s*([\d.]+)rem/g)) assert.ok(Number(n) >= 0.75, `font-size ${n}rem is under 12px`);
  for (const [, name] of css.matchAll(/animation:\s*([A-Za-z]+)[^;]*infinite/g)) {
    assert.ok(['bossBob', 'heroBob', 'bossCharge', 'bossPanic'].includes(name), `${name} loops forever`);
  }
  assert.equal(css.match(/prefers-reduced-motion/g).length, 1, 'one reduced-motion block');
});
