import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMeaningChoice, CLEAN_TO_BLIND, DEFAULT_CUE_SETTINGS, normalizeCueSettings, startsBlind,
} from '../components/exercises/vocabulary-blocks/cue-rules.ts';
import { BOSS_SENSES, senseFor, veilNow } from '../components/exercises/vocabulary-blocks/boss-senses.ts';
import { DEFAULT_BOSS_ORDER } from '../components/exercises/vocabulary-blocks/boss-stages.ts';
import { emptyMemory, recordClean, recordMiss } from '../components/exercises/vocabulary-blocks/battle-extras.ts';
import { computeBattleGrade, earnBattleTitles, bonusMultiplier, BONUS_LABEL } from '../components/exercises/vocabulary-blocks/battle-flavor.ts';

const memory = (clean = {}, misses = {}) => ({ ...emptyMemory(), clean, misses });

test('classic never starts blind, blind always does, both need audio', () => {
  assert.equal(startsBlind('classic', memory({ apple: 9 }), 'apple', true), false);
  assert.equal(startsBlind('blind', memory(), 'apple', true), true);
  assert.equal(startsBlind('blind', memory(), 'apple', false), false);
  assert.equal(startsBlind('adaptive', memory({ apple: 9 }), 'apple', false), false);
});

test('adaptive starts blind only after enough clean battles, and a miss takes it back', () => {
  assert.equal(startsBlind('adaptive', memory(), 'apple', true), false);
  let m = memory();
  for (let i = 0; i < CLEAN_TO_BLIND; i++) m = recordClean(m, ' Apple ');
  assert.equal(startsBlind('adaptive', m, 'apple', true), true);
  m = recordMiss(m, 'apple');
  assert.equal(startsBlind('adaptive', m, 'apple', true), false);
  assert.equal(m.misses.apple, 1);
});

test('cue settings: bad input falls back to defaults', () => {
  assert.deepEqual(normalizeCueSettings(null), DEFAULT_CUE_SETTINGS);
  assert.deepEqual(normalizeCueSettings({ mode: 'nope', senseRules: 'x' }), DEFAULT_CUE_SETTINGS);
  assert.deepEqual(normalizeCueSettings({ mode: 'blind', senseRules: false }), { mode: 'blind', senseRules: false });
});

test('meaning choice: three distinct options with the right one at a valid index', () => {
  const pool = [
    { word: 'apple', meaning: 'quả táo' },
    { word: 'car', meaning: 'xe hơi' },
    { word: 'dog', meaning: 'con chó' },
    { word: 'puppy', meaning: 'Con chó ' },
    { word: 'sun', meaning: '' },
  ];
  for (let seed = 0; seed < 50; seed++) {
    let s = seed + 1;
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const choice = buildMeaningChoice(pool[0], pool, rand);
    assert.ok(choice);
    assert.equal(choice.options.length, 3);
    assert.equal(choice.options[choice.correct], 'quả táo');
    assert.equal(new Set(choice.options.map((o) => o.trim().toLowerCase())).size, 3);
  }
});

test('meaning choice: too few distinct meanings gives no choice', () => {
  const pool = [{ word: 'a', meaning: 'x' }, { word: 'b', meaning: 'x' }, { word: 'c', meaning: 'y' }];
  assert.equal(buildMeaningChoice(pool[0], pool), null);
  assert.equal(buildMeaningChoice({ word: 'z', meaning: '' }, pool), null);
});

test('every boss has one sense rule and every rule changes something', () => {
  for (const id of DEFAULT_BOSS_ORDER) {
    const sense = senseFor(id);
    assert.ok(sense, id);
    assert.ok(sense.rate !== 1 || sense.veil !== 'none' || sense.noReplay || sense.noHint, id);
    assert.ok(sense.rate >= 1 && sense.rate <= 1.3, 'speech stays understandable: ' + id);
  }
  assert.equal(new Set(Object.values(BOSS_SENSES).map((s) => s.id)).size, DEFAULT_BOSS_ORDER.length);
  assert.equal(senseFor(undefined), null);
});

test('veil lasts its time, or the length of the audio', () => {
  const shadow = BOSS_SENSES.shadow_monarch;
  assert.equal(veilNow(shadow, 500, false), 'hide');
  assert.equal(veilNow(shadow, 2000, false), 'none');
  assert.equal(veilNow(BOSS_SENSES.magma_demon, 100, false), 'blur');
  assert.equal(veilNow(BOSS_SENSES.ant_emperor, 5000, true), 'hide');
  assert.equal(veilNow(BOSS_SENSES.ant_emperor, 0, false), 'none');
  assert.equal(veilNow(null, 0, true), 'none');
});

test('blind hits add to the grade bonus (shared cap), earn a title and a tag', () => {
  const base = { totalWords: 10, firstCorrect: 9, maxStreak: 5, replays: 0, hintsUsed: 0, knockdowns: 0, totalWrong: 1, parries: 0, weakPointHits: 0, trapBreaks: 0, fastestMs: null };
  const without = computeBattleGrade(base).points;
  const withBlind = computeBattleGrade({ ...base, blindHits: 4 }).points;
  assert.ok(withBlind > without);
  const capped = computeBattleGrade({ ...base, parries: 5, blindHits: 50 }).points;
  assert.equal(capped, computeBattleGrade({ ...base, parries: 5 }).points);
  assert.ok(earnBattleTitles({ ...base, blindHits: 3 }).some((t) => t.id === 'blind-ear'));
  assert.ok(!earnBattleTitles({ ...base, blindHits: 2 }).some((t) => t.id === 'blind-ear'));
  assert.equal(BONUS_LABEL.blind, 'NGHE MÙ');
  assert.equal(bonusMultiplier(['blind']), 1.5);
});
