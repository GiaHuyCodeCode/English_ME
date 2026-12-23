import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateStars, nextStarScore } from '../lib/quest-map.ts';
import { earnBattleTitles } from '../components/exercises/vocabulary-blocks/battle-flavor.ts';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('the next star score is the lowest score that lights one more star', () => {
  for (const pass of [50, 70, 90]) {
    for (let score = 0; score <= 100; score++) {
      const next = nextStarScore(score, pass);
      const stars = calculateStars(score, pass);
      if (next === null) { assert.equal(stars, 3); continue; }
      assert.ok(calculateStars(next, pass) > stars);
      for (let s = score; s < next; s++) assert.equal(calculateStars(s, pass), stars, `${score} -> ${next} at pass ${pass}`);
    }
  }
});

test('the "Bất Khuất" title only says knocked down when it happened', () => {
  const stats = { totalWords: 6, firstCorrect: 2, maxStreak: 1, replays: 1, hintsUsed: 1, totalWrong: 5, parries: 0, weakPointHits: 0, trapBreaks: 0, fastestMs: null };
  const why = (knockdowns) => earnBattleTitles({ ...stats, knockdowns }).find((t) => t.id === 'unyielding').why;
  assert.match(why(1), /đánh gục/);
  assert.doesNotMatch(why(0), /đánh gục/);
});

test('words nobody in the class missed are not listed as class errors', () => {
  assert.match(read('components/exercises/vocabulary-blocks/BattleResult.tsx'), /filter\(\(stat\) => stat\.classErrors > 0\)/);
});

test('the shell shortcuts run before a dialog closes itself, so Escape never closes and leaves at once', () => {
  assert.match(read('components/game/GameStageShell.tsx'), /addEventListener\('keydown', onKey, true\)/);
});
