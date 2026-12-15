/**
 * In-match star progress for a hero chosen from the chest ("Hero chỉ định").
 * The hero starts at its permanent star; streak 5/10/15 each add a star (max 4);
 * streak 20 awakens it. A wrong answer removes Awakened first, then one star, never below the permanent star.
 */
export type Star = 1 | 2 | 3 | 4;

export interface StarState {
  star: Star;
  streak: number;
  awakened: boolean;
}

export const STAR_MILESTONES = [5, 10, 15] as const;
export const AWAKEN_STREAK = 20;

export function initialStarState(permanentStar: Star): StarState {
  return { star: permanentStar, streak: 0, awakened: false };
}

export function advanceStar(state: StarState, correct: boolean, permanentStar: Star): StarState {
  if (!correct) {
    if (state.awakened) return { star: state.star, streak: 0, awakened: false };
    const star = Math.max(permanentStar, state.star - 1) as Star;
    return { star, streak: 0, awakened: false };
  }
  const streak = state.streak + 1;
  let star = state.star;
  if ((STAR_MILESTONES as readonly number[]).includes(streak)) star = Math.min(4, star + 1) as Star;
  return { star, streak, awakened: state.awakened || streak >= AWAKEN_STREAK };
}
