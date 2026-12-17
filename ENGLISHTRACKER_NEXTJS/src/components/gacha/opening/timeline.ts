/** Pure schedule of the bag-opening scene. Times are seconds from the start. Nothing here can be skipped. */
export type BeatKind =
  | 'tear' | 'leak' | 'fact' | 'cardSpin' | 'flip' | 'banner'
  | 'mpSurge' | 'starUp' | 'legendaryExtra' | 'finale' | 'toChest';

export interface TimelineStep {
  kind: BeatKind;
  at: number;
  dur: number;
  factIndex?: number;
  /** Always false: the scene has no skip. Present so tests can assert it. */
  skippable?: false;
}

export interface OpeningFacts {
  legendary: boolean;
  isNew: boolean;
  starBefore: number;
  starAfter: number;
  pityHit: boolean;
}

export const TEAR_AUTO_SECONDS = 3;
export const TEAR_DUR_NEW = 4.5;
export const TEAR_DUR_DUP = 3.0;
export const FACT_DURATIONS_NEW = [2.5, 1.8, 2.4, 2.1] as const;
export const FACT_DURATIONS_DUP = [1.4, 1.1, 1.3, 1.2] as const;
export const BANNER_DUR_NEW = 3;
export const BANNER_DUR_DUP = 2.2;

export function tearDurationFor(isNew: boolean): number {
  return isNew ? TEAR_DUR_NEW : TEAR_DUR_DUP;
}

export function buildTimeline(r: OpeningFacts): TimelineStep[] {
  const steps: TimelineStep[] = [];
  let t = 0;
  const add = (kind: BeatKind, dur: number, extra: Partial<TimelineStep> = {}) => {
    steps.push({ kind, at: t, dur, skippable: false, ...extra });
    t += dur;
  };

  const tearDur = tearDurationFor(r.isNew);
  add('tear', tearDur);
  // The light leaks through the tear while the bag is being ripped open.
  steps.splice(1, 0, r.isNew
    ? { kind: 'leak', at: 1.5, dur: 3, skippable: false }
    : { kind: 'leak', at: 1.0, dur: 2.0, skippable: false });
  const factDurations = r.isNew ? FACT_DURATIONS_NEW : FACT_DURATIONS_DUP;
  for (let i = 0; i < 4; i++) add('fact', factDurations[i], { factIndex: i });
  if (r.legendary) {
    add('legendaryExtra', 3.5);
    add('legendaryExtra', 3.5);
  }
  // A card spins out of the corridor, lands face up and zooms into the stage.
  add('cardSpin', r.legendary ? 4 : 3);
  add('flip', 3.2);
  add('banner', r.isNew ? BANNER_DUR_NEW : BANNER_DUR_DUP);
  if (!r.isNew) {
    add('mpSurge', 2.5);
    if (r.starAfter > r.starBefore) add('starUp', 3.5);
  }
  // The last show: fireworks over the revealed hero with its rank and origin, then the button.
  add('finale', 4.5);
  add('toChest', 0.4);
  return steps;
}

export function timelineEnd(steps: readonly TimelineStep[]): number {
  return steps.reduce((end, s) => Math.max(end, s.at + s.dur), 0);
}
