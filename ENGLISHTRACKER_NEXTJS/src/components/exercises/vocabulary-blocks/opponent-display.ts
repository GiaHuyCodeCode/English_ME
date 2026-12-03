export interface OpponentDisplaySummary {
  name: string;
  score: number | null;
  correctWords?: number | null;
  durationMs: number;
}

/** Normalizes any legacy coach/ghost display name so students only see a natural competitor label. */
export function formatOpponentName(name: string | null | undefined): string {
  const trimmed = (name ?? '').trim();
  if (!trimmed) return 'Đấu thủ';
  if (/^ghost\s+chuẩn\s+hlv$/i.test(trimmed)) return 'Huấn luyện viên';
  const stripped = trimmed.replace(/\bghost\b/gi, '').replace(/\s+/g, ' ').trim();
  return stripped || 'Huấn luyện viên';
}

/** Resolves an opponent's correct word count from explicit count or percentage score, or null if unavailable. */
export function getOpponentCorrectWords(
  opponent: Pick<OpponentDisplaySummary, 'score' | 'correctWords'>,
  totalQuestions: number,
): number | null {
  if (opponent.correctWords != null) return opponent.correctWords;
  if (opponent.score != null && totalQuestions > 0) {
    return Math.round((opponent.score * totalQuestions) / 100);
  }
  return null;
}

export function getRaceRank(
  opponents: readonly Pick<OpponentDisplaySummary, 'score' | 'correctWords' | 'durationMs'>[],
  correctWords: number,
  totalQuestions: number,
  elapsedTimeMs: number,
): number | null {
  if (opponents.some((opponent) => getOpponentCorrectWords(opponent, totalQuestions) === null)) return null;
  return 1 + opponents.filter((opponent) => {
    const correct = getOpponentCorrectWords(opponent, totalQuestions)!;
    return correct > correctWords || (correct === correctWords && opponent.durationMs < elapsedTimeMs);
  }).length;
}

/** Returns a uniform progress subtitle without revealing simulated or replay mechanics. */
export function formatOpponentSubtitle(
  opponent: Pick<OpponentDisplaySummary, 'score' | 'correctWords'>,
  totalQuestions: number,
): string {
  const correctWords = getOpponentCorrectWords(opponent, totalQuestions);
  if (correctWords === null || totalQuestions <= 0) return '';
  return `${correctWords}/${totalQuestions} từ`;
}

/** Formats post-race comparison uniformly across all opponent types. */
export function formatRaceComparison(
  opponent: Pick<OpponentDisplaySummary, 'score' | 'correctWords' | 'durationMs'>,
  correctWords: number,
  totalQuestions: number,
  elapsedTimeMs: number,
): string {
  const tenthsDiff = Math.round((opponent.durationMs - elapsedTimeMs) / 100);
  const seconds = (Math.abs(tenthsDiff) / 10).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  const timeText = tenthsDiff === 0
    ? 'Hòa'
    : tenthsDiff > 0
      ? `Nhanh hơn ${seconds} giây`
      : `Chậm hơn ${seconds} giây`;

  const oppCorrect = getOpponentCorrectWords(opponent, totalQuestions);
  if (oppCorrect === null) {
    return timeText;
  }

  const correctDifference = correctWords - oppCorrect;
  if (correctDifference > 0) return `Đúng hơn ${correctDifference} từ`;
  if (correctDifference < 0) return `Cần đúng thêm ${Math.abs(correctDifference)} từ để hòa điểm`;
  return tenthsDiff === 0 ? 'Hòa' : `Hòa điểm · ${timeText}`;
}
