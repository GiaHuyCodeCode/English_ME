import assert from 'node:assert/strict';
import test from 'node:test';
import { drawBossProps } from '../components/exercises/vocabulary-blocks/boss-props.ts';
import { DEFAULT_BOSS_ORDER } from '../components/exercises/vocabulary-blocks/boss-stages.ts';

const draw = (boss, phaseTwo) => {
  const rects = [];
  const ctx = new Proxy({}, { get: (_, n) => (n === 'fillRect' ? (...a) => rects.push(a) : () => {}), set: () => true });
  drawBossProps(ctx, boss, [14, 3, 48, 38], 16, 24, 0, phaseTwo);
  return rects;
};

test('every boss has a bigger silhouette on whole pixels, and grows in its second phase', () => {
  for (const boss of DEFAULT_BOSS_ORDER) {
    const calm = draw(boss, false);
    const raging = draw(boss, true);
    assert.ok(raging.length > calm.length, boss);
    for (const r of raging) assert.ok(r.every(Number.isInteger), `${boss} ${r}`);
    const xs = calm.flatMap(([x, , w]) => [x, x + w]);
    assert.ok(Math.max(...xs) - Math.min(...xs) > 48, `${boss} is wider than the body`);
  }
});
