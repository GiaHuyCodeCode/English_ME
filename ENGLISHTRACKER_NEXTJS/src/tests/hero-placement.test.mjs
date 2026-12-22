import test from 'node:test';
import assert from 'node:assert/strict';
import { FEET, heroPlacement } from '../components/gacha/opening/hero-placement.ts';

const top = (h, p) => (h * p.foot) / 100 - 48 * FEET * p.scale;

test('on wide screens the chibi is large and stays below the artwork face and the facts', () => {
  for (const [w, h] of [[1826, 809], [1920, 1080], [1366, 768], [1280, 720], [1024, 768], [844, 390]]) {
    const p = heroPlacement(w, h);
    assert.equal(p.split, true);
    assert.ok(48 * p.scale >= h * 0.27, `${w}x${h}: too small`);
    assert.ok(top(h, p) >= h * 0.6, `${w}x${h}: covers the face`);
    // The columns beside it hold the name and the button.
    assert.ok(64 * p.scale <= w * 0.34, `${w}x${h}: too wide`);
  }
});

test('on phones the chibi stands between the facts and the name', () => {
  for (const [w, h] of [[390, 844], [360, 740], [414, 896], [768, 1024]]) {
    const p = heroPlacement(w, h);
    assert.equal(p.split, false);
    assert.ok(top(h, p) >= h * 0.419, `${w}x${h}: covers the facts`);
    assert.ok((h * p.foot) / 100 <= h - 245, `${w}x${h}: covers the name`);
  }
});
