import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BATTLE_PROFILES,
  CINEMATIC_PACING,
  NORMAL_PACING,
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
import {
  DEFAULT_PACING,
  ULTI_EXCHANGE_MAX_MS,
  buildHeroSkillSpec,
  heroExchangeDurationMs,
  heroExchangeTiming,
  heroSequenceDurationMs,
} from '../components/exercises/vocabulary-blocks/combat-engine.ts';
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
  const { fxBudgetMs, pacing, fx, ...flags } = BATTLE_PROFILES.simple;
  for (const [name, on] of Object.entries(flags)) assert.equal(on, false, name);
  assert.equal(fxBudgetMs, 0);
  assert.deepEqual(pacing, DEFAULT_PACING);
});

test('normal keeps today\'s battle and none of the cinematic extras', () => {
  const p = BATTLE_PROFILES.normal;
  for (const k of ['arena', 'exchangeHold', 'stageClearPause', 'battleMusic']) assert.equal(p[k], true, k);
  for (const k of ['ultiCutaway']) assert.equal(p[k], false, k);
  assert.equal(p.fxBudgetMs, ULTI_PEAK_BUDGET_MS);
});

test('cinematic is normal plus the cinematic flags', () => {
  assert.deepEqual(BATTLE_PROFILES.cinematic, {
    ...BATTLE_PROFILES.normal, ultiCutaway: true, pacing: CINEMATIC_PACING, waitForScene: true,
    fx: { budgetMs: 8, staggerMaxMs: 600 },
  });
  assert.ok(BATTLE_PROFILES.cinematic.fx.budgetMs <= BATTLE_PROFILES.normal.fx.budgetMs, 'cinematic keeps effects at most as heavy as normal');
});

test('simple moves to the next word after 600 ms', () => {
  assert.equal(SIMPLE_ADVANCE_MS, 600);
});

const { ultiEffectSpans, ultiEffectsFloor } = await import('../components/exercises/vocabulary-blocks/ulti-tail.ts');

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

// What the scene itself plays: the exchange stretched until the ultimate's effects are over and the boss is down.
const played = (pacing) => heroSequenceDurationMs({
  ...ultiParams(), pacing, effectsFloor: ultiEffectsFloor('thunder_ronin'), effectSpans: ultiEffectSpans('thunder_ronin'),
});

test('exchangeHoldFor: normal is the exchange\'s own length', () => {
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.normal, ultiParams()), played(NORMAL_PACING));
});

test('exchangeHoldFor: cinematic adds the cut-away time on top of normal', () => {
  const cine = played(CINEMATIC_PACING);
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.cinematic, { ...ultiParams(), cutawayMs: 1650 }), cine + 1650);
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.cinematic, ultiParams()), cine);
  // a profile without cut-aways ignores any that are asked for
  assert.equal(exchangeHoldFor(BATTLE_PROFILES.normal, { ...ultiParams(), cutawayMs: 1650 }), played(NORMAL_PACING));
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

test('pacing: cinematic gives every ultimate the time it needs, normal gives ultimates more than before', () => {
  const p = { ...ultiParams(), isStageClear: false, isPromoting: true };
  const before = heroExchangeDurationMs(p);
  const normal = heroExchangeDurationMs({ ...p, pacing: NORMAL_PACING });
  const cine = heroExchangeDurationMs({ ...p, pacing: CINEMATIC_PACING });
  assert.ok(normal > before, 'normal ultimates are longer than the old timing');
  assert.ok(normal <= NORMAL_PACING.ultiMaxMs);
  assert.ok(cine > normal, 'cinematic ultimates are longer still');
  assert.ok(cine > ULTI_EXCHANGE_MAX_MS, 'cinematic has no cap');
  // ordinary combos: normal unchanged, cinematic slower
  const combo = { ...p, isUlti: false };
  assert.equal(heroExchangeDurationMs({ ...combo, pacing: NORMAL_PACING }), heroExchangeDurationMs(combo));
  assert.ok(heroExchangeDurationMs({ ...combo, pacing: CINEMATIC_PACING }) > heroExchangeDurationMs(combo));
});

test('pacing: a farewell ultimate that floors the boss holds the word until it is back up', () => {
  const p = { ...ultiParams(), isStageClear: false, isPromoting: true, bossGetUpMs: 1540 };
  assert.equal(heroSequenceDurationMs({ ...p, pacing: NORMAL_PACING }) - heroSequenceDurationMs({ ...p, pacing: NORMAL_PACING, bossGetUpMs: 0 }), 1540);
  // a stage clear's boss never gets up, and simple pacing never waits
  assert.equal(heroSequenceDurationMs({ ...p, isStageClear: true, pacing: NORMAL_PACING }), heroSequenceDurationMs({ ...p, isStageClear: true, pacing: NORMAL_PACING, bossGetUpMs: 0 }));
  assert.equal(heroSequenceDurationMs({ ...p, pacing: DEFAULT_PACING }), heroSequenceDurationMs({ ...p, bossGetUpMs: 0 }));
});

