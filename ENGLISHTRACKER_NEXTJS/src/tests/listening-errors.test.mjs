import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyDictationErrors, collectListeningErrors, countByKind, isFixed, pickPracticeSentences, recordPractice, sentenceKey, troubleWords, vnDay } from '../lib/listening-errors.ts';

const kinds = (t, s) => classifyDictationErrors(t, s).map((e) => e.kind);

test('each kind of mistake is recognised', () => {
  assert.deepEqual(kinds('Two tickets please', 'Two ticket please'), ['ending']);
  assert.deepEqual(kinds('They walked home', 'They walk home'), ['ending']);
  assert.deepEqual(kinds('The studies help', 'The study help'), ['ending']);
  assert.deepEqual(kinds('I want the red car', 'I want red car'), ['function_word']);
  assert.deepEqual(kinds('I want a red car', 'I want the red car'), ['function_word']);
  assert.deepEqual(kinds('It is a big hotel', 'It is a hotel'), ['missing']);
  assert.deepEqual(kinds('My name is Whitfield', 'My name is Whitfeld'), ['spelling']);
  assert.deepEqual(kinds('It costs fifteen pounds', 'It costs fifty pounds'), ['confusion']);
  assert.deepEqual(kinds('I like tea', 'I like tea very'), ['extra']);
  assert.deepEqual(kinds('I like tea', 'I like tea'), []);
  assert.deepEqual(kinds('I like tea', ''), ['function_word', 'missing', 'missing']);
});

test('a short word that is only a prefix is not called an ending', () => {
  assert.notEqual(kinds('It is on the table', 'It is one the table')[0], 'ending');
});

const assignment = { id: 'a1', title: 'D1', type: 'dictation', createdAt: '', sentences: [
  { id: 1, text: 'Two tickets please', startTime: 0 }, { id: 2, text: 'I want the red car', startTime: 0 }] };
const sub = (over) => ({ id: 's', assignmentId: 'a1', studentName: 'Nhi', submittedAt: '2026-12-20T05:00:00Z', dictationResults: [
  { sentenceId: 1, studentText: 'Two ticket please', accuracy: 67, errors: [], replayCount: 0 },
  { sentenceId: 2, studentText: 'I want red car', accuracy: 80, errors: [], replayCount: 0 }], ...over });

test('errors are collected from saved results of one student and one period', () => {
  const events = collectListeningErrors([sub(), sub({ studentName: 'Lâm' }), sub({ submittedAt: '2026-10-01T00:00:00Z' })], [assignment], { student: 'Nhi', sinceMs: Date.parse('2026-12-01') });
  assert.deepEqual(events.map((e) => e.kind), ['ending', 'function_word']);
  assert.equal(events[0].assignmentTitle, 'D1');
});

test('old results without typed text and other lesson types are skipped', () => {
  const old = sub({ dictationResults: [{ sentenceId: 1, studentText: '', accuracy: 80, errors: [], replayCount: 0 }] });
  assert.deepEqual(collectListeningErrors([old], [assignment]), []);
  assert.deepEqual(collectListeningErrors([sub()], [{ ...assignment, type: 'shadowing' }]), []);
  assert.deepEqual(collectListeningErrors([sub({ dictationResults: [{ sentenceId: 99, studentText: 'x', accuracy: 0, errors: [], replayCount: 0 }] })], [assignment]), []);
});

test('counts and trouble words', () => {
  const events = collectListeningErrors([sub(), sub({ assignmentId: 'a1', submittedAt: '2026-12-21T05:00:00Z' })], [assignment]);
  assert.equal(countByKind(events)[0].count, 2);
  const words = troubleWords(events);
  assert.deepEqual(words.map((w) => [w.word, w.count]), [['the', 2], ['tickets', 2]]);
  assert.deepEqual(words[1].typed, ['ticket']);
});

test('a sentence is fixed after two different days, not two answers on one day', () => {
  let log = {};
  const key = sentenceKey('a1', 1);
  log = recordPractice(log, key, false, '2026-12-21');
  log = recordPractice(log, key, true, '2026-12-22');
  log = recordPractice(log, key, true, '2026-12-22');
  assert.equal(isFixed(log, key), false);
  log = recordPractice(log, key, true, '2026-12-23');
  assert.equal(isFixed(log, key), true);
});

test('practice picks the worst unfixed sentences, at most the limit', () => {
  const events = collectListeningErrors([sub({ dictationResults: [
    { sentenceId: 1, studentText: 'Too ticket pleas', accuracy: 0, errors: [], replayCount: 0 },
    { sentenceId: 2, studentText: 'I want red car', accuracy: 0, errors: [], replayCount: 0 }] })], [assignment]);
  assert.deepEqual(pickPracticeSentences(events, {}).map((p) => p.sentence.id), [1, 2]);
  assert.deepEqual(pickPracticeSentences(events, { [sentenceKey('a1', 1)]: ['d1', 'd2'] }).map((p) => p.sentence.id), [2]);
  assert.equal(pickPracticeSentences(events, {}, 1).length, 1);
});

test('a wrong first try clears the recorded days', () => {
  const key = sentenceKey('a1', 1);
  let log = recordPractice({}, key, true, '2026-12-21');
  log = recordPractice(log, key, false, '2026-12-22');
  log = recordPractice(log, key, true, '2026-12-23');
  assert.equal(isFixed(log, key), false);
});

test('a practice day is the day in Vietnam', () => {
  assert.equal(vnDay(new Date('2026-12-21T16:59:00Z')), '2026-12-21');
  assert.equal(vnDay(new Date('2026-12-21T17:00:00Z')), '2026-12-22');
});

test('a lesson handed in late counts from the day it was done, not the day it was set', () => {
  const since = { sinceMs: Date.parse('2026-12-01') };
  const old = { submittedAt: '2026-10-01T00:00:00Z' };
  assert.equal(collectListeningErrors([sub(old)], [assignment], since).length, 0);
  assert.equal(collectListeningErrors([sub({ ...old, details: { handedInAt: '2026-12-20T00:00:00Z' } })], [assignment], since).length, 2);
  assert.equal(collectListeningErrors([sub({ ...old, completedAt: '2026-12-20T00:00:00Z' })], [assignment], since).length, 2);
});
