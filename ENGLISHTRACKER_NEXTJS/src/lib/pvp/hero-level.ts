/**
 * A hero grows while its racer / dancer keeps typing words right: every 3 right words in a row (combo 3, 6, 9, 12)
 * raises it one form, up to the top form (Tối thượng). A miss drops it back one form, not all the way down.
 * The form is the hero's look (1 = Thức tỉnh .. 4 = Tối thượng), the same forms the hero cards show.
 */
export const COMBO_PER_FORM = 3;
export const MAX_FORM = 4;
export const BASE_FORM = 1;

/** Combos at which the hero moves up a form. */
export const FORM_COMBOS = [3, 6, 9, 12] as const;

/** The form a streak of right words earns: 0-2 → 1, 3-5 → 2, 6-8 → 3, 9 and more → 4. */
export function formForStreak(streak: number): number {
  return Math.min(MAX_FORM, BASE_FORM + Math.floor(Math.max(0, streak) / COMBO_PER_FORM));
}

/** The streak after one more right word. */
export function streakAfterHit(streak: number): number {
  return Math.max(0, streak) + 1;
}

/** The streak after a miss: one form lower, and the next right words start the climb back from there. */
export function streakAfterMiss(streak: number): number {
  const down = Math.min(MAX_FORM, BASE_FORM + Math.floor(Math.max(0, streak) / COMBO_PER_FORM)) - 1 - BASE_FORM;
  return Math.max(0, down) * COMBO_PER_FORM;
}

/** True when this right word is the one that lifts the hero to a higher form. */
export function leveledUp(streakBefore: number): boolean {
  const next = streakAfterHit(streakBefore);
  return next % COMBO_PER_FORM === 0 && formForStreak(next) > formForStreak(streakBefore);
}