test('turning away only on the last word: other ultimates skip the pose and are shorter, the last one is unchanged', async () => {
  const { ULTI_CHARGE, ULTI_POSE, ultiPoseShare } = await import('../components/exercises/vocabulary-blocks/combat-engine.ts');
  const p = { ...ultiParams(), isStageClear: false, isPromoting: true };
  for (const pacing of [NORMAL_PACING, CINEMATIC_PACING]) {
    const turn = heroExchangeDurationMs({ ...p, pacing });
    assert.equal(heroExchangeDurationMs({ ...p, pacing, turnAway: true }), turn, 'turning is the default timing');
    const skip = heroExchangeDurationMs({ ...p, pacing, turnAway: false });
    assert.ok(skip < turn * 0.85, `skipping the pose saves a good share (${skip} vs ${turn})`);
    // the combo itself keeps its length: only the closing share changed
    const mid = (p2) => { const t = heroExchangeTiming({ ...p, pacing, ...p2 }); return t.segmentsMs ? t.segmentsMs[1] + t.segmentsMs[2] + t.segmentsMs[3] : t.totalMs * (1 - ULTI_CHARGE - (p2.turnAway === false ? ultiPoseShare(false, false) : ULTI_POSE)); };
    assert.ok(Math.abs(mid({ turnAway: false }) - mid({ turnAway: true })) < 5, 'the blows keep their length');
  }
  // a falling boss keeps a longer tail than a farewell ultimate
  assert.ok(ultiPoseShare(false, true) > ultiPoseShare(false, false));
  assert.equal(ultiPoseShare(true, true), ULTI_POSE);
  // ordinary combos are unaffected
  const combo = { ...p, isUlti: false };
  assert.equal(heroExchangeDurationMs({ ...combo, turnAway: false }), heroExchangeDurationMs(combo));
  // the hold the word waits for follows suit
  assert.ok(exchangeHoldFor(BATTLE_PROFILES.cinematic, { ...p, turnAway: false }) < exchangeHoldFor(BATTLE_PROFILES.cinematic, p));
  assert.equal(BATTLE_PROFILES.cinematic.pacing.turnAwayOnlyLast, true);
  assert.equal(BATTLE_PROFILES.normal.pacing.turnAwayOnlyLast, false, 'normal keeps turning every time unless the teacher changes it');
});

test('an ultimate\'s stretch slows the blows only: wind-up, run in, run back and closing pose keep their normal-pacing length', async () => {
  const { heroExchangeTiming, ultiProgressAt, buildComboTimeline, ULTI_CHARGE, ultiPoseShare } = await import('../components/exercises/vocabulary-blocks/combat-engine.ts');
  const p = { ...ultiParams(), isStageClear: false, isPromoting: true };
  const tl = buildComboTimeline(p.combo);
  const plain = heroExchangeTiming({ ...p, pacing: { ...DEFAULT_PACING, ultiMaxMs: Infinity } });
  assert.equal(plain.segmentsMs, undefined, 'no stretch: one pace');
  const q = ultiPoseShare(true, false);
  const comboPlain = plain.totalMs * (1 - ULTI_CHARGE - q);
  for (const stretch of [1.6, 2.4]) {
    const slow = heroExchangeTiming({ ...p, pacing: { ...DEFAULT_PACING, ulti: stretch, ultiMaxMs: Infinity } });
    const [charge, approach, strike, back, pose] = slow.segmentsMs;
    assert.ok(Math.abs(charge - plain.totalMs * ULTI_CHARGE) < 3, 'wind-up unchanged');
    assert.ok(Math.abs(approach - tl.approachEnd * comboPlain) < 3, 'the run in keeps its speed');
    assert.ok(Math.abs(back - (1 - tl.strikeEnd) * comboPlain) < 3, 'the run back keeps its speed');
    assert.ok(Math.abs(pose - plain.totalMs * q) < 3, 'closing pose unchanged');
    assert.ok(strike > (tl.strikeEnd - tl.approachEnd) * comboPlain * (stretch - 0.1), 'the blows take the stretch');
    assert.equal(charge + approach + strike + back + pose, slow.totalMs);
    // progress follows the parts: it reaches each knot exactly at the end of its part
    let at = 0;
    slow.segmentsMs.forEach((ms, i) => { at += ms; assert.ok(Math.abs(ultiProgressAt(at, slow) - slow.knots[i + 1]) < 1e-6); });
    assert.equal(ultiProgressAt(0, slow), 0);
    assert.equal(ultiProgressAt(slow.totalMs, slow), 1);
    let last = -1;
    for (let t = 0; t <= slow.totalMs; t += 20) { const v = ultiProgressAt(t, slow); assert.ok(v >= last); last = v; }
  }
});
