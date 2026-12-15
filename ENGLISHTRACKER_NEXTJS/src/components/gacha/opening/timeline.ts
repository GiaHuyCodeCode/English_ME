/** Pure schedule of the bag-opening scene. Times are seconds from the start. Nothing here can be skipped. */
export type BeatKind =
  | 'tear' | 'leak' | 'fact' | 'flip' | 'perform' | 'banner'
  | 'domain' | 'mpSurge' | 'starUp' | 'legendaryExtra' | 'toChest';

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

export function buildTimeline(r: OpeningFacts): TimelineStep[] {
  const steps: TimelineStep[] = [];
  let t = 0;
  const add = (kind: BeatKind, dur: number, extra: Partial<TimelineStep> = {}) => {
    steps.push({ kind, at: t, dur, skippable: false, ...extra });
    t += dur;
  };

  add('tear', 4.5);
  // The light leaks through the tear while the bag is being ripped open.
  steps.splice(1, 0, { kind: 'leak', at: 1.5, dur: 3, skippable: false });
  for (let i = 0; i < 4; i++) add('fact', 2.2, { factIndex: i });
  if (r.legendary) {
    add('legendaryExtra', 3.5);
    add('legendaryExtra', 3.5);
  }
  add('flip', 1.8);
  add('perform', 4.5);
  // The hero opens its domain and casts the ultimate again inside it, then stands still for the stats.
  add('domain', 5.5);
  add('banner', 3);
  if (!r.isNew) {
    add('mpSurge', 2.5);
    if (r.starAfter > r.starBefore) add('starUp', 3.5);
  }
  add('toChest', 0.4);
  return steps;
}

export function timelineEnd(steps: readonly TimelineStep[]): number {
  return steps.reduce((end, s) => Math.max(end, s.at + s.dur), 0);
}
