import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AURA_ITEMS,
  bonusMultiplier,
  computeBattleGrade,
  earnBattleTitles,
  heartsAfterHit,
  isParryTurn,
  parryWindowMs,
  pickBossLine,
  BOSS_VOICES,
  echoOf,
  MEMORY_VOICES,
  pickClassTrapWords,
  pickWeakPointWords,
  rageAfterCorrect,
  rageAfterWrong,
  RAGE_MAX,
  rollLoot,
} from '../components/exercises/vocabulary-blocks/battle-flavor.ts';

const baseStats = {
  totalWords: 10,
  firstCorrect: 10,
  maxStreak: 10,
  replays: 0,
  hintsUsed: 0,
  knockdowns: 0,
  totalWrong: 0,
  parries: 0,
  weakPointHits: 0,
  trapBreaks: 0,
  fastestMs: null,
};

test('boss lines are stable per seed, differ per boss and name the repeated word', () => {
  const a = pickBossLine('taunt', 'magma_demon', 'w1');
  assert.deepEqual(a, pickBossLine('taunt', 'magma_demon', 'w1'));
  assert.equal(a.mood, 'taunt');
  assert.match(pickBossLine('repeat', 'spectral_lich', 'x', 'necessary').line, /necessary/);
  assert.equal(pickBossLine('lastWords', 'crimson_juggernaut', 'x').mood, 'dying');
  assert.equal(pickBossLine('frustrated', 'magma_demon', 'x').laugh, undefined);
});

test('boss lines are short and no two bosses share a line', () => {
  const seen = new Map();
  for (const voices of [BOSS_VOICES, MEMORY_VOICES]) {
    for (const [boss, kinds] of Object.entries(voices)) {
      for (const [kind, lines] of Object.entries(kinds)) {
        for (const [, line] of lines) {
          assert.ok(line.replace('{word}', '').length <= 32, `${boss}.${kind} too long: ${line}`);
          assert.ok(!seen.has(line), `${line} used by ${seen.get(line)} and ${boss}`);
          seen.set(line, boss);
        }
      }
    }
  }
  for (const boss of Object.keys(BOSS_VOICES)) assert.ok(BOSS_VOICES[boss].hurt.length >= 2, boss + ' reacts to hits');
});

test('the boss quotes the typo back, trimmed to fit the bubble', () => {
  assert.equal(echoOf(' aple '), 'aple');
  assert.equal(echoOf('abcdefghijklmnop'), 'abcdefghijk…');
  assert.match(pickBossLine('echo', 'magma_demon', 'w', echoOf('aple')).line, /aple/);
  assert.equal(pickBossLine('pressure', 'curse_king', 'w').mood, 'menace');
});

test('hearts never go below zero and the rage ultimate hits twice as hard', () => {
  assert.equal(heartsAfterHit(5, false), 4);
  assert.equal(heartsAfterHit(5, true), 3);
  assert.equal(heartsAfterHit(1, true), 0);
});

test('rage fills on misses, fires the ultimate when full, drains on hits', () => {
  let rage = 0;
  const fired = [];
  for (let i = 0; i < RAGE_MAX * 2; i++) {
    const step = rageAfterWrong(rage);
    rage = step.rage;
    fired.push(step.ultimate);
  }
  assert.deepEqual(fired, [false, false, true, false, false, true]);
  assert.equal(rageAfterCorrect(0), 0);
  assert.equal(rageAfterCorrect(2), 1);
});

test('parry turns come every 4th word and the window scales with the word', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 7, 11].map(isParryTurn), [false, false, false, true, false, true, true]);
  assert.ok(parryWindowMs('extraordinary', false) > parryWindowMs('cat', false));
  assert.equal(parryWindowMs('cat', true) - parryWindowMs('cat', false), 1500);
});

test('weak point is the longest word of each stage, trap words need two class errors', () => {
  const weak = pickWeakPointWords(['apple', 'necessary', 'go', 'banana', 'it', 'restaurant'], [2, 2, 2]);
  assert.deepEqual([...weak].sort(), ['banana', 'necessary', 'restaurant']);
  const traps = pickClassTrapWords({ Receive: 5, cat: 1, Necessary: 2 });
  assert.deepEqual([...traps], ['receive', 'necessary']);
});

test('bonus multiplier picks the strongest bonus', () => {
  assert.equal(bonusMultiplier([]), 1);
  assert.equal(bonusMultiplier(['parry', 'weakPoint']), 3);
  assert.equal(bonusMultiplier(['trapBreak']), 1.5);
});

test('grade rewards accuracy and punishes knock-downs', () => {
  assert.equal(computeBattleGrade(baseStats).grade, 'S');
  assert.equal(computeBattleGrade({ ...baseStats, firstCorrect: 4, maxStreak: 2, knockdowns: 2 }).grade, 'C');
  const { points } = computeBattleGrade({ ...baseStats, totalWords: 0, firstCorrect: 0 });
  assert.ok(points >= 0 && points <= 100);
});

test('hints cost points and one slip keeps a player out of S without bonus moves', () => {
  const clean = computeBattleGrade(baseStats).points;
  assert.ok(computeBattleGrade({ ...baseStats, hintsUsed: 10 }).points < clean);
  const oneSlip = computeBattleGrade({ ...baseStats, firstCorrect: 9, maxStreak: 5 });
  assert.notEqual(oneSlip.grade, 'S');
});

test('titles follow behaviour', () => {
  const ids = earnBattleTitles({ ...baseStats, parries: 2, trapBreaks: 1, fastestMs: 1800 }).map((t) => t.id);
  assert.deepEqual(ids, ['flawless', 'no-hint', 'sharp-ear', 'combo-king', 'parry-master', 'trap-breaker', 'speed']);
  const comeback = earnBattleTitles({ ...baseStats, firstCorrect: 5, knockdowns: 1, replays: 3, hintsUsed: 1, maxStreak: 3 });
  assert.deepEqual(comeback.map((t) => t.id), ['unyielding']);
});

test('loot rolls a real aura and better grades unlock rarer ones', () => {
  for (let i = 0; i < 50; i++) {
    const roll = i / 50;
    for (const grade of ['S', 'A', 'B', 'C']) assert.ok(AURA_ITEMS.includes(rollLoot(grade, roll)));
  }
  assert.equal(rollLoot('S', 0.01).rarity, 'legendary');
  assert.notEqual(rollLoot('C', 0.01).rarity, 'legendary');
});
