/** Pity: the 9th and 10th pull since the last legendary. `hit` means this opening is the guaranteed one. */
export type PityCue = 'none' | 'glow' | 'scene';

export function pityCue(pityBefore: number, hit: boolean): PityCue {
  if (hit) return 'scene';
  return pityBefore >= 8 ? 'glow' : 'none';
}

/** The pixel effect that stands for a hero's Form 4 companion; a spark when none is drawn for it. */
export function companionFx(companion: string, available: ReadonlySet<string>): string {
  return available.has(companion) ? companion : 'hitSpark';
}
