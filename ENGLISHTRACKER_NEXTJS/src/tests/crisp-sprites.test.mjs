import test from 'node:test';
import assert from 'node:assert/strict';
import { crispSizes } from '../components/exercises/vocabulary-blocks/useCrispSprites.ts';

test('hero sprite is shown at a whole number of device pixels per sprite pixel', () => {
  for (const dpr of [1, 1.25, 1.5, 2, 2.625, 3, 3.5]) {
    const { heroW, heroH, bossW } = crispSizes(dpr);
    const k = (heroW * dpr) / 64;
    assert.ok(Math.abs(k - Math.round(k)) < 1e-9, `dpr ${dpr}: ${k}`);
    assert.ok(Math.abs((heroH * dpr) / 48 - k) < 1e-9);
    const bk = (bossW * dpr) / 96;
    assert.ok(Math.abs(bk - Math.round(bk)) < 1e-9, `boss dpr ${dpr}`);
  }
});
test('common screens keep the old 96x72 hero', () => {
  assert.deepEqual([crispSizes(2).heroW, crispSizes(2).heroH], [96, 72]);
  assert.deepEqual([crispSizes(3).heroW > 80, crispSizes(1).heroW], [true, 128]);
});
