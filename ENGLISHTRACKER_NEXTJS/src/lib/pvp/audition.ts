export type Judgment = 'PERFECT' | 'GOOD' | 'MISS';

export function judgmentText(j: Judgment | string): string {
  return j === 'PERFECT' ? 'Perfect' : j === 'GOOD' ? 'Good' : 'Miss';
}

/** Seconds into the song, the clock every hero's dance and the music follow. */
export function songTimeSec(songStartedAt: number | null, now: number): number {
  if (songStartedAt === null) return 0;
  return Math.max(0, (now - songStartedAt) / 1000);
}
