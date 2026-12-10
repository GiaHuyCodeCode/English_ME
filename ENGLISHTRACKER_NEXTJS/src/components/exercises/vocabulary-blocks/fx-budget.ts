// The frame-rate guard for effect work: how much a staged ultimate can ask of the effects worker at once.
// fx-budget.test.mjs fails when a hero's phases stack past the budget, before anyone sees a dropped frame.
import { PFX } from './pixel-fx-catalog';
import { PFX_COST_MS } from './pixel-fx-cost';
import type { HeroIdentity } from './hero-identity/types';

/** The heaviest ultimate shipping today is ~21 ms on the measuring PC; the staging templates must reach 16. */
export const ULTI_PEAK_BUDGET_MS = 21;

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
