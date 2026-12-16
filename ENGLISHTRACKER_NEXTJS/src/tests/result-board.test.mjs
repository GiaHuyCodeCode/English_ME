import assert from 'node:assert/strict';
import test from 'node:test';
import { rankGapMessage } from '../lib/result-board.ts';

const e = (rank, name, score, durationMs, isSelf = false) => ({ rank, studentId: name, studentName: name, score, durationMs, isSelf });

test('rank gap: points to the next place', () => {
  const list = [e(1, 'An', 95, 60000), e(2, 'Binh', 80, 70000, true)];
  assert.equal(rankGapMessage(list, list[1]), 'Còn 15 điểm nữa là vượt An.');
});
test('rank gap: same score is decided by time', () => {
  const list = [e(1, 'An', 90, 60000), e(2, 'Binh', 90, 75500, true)];
  assert.match(rankGapMessage(list, list[1]), /nhanh hơn 16 giây/);
});
test('rank gap: leader and lone student', () => {
  const list = [e(1, 'An', 95, 60000, true), e(2, 'Binh', 80, 70000)];
  assert.equal(rankGapMessage(list, list[0]), 'Bạn dẫn đầu, hơn Binh 15 điểm.');
  assert.equal(rankGapMessage([list[0]], list[0]), null);
});
