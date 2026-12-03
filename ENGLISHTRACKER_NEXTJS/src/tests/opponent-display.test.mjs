import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatOpponentName,
  formatOpponentSubtitle,
  formatRaceComparison,
  getRaceRank,
} from '../components/exercises/vocabulary-blocks/opponent-display.ts';

const FORBIDDEN_PATTERN = /ghost|mô phỏng|chuẩn hlv|lượt đã chơi|nhịp ước tính|đạt mốc|vượt mốc|còn cách mốc/i;

test('getRaceRank compares accuracy first, then time, and hides unknown ranks', () => {
  const opponents = [
    { score: 90, durationMs: 12000 },
    { score: 80, durationMs: 9000 },
    { score: 80, durationMs: 14000 },
  ];
  assert.equal(getRaceRank(opponents, 8, 10, 10000), 3);
  assert.equal(getRaceRank(opponents, 10, 10, 15000), 1);
  assert.equal(getRaceRank([{ score: null, durationMs: 9000 }], 8, 10, 10000), null);
});

test('formatOpponentName normalizes coach, empty, and ghost-prefixed names', () => {
  assert.equal(formatOpponentName('Ghost Chuẩn HLV'), 'Huấn luyện viên');
  assert.equal(formatOpponentName('ghost chuẩn hlv'), 'Huấn luyện viên');
  assert.equal(formatOpponentName('An'), 'An');
  assert.equal(formatOpponentName(''), 'Đấu thủ');
  assert.equal(formatOpponentName('   '), 'Đấu thủ');
  assert.equal(formatOpponentName(null), 'Đấu thủ');
  assert.equal(formatOpponentName(undefined), 'Đấu thủ');
  assert.equal(formatOpponentName('Ghost Minh'), 'Minh');
  assert.equal(formatOpponentName('Đội Ghost 2'), 'Đội 2');
  assert.equal(formatOpponentName('Ghost'), 'Huấn luyện viên');

  for (const input of ['Ghost Chuẩn HLV', 'Ghost Minh', 'Ghost', 'An', '']) {
    assert.doesNotMatch(formatOpponentName(input), /ghost/i);
  }
});

test('formatOpponentSubtitle formats word accuracy uniformly without forbidden terms', () => {
  assert.equal(formatOpponentSubtitle({ score: 80, correctWords: 8 }, 10), '8/10 từ');
  assert.equal(formatOpponentSubtitle({ score: 80, correctWords: null }, 10), '8/10 từ');
  assert.equal(formatOpponentSubtitle({ score: null, correctWords: null }, 10), '');
  assert.equal(formatOpponentSubtitle({ score: null }, 10), '');
  assert.equal(formatOpponentSubtitle({ score: 80, correctWords: 8 }, 0), '');

  const samples = [
    formatOpponentSubtitle({ score: 80, correctWords: 8 }, 10),
    formatOpponentSubtitle({ score: 80, correctWords: null }, 10),
    formatOpponentSubtitle({ score: null, correctWords: null }, 10),
  ];
  for (const output of samples) {
    assert.doesNotMatch(output, FORBIDDEN_PATTERN);
  }
});

test('formatRaceComparison handles scoreless, sub-50ms ties, and scored comparisons cleanly', () => {
  assert.equal(
    formatRaceComparison({ score: null, correctWords: null, durationMs: 12000 }, 8, 10, 10500),
    'Nhanh hơn 1,5 giây',
  );
  assert.equal(
    formatRaceComparison({ score: null, correctWords: null, durationMs: 10500 }, 8, 10, 12000),
    'Chậm hơn 1,5 giây',
  );
  assert.equal(
    formatRaceComparison({ score: null, correctWords: null, durationMs: 10000 }, 8, 10, 10040),
    'Hòa',
  );
  assert.equal(
    formatRaceComparison({ score: null, correctWords: null, durationMs: 10000 }, 8, 10, 9960),
    'Hòa',
  );
  assert.equal(
    formatRaceComparison({ score: null, correctWords: null, durationMs: 10000 }, 8, 10, 10000),
    'Hòa',
  );

  assert.equal(
    formatRaceComparison({ score: 80, correctWords: 8, durationMs: 12000 }, 9, 10, 13000),
    'Đúng hơn 1 từ',
  );
  assert.equal(
    formatRaceComparison({ score: 80, correctWords: 8, durationMs: 12000 }, 6, 10, 9000),
    'Cần đúng thêm 2 từ để hòa điểm',
  );
  assert.equal(
    formatRaceComparison({ score: 80, correctWords: null, durationMs: 12000 }, 8, 10, 10500),
    'Hòa điểm · Nhanh hơn 1,5 giây',
  );
  assert.equal(
    formatRaceComparison({ score: 80, correctWords: 8, durationMs: 10000 }, 8, 10, 10040),
    'Hòa',
  );

  const outputs = [
    formatRaceComparison({ score: null, correctWords: null, durationMs: 12000 }, 8, 10, 10500),
    formatRaceComparison({ score: null, correctWords: null, durationMs: 10500 }, 8, 10, 12000),
    formatRaceComparison({ score: null, correctWords: null, durationMs: 10000 }, 8, 10, 10040),
    formatRaceComparison({ score: 80, correctWords: 8, durationMs: 12000 }, 9, 10, 13000),
    formatRaceComparison({ score: 80, correctWords: 8, durationMs: 12000 }, 6, 10, 9000),
    formatRaceComparison({ score: 80, correctWords: 8, durationMs: 12000 }, 8, 10, 10500),
    formatRaceComparison({ score: 80, correctWords: 8, durationMs: 10000 }, 8, 10, 10000),
  ];
  for (const output of outputs) {
    assert.doesNotMatch(output, FORBIDDEN_PATTERN);
  }
});
