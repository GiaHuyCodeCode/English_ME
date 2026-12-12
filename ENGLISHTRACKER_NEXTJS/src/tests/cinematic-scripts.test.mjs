import assert from 'node:assert/strict';
import test from 'node:test';
import { BATTLE_PROFILES } from '../components/exercises/vocabulary-blocks/battle-mode.ts';
import { cinematicFor } from '../components/exercises/vocabulary-blocks/cinematic-scripts.ts';

const ctx = { warriorId: 'thunder_ronin', bossId: 'magma_demon', keyboardOpen: false, reducedMotion: false };

test('simple and normal never get a cinematic, whatever the moment', () => {
  for (const mode of ['simple', 'normal']) {
    for (const moment of ['bossIntro', 'ulti', 'phaseTwo']) assert.equal(cinematicFor(BATTLE_PROFILES[mode], moment, ctx), null, `${mode} ${moment}`);
  }
});

test('a profile with a feature off gets nothing for that moment', () => {
  const off = { ...BATTLE_PROFILES.cinematic, bossIntro: false, ultiCutaway: false, stagingExtras: false };
  for (const moment of ['bossIntro', 'ulti', 'phaseTwo']) assert.equal(cinematicFor(off, moment, ctx), null, moment);
});
