// The frame-rate guard for effect work: how much a staged ultimate can ask of the effects worker at once.
// fx-budget.test.mjs fails when a hero's phases stack past the budget, before anyone sees a dropped frame.
import { PFX } from './pixel-fx-catalog';
import { PFX_COST_MS } from './pixel-fx-cost';
import type { HeroIdentity } from './hero-identity/types';
import type { BossMove } from './boss-identity/index';
import { ULTI_CUTAWAY_MS } from './cinematic-scripts';

/** Most the staged ultimates may ask of the effects worker at once, on the measuring PC. */
export const ULTI_PEAK_BUDGET_MS = 16;

/** Length of an ultimate exchange the phase starts are fractions of, in seconds (MELEE_DURATION_ULTIMATE_MS). */
const ULTI_SECONDS = 3.55;

/** Highest sum of measured paint costs among the phases alive at the same moment. */
export function ultiPeakMs(identity: Pick<HeroIdentity, 'ulti'>): number {
  const spans = identity.ulti.phases.map((p) => {
    // Same defaults as the layer: a build-up phase plays within 1.4 s, a payload within 1.2 s.
    const from = p.start * ULTI_SECONDS;
    const length = Math.min(p.fit ?? (p.start < 0.5 ? 1.4 : 1.2), PFX[p.fx].meta?.duration ?? 1.2);
    return { from, to: from + length, ms: PFX_COST_MS[p.fx] };
  });
  return Math.max(0, ...spans.map((a) => spans.reduce((sum, b) => (b.from <= a.from && b.to > a.from ? sum + b.ms : sum), 0)));
}

/** Most one ordinary boss move may ask of the effects worker at once. */
export const BOSS_MOVE_BUDGET_MS = 10;

/**
 * Highest sum of measured paint costs alive at once in a boss move: its cast cues and one effect per blow, in an
 * exchange of this many seconds with blows at these fractions of it. The same lengths the canvas plays them for.
 */
export function bossPeakMs(move: BossMove, seconds: number, hits: readonly number[]): number {
  const span = (fx: keyof typeof PFX_COST_MS, start: number, fit: number) => {
    const from = start * seconds;
    return { from, to: from + Math.min(fit, PFX[fx].meta?.duration ?? 1.2), ms: PFX_COST_MS[fx] };
  };
  const castFit = seconds > 1.2 ? 0.8 : 0.45;
  const spans = [
    ...move.cast.map((p) => span(p.fx, p.start, Math.max(0.2, Math.min(p.fit ?? castFit, (1 - p.start) * seconds + 0.12)))),
    ...hits.map((start, i) => span(move.hit, start, i === hits.length - 1 ? 0.4 : 0.28)),
  ];
  return Math.max(0, ...spans.map((a) => spans.reduce((sum, b) => (b.from <= a.from && b.to > a.from ? sum + b.ms : sum), 0)));
}

export interface LessonShape {
  words: number;
  bosses: number;
  /** Streak milestones (5/10/15/20) that fire the farewell ultimate. */
  promotions: number;
  /** Boss stage-clear ultimates. */
  finishers: number;
}

/** Thinking and typing a word takes about this long, ms (measured on the dictation harness). */
const WORD_THINK_MS = 3000;
/** An ordinary exchange and an ultimate exchange in Normal, ms. */
const EXCHANGE_MS = 2200;
const ULTI_EXCHANGE_MS = 5400;

/** A Normal lesson's length, estimated: the figure Cinematic's added time is held against. */
export function normalLessonMs(lesson: LessonShape): number {
  const ultis = Math.min(lesson.words, lesson.promotions + lesson.finishers);
  return lesson.words * WORD_THINK_MS + (lesson.words - ultis) * EXCHANGE_MS + ultis * ULTI_EXCHANGE_MS;
}

/**
 * What Cinematic adds to a lesson, ms. Only the ultimate cut-aways hold the next word back. A boss intro and the
 * phase-two cut-away play over a word the student can already type, with the race clock held, so they add none.
 */
export function cinematicAddedMs(lesson: LessonShape): number {
  return (lesson.promotions + lesson.finishers) * ULTI_CUTAWAY_MS;
}
