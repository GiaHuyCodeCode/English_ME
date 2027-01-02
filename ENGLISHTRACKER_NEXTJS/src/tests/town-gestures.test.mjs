import test from 'node:test';
import assert from 'node:assert/strict';
import { gesture, MOODS } from '../lib/town/gestures.ts';

test('every mood gives real joint angles and only talking moves the mouth', () => {
  for (const mood of MOODS) for (const side of ['npc', 'you']) for (const t of [0, 0.13, 2.5, 60]) {
    const g = gesture(mood, t, side);
    assert.ok(Object.values(g.joints).flat().every(Number.isFinite), `${mood} ${side} ${t}`);
    assert.equal(g.mouthOpen !== undefined, mood === 'talk', mood);
    if (g.mouthOpen !== undefined) assert.ok(g.mouthOpen >= 0 && g.mouthOpen <= 1);
  }
});

test('the two heroes turn towards each other', () => {
  assert.ok(gesture('idle', 0, 'npc').joints.rootYaw < 0);
  assert.ok(gesture('idle', 0, 'you').joints.rootYaw > 0);
});
