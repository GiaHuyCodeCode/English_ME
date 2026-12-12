import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BATTLE_PROFILES,
  SIMPLE_ADVANCE_MS,
  chooseBattleMode,
  dismissBattleNotice,
  exchangeHoldFor,
  getBattleState,
  reportFrameVerdict,
  parseBattleMode,
  readBattleMode,
  writeBattleMode,
} from '../components/exercises/vocabulary-blocks/battle-mode.ts';
import { buildHeroSkillSpec, heroSequenceDurationMs } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { ULTI_PEAK_BUDGET_MS } from '../components/exercises/vocabulary-blocks/fx-budget.ts';

const store = (initial = {}) => {
  const data = { ...initial };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
};
const throwing = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };

test('the default mode is normal', () => {
  assert.equal(readBattleMode(store()), 'normal');
  assert.equal(readBattleMode(null), 'normal');
});

test('a stored mode is read back, a corrupt one falls back to normal', () => {
  assert.equal(readBattleMode(store({ me_battle_mode: 'cinematic' })), 'cinematic');
  assert.equal(readBattleMode(store({ me_battle_mode: 'simple' })), 'simple');
  assert.equal(readBattleMode(store({ me_battle_mode: 'ultra' })), 'normal');
});

test('blocked storage never throws', () => {
  assert.equal(readBattleMode(throwing), 'normal');
  assert.doesNotThrow(() => writeBattleMode('simple', throwing));
});

test('writeBattleMode persists for the next read', () => {
  const s = store();
  writeBattleMode('cinematic', s);
  assert.equal(readBattleMode(s), 'cinematic');
});

test('?mode= overrides the stored mode for the tab', () => {
  const tab = store();
  assert.equal(readBattleMode(store({ me_battle_mode: 'cinematic' }), '?mode=simple', tab), 'simple');
  // remembered for the tab, so moving between exercises keeps it
  assert.equal(readBattleMode(store({ me_battle_mode: 'cinematic' }), '', tab), 'simple');
  assert.equal(readBattleMode(store(), '?mode=bogus', store()), 'normal');
});

test('parseBattleMode accepts only the three modes', () => {
  assert.equal(parseBattleMode('simple'), 'simple');
  assert.equal(parseBattleMode('Normal'), null);
  assert.equal(parseBattleMode(null), null);
  assert.equal(parseBattleMode(undefined), null);
});

test('simple turns every flag off', () => {
  const { fxBudgetMs, ...flags } = BATTLE_PROFILES.simple;
  for (const [name, on] of Object.entries(flags)) assert.equal(on, false, name);
  assert.equal(fxBudgetMs, 0);
});

test('normal keeps today\'s battle and none of the cinematic extras', () => {
  const p = BATTLE_PROFILES.normal;
  for (const k of ['arena', 'exchangeHold', 'stageClearPause', 'battleMusic']) assert.equal(p[k], true, k);
  for (const k of ['bossIntro', 'ultiCutaway', 'stagingExtras']) assert.equal(p[k], false, k);
  assert.equal(p.fxBudgetMs, ULTI_PEAK_BUDGET_MS);
});

test('cinematic is normal plus the three cinematic flags', () => {
  assert.deepEqual(BATTLE_PROFILES.cinematic, { ...BATTLE_PROFILES.normal, bossIntro: true, ultiCutaway: true, stagingExtras: true });
});

test('simple moves to the next word after 600 ms', () => {
  assert.equal(SIMPLE_ADVANCE_MS, 600);
});

const ultiParams = () => ({
  combo: buildHeroSkillSpec({ form: 3, skillId: 'slash', streak: 6, warriorId: 'thunder_ronin', isStageClear: true, seed: 7 }).combo,
  keyboardOpen: false,
  isUlti: true,
  isStageClear: true,
  isPromoting: false,
  warriorId: 'thunder_ronin',
});

test('exchangeHoldFor: simple keeps the word for 600 ms whatever the exchange would be', () => {
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.simple, ultiParams()), 600);
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.simple, { ...ultiParams(), isUlti: false, isStageClear: false }), 600);
});

test('exchangeHoldFor: normal is the exchange\'s own length', () => {
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.normal, ultiParams()), heroSequenceDurationMs(ultiParams()));
});

test('exchangeHoldFor: cinematic adds the cut-away time on top of normal', () => {
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.cinematic, { ...ultiParams(), cutawayMs: 1650 }), heroSequenceDurationMs(ultiParams()) + 1650);
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.cinematic, ultiParams()), heroSequenceDurationMs(ultiParams()));
  // a profile without cut-aways ignores any that are asked for
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.normal, { ...ultiParams(), cutawayMs: 1650 }), heroSequenceDurationMs(ultiParams()));
});

test('a slow verdict in cinematic drops to normal for the session and says so', () => {
  chooseBattleMode('cinematic');
  assert.equal(getBattleState().demoted, false);
  reportFrameVerdict('ok');
  assert.equal(getBattleState().demoted, false);
  reportFrameVerdict('demote');
  const s = getBattleState();
  assert.equal(s.mode, 'cinematic'); // the student's own pick is not overwritten
  assert.equal(s.demoted, true);
  assert.equal(s.notice, 'demoted');
  dismissBattleNotice();
  assert.equal(getBattleState().notice, null);
});

test('picking cinematic again clears the demotion', () => {
  chooseBattleMode('cinematic');
  reportFrameVerdict('demote');
  chooseBattleMode('cinematic');
  assert.equal(getBattleState().demoted, false);
  assert.equal(getBattleState().notice, null);
});

test('a slow verdict in simple says nothing', () => {
  chooseBattleMode('simple');
  reportFrameVerdict('demote');
  assert.equal(getBattleState().notice, null);
  assert.equal(getBattleState().demoted, false);
});

test('a slow device in normal is offered simple once', () => {
  chooseBattleMode('normal');
  reportFrameVerdict('demote');
  assert.equal(getBattleState().notice, 'suggestSimple');
  dismissBattleNotice();
  reportFrameVerdict('demote');
  assert.equal(getBattleState().notice, null);
});
