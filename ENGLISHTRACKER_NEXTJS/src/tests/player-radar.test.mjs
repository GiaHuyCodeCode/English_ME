import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCompetitiveRadarSummary } from '../lib/player-radar.ts';

test('buildCompetitiveRadarSummary identifies King, normalizes 5 axes to 0..100, and handles empty data', () => {
  const empty = buildCompetitiveRadarSummary({
    leaderboard: null,
    submissions: [],
    assignments: [],
    studentNames: [],
  });
  assert.equal(empty.players.length, 0);
  assert.equal(empty.king, null);
  assert.equal(empty.currentPlayer, null);

  const summary = buildCompetitiveRadarSummary({
    leaderboard: {
      weekStart: '2026-11-30',
      entries: [
        { studentId: 's1', name: 'Minh Uyên', avatar: 'MU', score: 200, rank: 1 },
        { studentId: 's2', name: 'Khả Nhi', avatar: 'KN', score: 120, rank: 2 },
      ],
      challenge: null,
    },
    assignments: [
      { id: 'a1', title: 'Vocab 1', type: 'vocabulary', createdAt: '01/12/2026' },
      { id: 'a2', title: 'Dict 1', type: 'dictation', createdAt: '01/12/2026' },
      { id: 'a3', title: 'Hidden', type: 'vocabulary', createdAt: '01/12/2026', isHidden: true },
      { id: 'a4', title: 'SR', type: 'repetition', createdAt: '01/12/2026' },
    ],
    submissions: [
      {
        id: 'sub1',
        assignmentId: 'a1',
        assignmentTitle: 'Vocab 1',
        assignmentType: 'vocabulary',
        studentId: 's1',
        studentName: 'Minh Uyên',
        score: 95,
        durationMs: 25000,
        submittedAt: '2026-12-01T10:00:00Z',
      },
      {
        id: 'sub2',
        assignmentId: 'a2',
        assignmentTitle: 'Dict 1',
        assignmentType: 'dictation',
        studentId: 's1',
        studentName: 'Minh Uyên',
        score: 85,
        durationMs: 35000,
        submittedAt: '2026-12-01T11:00:00Z',
      },
      {
        id: 'sub3',
        assignmentId: 'a1',
        assignmentTitle: 'Vocab 1',
        assignmentType: 'vocabulary',
        studentId: 's2',
        studentName: 'Khả Nhi',
        score: 80,
        durationMs: 60000,
        submittedAt: '2026-12-01T12:00:00Z',
      },
      // Synthetic 0ms stub must be ignored
      {
        id: 'sub_stub',
        assignmentId: 'a4',
        assignmentTitle: 'SR',
        assignmentType: 'repetition',
        studentId: 's2',
        studentName: 'Khả Nhi',
        score: 0,
        durationMs: 0,
        submittedAt: '2026-12-01T12:05:00Z',
      },
    ],
    currentStudentName: 'Khả Nhi',
    currentStudentId: 's2',
  });

  assert.equal(summary.king?.studentName, 'Minh Uyên');
  assert.equal(summary.king?.isKing, true);
  assert.equal(summary.currentPlayer?.studentName, 'Khả Nhi');
  assert.equal(summary.currentPlayer?.isKing, false);
  assert.equal(summary.king?.axes.weeklyScore, 100);
  assert.equal(summary.king?.axes.completionRate, 100);
  assert.equal(summary.king?.axes.speedScore, 100);
  assert.equal(summary.currentPlayer?.axes.speedScore, 50); // 30000 / 60000 = 50%
  assert.equal(summary.currentPlayer?.axes.completionRate, 50); // 1/2 main assignments
});

test('fromClassLeaderboardResponse maps server board, clamps axes and keeps server class average', async () => {
  const { fromClassLeaderboardResponse, buildClassAverageAxes } = await import('../lib/player-radar.ts');
  const empty = fromClassLeaderboardResponse(null);
  assert.equal(empty.players.length, 0);
  assert.equal(empty.classAverage.avgScore, 0);

  const axes = { weeklyScore: 150, avgScore: 80, completionRate: 50, speedScore: -5, consistency: 40 };
  const p = (id, isKing, isCurrentPlayer) => ({
    studentId: id, studentName: id, avatar: '', color: '', rank: 1, weeklyScore: 10, avgScore: 80,
    completedAssignments: 1, submissionCount: 1, avgDurationMs: 1000, compositeScore: 50, totalScore: 0,
    initialScore: 0, latestScore: 0, improvement: 0, isKing, isCurrentPlayer, axes,
  });
  const res = fromClassLeaderboardResponse({
    range: 'week', rangeStart: '', rangeEnd: '', overview: {}, podium: [], weeklyDailyBars: [], challenge: null,
    players: [p('a', true, false), p('b', false, true)],
    king: p('a', true, false), currentPlayer: p('b', false, true),
    classAverageAxes: { weeklyScore: 70, avgScore: 60, completionRate: 50, speedScore: 40, consistency: 30 },
  });
  assert.equal(res.king?.studentId, 'a');
  assert.equal(res.currentPlayer?.studentId, 'b');
  assert.equal(res.king?.axes.weeklyScore, 100);
  assert.equal(res.king?.axes.speedScore, 0);
  assert.equal(res.classAverage.avgScore, 60);

  // Class average ignores students with no submissions.
  const inactive = { ...res.players[0], submissionCount: 0, weeklyScore: 0, axes: { weeklyScore: 0, avgScore: 0, completionRate: 0, speedScore: 0, consistency: 0 } };
  assert.equal(buildClassAverageAxes([res.players[0], inactive]).avgScore, 80);
});
