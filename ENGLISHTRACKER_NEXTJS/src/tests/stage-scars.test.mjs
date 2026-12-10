import assert from 'node:assert/strict';
import test from 'node:test';
import { drawFloorScars } from '../components/exercises/vocabulary-blocks/stage-scars.ts';
import { GROUP_HIT_STOP_MS, SCHOOL_GROUPS } from '../components/exercises/vocabulary-blocks/hero-schools.ts';

const draw = (scars) => {
  const rects = [];
  const ctx = { set fillStyle(c) { this.c = c; }, fillRect(...a) { rects.push([this.c, ...a]); } };
  drawFloorScars(ctx, scars);
  return rects;
};

test('each of the six groups leaves its own whole-pixel mark on the floor, and has its own hit-stop', () => {
  const groups = [...new Set(Object.values(SCHOOL_GROUPS))];
  const marks = groups.map((group) => draw([{ group, seed: 3 }]));
  assert.equal(new Set(marks.map((m) => JSON.stringify(m))).size, 6);
  for (const m of marks) for (const [, x, y, w, h] of m) {
    assert.ok([x, y, w, h].every(Number.isInteger));
    assert.ok(y >= 60 && y + h <= 78 && x >= 0 && x + w <= 480, `on the floor: ${x},${y}`);
  }
  assert.deepEqual(draw([{ group: groups[0], seed: 3 }]), marks[0], 'stamped the same on every repaint');
  for (const g of groups) assert.ok(GROUP_HIT_STOP_MS[g] >= 40 && GROUP_HIT_STOP_MS[g] <= 80, g);
});
