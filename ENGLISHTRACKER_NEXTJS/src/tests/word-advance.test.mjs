import assert from 'node:assert/strict';
import test from 'node:test';
import { buildHeroSkillSpec, heroExchangeDurationMs, heroSequenceDurationMs } from '../components/exercises/vocabulary-blocks/combat-engine.ts';

test('rhythm speed shortens the combo wait but not the stage clear or transform pauses', () => {
  const combo = buildHeroSkillSpec({ form: 0, skillId: 'slash', streak: 1, warriorId: 'megaman', isStageClear: false }).combo;
  const base = { combo, keyboardOpen: true, isUlti: false, isStageClear: true, isPromoting: true };
  const exchange = heroExchangeDurationMs(base);
  assert.equal(heroSequenceDurationMs(base) - heroSequenceDurationMs({ ...base, speed: 0.82 }), exchange - Math.round(exchange * 0.82));
});
