import assert from 'node:assert/strict';
import test from 'node:test';
import { BATTLE_PROFILES } from '../components/exercises/vocabulary-blocks/battle-mode.ts';
import { cinematicFor } from '../components/exercises/vocabulary-blocks/cinematic-scripts.ts';

const ctx = { warriorId: 'thunder_ronin', keyboardOpen: false, reducedMotion: false };

test('simple and normal never get a cinematic, not even for an ultimate', () => {
  for (const mode of ['simple', 'normal']) {
    assert.equal(cinematicFor(BATTLE_PROFILES[mode], 'ulti', ctx), null, mode);
  }
});

test('a profile with a feature off gets nothing for that moment', () => {
  const off = { ...BATTLE_PROFILES.cinematic, ultiCutaway: false };
  assert.equal(cinematicFor(off, 'ulti', ctx), null);
});
