import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDailyScores, hasDailyScores } from '../lib/daily-scores.ts';

const day = (d) => new Date(2026, 11, d, 12);
const at = (d) => day(d).toISOString();

test('a day without work is null, not 0', () => {
  const rows = buildDailyScores([day(21), day(22), day(23)], ['An'], [{ studentName: 'An', score: 80, submittedAt: at(22) }]);
  assert.deepEqual(rows.map((r) => r.An), [null, 80, null]);
});

test('several lessons in one day are averaged, not added up', () => {
  const rows = buildDailyScores([day(21)], ['An'], [
    { studentName: 'An', score: 80, submittedAt: at(21) },
    { studentName: ' an ', score: 95, submittedAt: at(21) },
  ]);
  assert.equal(rows[0].An, 88);
});

test('a real score of 0 stays 0, a missing score is ignored', () => {
  const rows = buildDailyScores([day(21), day(22)], ['An'], [
    { studentName: 'An', score: 0, submittedAt: at(21) },
    { studentName: 'An', score: null, submittedAt: at(22) },
  ]);
  assert.deepEqual(rows.map((r) => r.An), [0, null]);
});

test('hasDailyScores tells an empty period from one with work', () => {
  assert.equal(hasDailyScores(buildDailyScores([day(21)], ['An'], []), ['An']), false);
  assert.equal(hasDailyScores(buildDailyScores([day(21)], ['An'], [{ studentName: 'An', score: 0, submittedAt: at(21) }]), ['An']), true);
});
