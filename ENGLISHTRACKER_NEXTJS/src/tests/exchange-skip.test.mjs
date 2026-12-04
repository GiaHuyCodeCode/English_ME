import assert from 'node:assert/strict';
import test from 'node:test';
import { exchangeEnterAction, heroSequenceTailMs } from '../components/exercises/vocabulary-blocks/exchange-skip.ts';
import {
  HERO_TRANSFORM_MS,
  STAGE_CLEAR_PAUSE_MS,
  WARRIOR_ROSTER,
  buildPromotionUltiSpec,
  heroExchangeDurationMs,
  heroSequenceDurationMs,
} from '../components/exercises/vocabulary-blocks/combat-engine.ts';

test('Enter skips a running exchange once, then waits for it to hand over; after it, Enter advances', () => {
  assert.equal(exchangeEnterAction(1000, 2500, false), 'skip');
  assert.equal(exchangeEnterAction(1100, 2500, true), 'wait', 'a second Enter does not advance past the warrior reveal');
  assert.equal(exchangeEnterAction(2500, 2500, false), 'advance');
  assert.equal(exchangeEnterAction(3000, 2500, true), 'advance');
});

test('after a skip only the stage-clear pause and warrior reveal remain', () => {
  assert.equal(heroSequenceTailMs({ isStageClear: false, isPromoting: false }), 200);
  assert.equal(heroSequenceTailMs({ isStageClear: true, isPromoting: true }), STAGE_CLEAR_PAUSE_MS + HERO_TRANSFORM_MS + 200);
  const combo = buildPromotionUltiSpec({ fromForm: 0, fromWarriorId: WARRIOR_ROSTER[0].id, streak: 5, isFinalBoss: false }).combo;
  const p = { combo, keyboardOpen: false, isUlti: true, isStageClear: true, isPromoting: true, warriorId: 'sun_saiyan' };
  assert.equal(heroSequenceDurationMs(p), heroExchangeDurationMs(p) + heroSequenceTailMs(p), 'the whole sequence is the exchange plus its tail');
});
