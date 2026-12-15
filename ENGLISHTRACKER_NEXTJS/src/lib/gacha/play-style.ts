/** How the student wants to play a quest battle; remembered per student. */
export interface PlayStyle {
  mode: 'NORMAL' | 'CINEMATIC';
  /** RANDOM = swap between owned heroes by streak; FIXED = one chosen hero. */
  hero: 'RANDOM' | 'FIXED';
  /** The chosen hero when {@code hero} is FIXED. */
  fixedHeroId?: string;
}

export const DEFAULT_PLAY_STYLE: PlayStyle = { mode: 'NORMAL', hero: 'RANDOM' };

export function parsePlayStyle(raw: unknown): PlayStyle | null {
  if (typeof raw !== 'string' || !raw) return null;
  try {
    const v = JSON.parse(raw);
    const mode = v?.mode === 'CINEMATIC' ? 'CINEMATIC' : v?.mode === 'NORMAL' ? 'NORMAL' : null;
    const hero = v?.hero === 'FIXED' ? 'FIXED' : v?.hero === 'RANDOM' ? 'RANDOM' : null;
    if (!mode || !hero) return null;
    return hero === 'FIXED' && typeof v.fixedHeroId === 'string' && v.fixedHeroId
      ? { mode, hero, fixedHeroId: v.fixedHeroId }
      : { mode, hero: 'RANDOM' };
  } catch {
    return null;
  }
}

export function serializePlayStyle(style: PlayStyle): string {
  return JSON.stringify(style);
}
