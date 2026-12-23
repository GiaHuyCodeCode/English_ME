import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describeStanding, myBestHonor, myHonorTitles, rankedPlayers } from '../lib/class-ranking.ts';

const player = (rank, studentName, weeklyScore, extra = {}) => ({ rank, studentName, weeklyScore, submissionCount: 1, isCurrentPlayer: false, ...extra });
const me = { isCurrentPlayer: true };

test('students without scored work are not ranked', () => {
  const rows = rankedPlayers([player(2, 'B', 50), player(3, 'C', 0, { submissionCount: 0 }), player(1, 'A', 90)]);
  assert.deepEqual(rows.map((p) => p.studentName), ['A', 'B']);
});

test('the standing says exactly how many points pass the next student', () => {
  const s = describeStanding([player(1, 'A', 90), player(2, 'B', 50, me)], 'tuần này');
  assert.equal(s.rank, 2);
  assert.equal(s.message, 'Còn 41 điểm nữa là vượt A.');
  assert.ok(Math.abs(s.progress - 50 / 90) < 1e-9);
});

test('a tie still needs one point, and never divides by zero', () => {
  assert.equal(describeStanding([player(1, 'A', 50), player(2, 'B', 50, me)], 'tuần này').message, 'Còn 1 điểm nữa là vượt A.');
  assert.equal(describeStanding([player(1, 'A', 0), player(2, 'B', 0, me)], 'tuần này').progress, null);
});

test('the leader hears the lead, a tie at the top is not called a lead of 0', () => {
  assert.equal(describeStanding([player(1, 'A', 90, me), player(2, 'B', 50)], 'tuần này').message, 'Bạn dẫn đầu, hơn B 40 điểm.');
  assert.equal(describeStanding([player(1, 'A', 90, me), player(2, 'B', 90)], 'tuần này').message, 'Bạn dẫn đầu, bằng điểm với B.');
  assert.equal(describeStanding([player(1, 'A', 90, me)], 'tuần này').message, 'Bạn là người đầu tiên lên bảng.');
});

test('a student with no work in the period is invited, not ranked last', () => {
  const s = describeStanding([player(1, 'A', 90)], 'tháng này');
  assert.equal(s.rank, null);
  assert.match(s.message, /chưa có bài nào tháng này/);
});

test('best honour is the highest place across boards', () => {
  const honors = [
    { title: 'Điểm số', top: [{ rank: 1, me: false }, { rank: 2, me: true }] },
    { title: 'Tốc độ', top: [{ rank: 1, me: true }] },
    { title: 'Tiến bộ', top: [] },
  ];
  assert.deepEqual(myBestHonor(honors), { rank: 1, boardTitle: 'Tốc độ' });
  assert.deepEqual(myHonorTitles(honors), ['Điểm số', 'Tốc độ']);
  assert.equal(myBestHonor(undefined), null);
});

test('the lobby king comes from submitted work, not from the Race mode that is switched off', () => {
  const lobby = readFileSync(new URL('../components/map/QuestLobby.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(lobby, /getVocabularyLeaderboard/);
  assert.match(lobby, /classBoard\?\.king/);
});
