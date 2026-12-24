import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canHear, START, classifyAnswer, diffSpan, hintSteps, letterCount, openHint, pressAction, requeue, spellingTarget, submitAnswer,
} from '../lib/vocab-typing.ts';

const CARD = {
  word: 'designate', answer: 'designated', phonetic: '/x/', pos: 'v', meaning: 'Chỉ định', sentence: ['The patient ', ' her son.'],
  synonyms: [{ word: 'appoint', note: 'trao chức vụ' }], word_family: [{ word: 'designation', pos: 'n', meaning: 'sự chỉ định' }],
  collocation: [], synonym_contrast: '', trap: '',
};
const DECK = [{ word: 'designate', meaning: 'Chỉ định' }, { word: 'monitor', meaning: 'Theo dõi' }, { word: 'Bring up', meaning: 'Nêu ra' }];
const kind = (typed, card = CARD) => classifyAnswer(typed, card, DECK).kind;

test('the acceptance table of the plan', () => {
  for (const typed of ['designated', 'designate', ' Designate ']) assert.equal(kind(typed), 'correct', typed);
  assert.equal(kind('designation'), 'family');
  assert.equal(kind('appoint'), 'synonym');
  assert.equal(kind('desingate'), 'spelling');
  assert.equal(kind('monitor'), 'other');
  assert.equal(kind('asdfgh'), 'unknown');
});

test('inner spaces are collapsed and another card may be a phrase', () => {
  assert.equal(kind('bring   UP'), 'other');
});

test('a short word forgives one letter only', () => {
  const card = { ...CARD, word: 'item', answer: 'item', synonyms: [], word_family: [] };
  assert.equal(kind('iten', card), 'spelling');
  assert.equal(kind('ixxm', card), 'unknown');
});

test('a spelling mistake is compared with the closer of the word and the answer', () => {
  assert.equal(spellingTarget('desingate', CARD), 'designate');
  assert.equal(spellingTarget('desingated', CARD), 'designated');
});

test('the marked part is what is left after the common start and end', () => {
  assert.deepEqual(diffSpan('designation', 'designate'), { typed: [8, 11], target: [8, 9] });
  assert.deepEqual(diffSpan('desgnate', 'designate'), { typed: [3, 3], target: [3, 4] });
  assert.deepEqual(diffSpan('aa', 'aaa'), { typed: [2, 2], target: [2, 3] });
});

const result = (typed) => classifyAnswer(typed, CARD, DECK);

test('an unknown word hides the answer once and reveals it the second time', () => {
  let s = submitAnswer(START, result('asdfgh'));
  assert.equal(s.step, 'wrong_hidden');
  s = pressAction(s);
  assert.equal(s.step, 'ask');
  s = submitAnswer(s, result('qwerty'));
  assert.equal(s.step, 'revealed');
  s = pressAction(s);
  assert.equal(s.step, 'retry');
  assert.equal(submitAnswer(s, result('designated')).step, 'correct');
});

test('a wrong form, synonym or spelling shows the answer at once, then asks again', () => {
  for (const typed of ['designation', 'appoint', 'desingate']) {
    const s = submitAnswer(START, result(typed));
    assert.equal(s.step, 'wrong_shown', typed);
    assert.equal(pressAction(s).step, 'retry');
  }
});

test('a result on screen takes no second answer, so one mistake is one event', () => {
  const s = submitAnswer(START, result('appoint'));
  assert.equal(submitAnswer(s, result('monitor')), s);
});

test('hints open one step at a time and start over on a retry', () => {
  assert.deepEqual(hintSteps(CARD), ['letters', 'synonym', 'phonetic']);
  let s = START;
  for (const n of [1, 2, 3, 3]) { s = openHint(s, 3); assert.equal(s.hint, n); }
  s = pressAction(submitAnswer(s, result('appoint')));
  assert.equal(s.hint, 0);
  assert.equal(openHint(submitAnswer(START, result('appoint')), 3).hint, 0);
});

test('a card without synonyms has two hints', () => {
  assert.deepEqual(hintSteps({ ...CARD, synonyms: [] }), ['letters', 'phonetic']);
});

test('asking for a hint on a hidden wrong answer goes back to the question with the next hint', () => {
  const s = openHint(submitAnswer({ ...START, hint: 1 }, result('asdfgh')), 3);
  assert.equal(s.step, 'ask');
  assert.equal(s.hint, 2);
  assert.equal(submitAnswer(s, result('zzzzzz')).step, 'revealed');
});

test('spaces of a phrase are not counted as letters', () => assert.equal(letterCount('bring up'), 7));

test('a missed word comes back after three others, or at the end', () => {
  assert.deepEqual(requeue([1, 2, 3, 4, 5], 0), [1, 2, 3, 0, 4, 5]);
  assert.deepEqual(requeue([1, 2], 0), [1, 2, 0]);
  assert.deepEqual(requeue([1, 0, 2, 3], 0), [1, 0, 2, 3]);
});

test('listening after the answer never reads the word while it is still hidden', () => {
  const steps = { ask: START, wrong_hidden: submitAnswer(START, result('asdfgh')), wrong_shown: submitAnswer(START, result('appoint')), correct: submitAnswer(START, result('designated')) };
  steps.retry = pressAction(steps.wrong_shown);
  const heard = (mode) => Object.keys(steps).filter((key) => canHear(steps[key], mode)).sort();
  assert.deepEqual(heard('after'), ['correct', 'wrong_shown']);
  assert.deepEqual(heard('before'), Object.keys(steps).sort());
});
