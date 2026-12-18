/** Mastery Points needed for stars 2, 3 and 4. */
export const STAR_MP = [100, 400, 1000] as const;

export function starForMp(mp: number): 1 | 2 | 3 | 4 {
  return (1 + STAR_MP.filter((m) => mp >= m).length) as 1 | 2 | 3 | 4;
}

/** Progress toward the next star, or null at the top star. */
export function nextStarTarget(star: number, mp: number): { target: number; remaining: number; ratio: number } | null {
  if (star >= 4) return null;
  const target = STAR_MP[star - 1];
  const floor = star >= 2 ? STAR_MP[star - 2] : 0;
  const ratio = Math.min(1, Math.max(0, (mp - floor) / (target - floor)));
  return { target, remaining: Math.max(0, target - mp), ratio };
}

/** A hero whose MP already covers its next star; the star itself waits for the student to upgrade. */
export function readyToUpgrade(card: { star: number; mp: number }): boolean {
  return card.star < 4 && starForMp(card.mp) > card.star;
}
