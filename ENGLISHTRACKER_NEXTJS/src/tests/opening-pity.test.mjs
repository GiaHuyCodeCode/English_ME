import assert from 'node:assert/strict';
import test from 'node:test';
import { pityCue, companionFx } from '../components/gacha/opening/cues.ts';

test('bag glows gold from the fourth bag and the pity scene plays on the fifth', () => {
  assert.equal(pityCue(0, false), 'none');
  assert.equal(pityCue(2, false), 'none');
  assert.equal(pityCue(3, false), 'glow');
  assert.equal(pityCue(4, false), 'glow');
  assert.equal(pityCue(4, true), 'scene');
});

test('a companion name maps to a known effect key or falls back to a spark', () => {
  assert.equal(companionFx('bat', new Set(['bat'])), 'bat');
  assert.equal(companionFx('nope', new Set(['bat'])), 'hitSpark');
});
