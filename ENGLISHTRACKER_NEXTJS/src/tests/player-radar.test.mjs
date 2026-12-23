import assert from 'node:assert/strict';
import test from 'node:test';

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
