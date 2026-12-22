import test from 'node:test';
import assert from 'node:assert/strict';
import { heroPlacement } from '../components/gacha/opening/hero-placement.ts';

const WIDE = [[1826, 809], [1920, 1080], [1366, 768], [1280, 720], [1024, 768], [844, 390]];

test('on wide screens with artwork the chibi is large and stays out of the face column', () => {
  for (const [w, h] of WIDE) {
    const p = heroPlacement(w, h, true);
    const height = 48 * p.scale;
    const centre = (w * p.x) / 100;
    assert.ok(height >= h * 0.27, `${w}x${h}: ${height}px is too small`);
    // The sprite frame, weapon included, ends left of the middle third, where every artwork has its face.
    assert.ok(centre + 32 * p.scale <= w * 0.34, `${w}x${h}: reaches the face`);
    // The board of facts ends at 58%; the head may only touch its lower edge.
    assert.ok((h * p.foot) / 100 - height * 0.91 >= h * 0.57, `${w}x${h}: covers the facts`);
    assert.ok(p.foot < 100);
  }
});

test('without artwork, and on phones, the chibi keeps the middle of the stage', () => {
  assert.deepEqual(heroPlacement(1826, 809, false), { side: false, x: 50, foot: 55, scale: 5 });
  assert.deepEqual(heroPlacement(390, 844, true), { side: false, x: 50, foot: 66, scale: 4 });
});
