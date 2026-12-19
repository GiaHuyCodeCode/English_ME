export function formatRaceDuration(ms: number) {
  const tenths = Math.round(ms / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
  return `${minutes}:${seconds}${tenths % 10 ? `,${tenths % 10}` : ''}`;
}

export function ghostProgress(milestonesMs: number[], elapsedTimeMs: number, total: number) {
  const completed = milestonesMs.filter((milestone) => milestone <= elapsedTimeMs).length;
  const midpoint = Math.ceil(total / 2);
  return {
    completed,
    checkpoint: completed >= total ? total : completed >= midpoint ? midpoint : 0,
  };
}

export const ghostAttackIsUltimate = (completedWords: number) => completedWords > 0 && completedWords % 6 === 0;

/** Whether a ghost opponent's attack animation should play now. `force` (live PvP) skips the single-player guards. */
export function ghostAttackShouldFire(p: {
  seq: number;
  prevSeq: number;
  ghostCompleted: number;
  handled: number;
  finished: boolean;
  force: boolean;
}): boolean {
  if (p.seq <= p.prevSeq) return false;
  if (p.force) return true;
  return p.ghostCompleted > p.handled && !p.finished;
}
