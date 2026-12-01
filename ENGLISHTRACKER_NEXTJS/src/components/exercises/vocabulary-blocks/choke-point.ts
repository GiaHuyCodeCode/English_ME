export interface ChokePoint {
  wordIndex: number;
  bossIndex: number;
  /** Time the player lost on this word versus the ghost, in ms. */
  lossMs: number;
  /** Consecutive words from the start where the player was not behind the ghost. */
  leadWords: number;
  /** ghostDuration - playerDuration; positive means the player finished first. */
  finalDiffMs: number;
}

const MIN_LOSS_MS = 100;

// Same boss lookup as boss-stages.ts currentBossIndex (kept local so this file has no relative .ts import).
function bossOf(wordIndex: number, sizes: number[]) {
  let end = 0;
  for (let index = 0; index < sizes.length; index++) {
    end += sizes[index];
    if (wordIndex < end) return index;
  }
  return Math.max(0, sizes.length - 1);
}

function validMilestones(values: number[] | undefined | null, total: number): values is number[] {
  return Array.isArray(values) && values.length === total && values.every((value) => Number.isFinite(value));
}

/** Finds the word where the player lost the most time against a ghost. Returns null if data is missing. */
export function findChokePoint(ownMs: number[] | undefined | null, ghostMs: number[] | undefined | null, total: number, bossSizes: number[] = []): ChokePoint | null {
  if (total <= 0 || !validMilestones(ownMs, total) || !validMilestones(ghostMs, total)) return null;
  let wordIndex = -1;
  let lossMs = 0;
  for (let index = 0; index < total; index++) {
    const own = ownMs[index] - (index ? ownMs[index - 1] : 0);
    const ghost = ghostMs[index] - (index ? ghostMs[index - 1] : 0);
    if (own - ghost > lossMs) { lossMs = own - ghost; wordIndex = index; }
  }
  if (wordIndex < 0 || lossMs < MIN_LOSS_MS) return null;
  let leadWords = 0;
  while (leadWords < wordIndex && ownMs[leadWords] <= ghostMs[leadWords]) leadWords++;
  return {
    wordIndex,
    bossIndex: bossOf(wordIndex, bossSizes),
    lossMs,
    leadWords,
    finalDiffMs: ghostMs[total - 1] - ownMs[total - 1],
  };
}

function seconds(ms: number) {
  return (Math.round(ms / 100) / 10).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
}

/** Vietnamese choke-point copy; null when there is nothing to say. */
export function chokePointMessage(point: ChokePoint | null, ghostName: string, word: string | undefined): string | null {
  if (!point || !word) return null;
  const boss = `Boss ${point.bossIndex + 1}`;
  const lead = point.leadWords > 0 ? `Bạn dẫn ${ghostName} suốt ${point.leadWords} từ đầu. ` : '';
  if (point.finalDiffMs < 0) {
    return `${lead}Chỉ thua ${seconds(-point.finalDiffMs)} giây vì vấp từ "${word}" ở ${boss}. Xử gọn từ này là cướp ngôi!`;
  }
  return `${lead}Từ chậm nhất: "${word}" ở ${boss}, mất ${seconds(point.lossMs)} giây so với ${ghostName}. Gọt từ này để thắng đậm hơn.`;
}
