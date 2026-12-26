import assert from 'node:assert/strict';
import test from 'node:test';
import { dueTopics, recordExplanation } from '../lib/explain-schedule.ts';

test('a topic with gaps comes back tomorrow, a clean one climbs the ladder only when due', () => {
  let log = recordExplanation({}, ' Tenses ', false, '2026-12-20');
  assert.deepEqual(log.Tenses, { stage: 0, day: '2026-12-20', due: '2026-12-21' });
  log = recordExplanation(log, 'Tenses', true, '2026-12-21');
  assert.equal(log.Tenses.due, '2026-12-22');
  assert.equal(recordExplanation(log, 'Tenses', true, '2026-12-21'), log);
  log = recordExplanation(log, 'Tenses', true, '2026-12-31');
  assert.deepEqual(log.Tenses, { stage: 2, day: '2026-12-31', due: '2027-01-03' });
  log = recordExplanation(log, 'Tenses', false, '2027-01-03');
  assert.equal(log.Tenses.stage, 0);
});

test('due topics are listed oldest first', () => {
  const log = { b: { stage: 1, day: 'x', due: '2026-12-02' }, a: { stage: 1, day: 'x', due: '2026-12-01' }, c: { stage: 1, day: 'x', due: '2026-12-30' } };
  assert.deepEqual(dueTopics(log, '2026-12-10'), ['a', 'b']);
});
