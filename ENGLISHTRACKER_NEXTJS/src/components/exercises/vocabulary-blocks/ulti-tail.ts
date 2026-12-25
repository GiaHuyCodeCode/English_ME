// How long a hero's ultimate must last so that none of its effects is cut. The effects canvas is cleared the moment the
// exchange ends, so an ultimate that ends before its last phase has played out loses the end of its payload. The closing
// pose used to give that time for free; without it (see ultiPoseShare) the exchange is stretched to fit the effects.
import { PFX } from './pixel-fx-catalog';
import { heroUltiAt } from './hero-identity/ulti-evolution';
import { ULTI_CHARGE, type UltiEffectSpan } from './combat-engine';

/** The freeze on the last blow and the slow-down after it push the exchange clock back by about this much, ms. */
const HITSTOP_CREDIT_MS = 160;
/** Share of an effect's play time after which its blow is spent: only its last fading pixels are left. */
const SPENT_AT = 0.88;
/** Left after the last effect, ms, so its final frame is shown before the canvas is wiped. */
const SAFETY_MS = 60;

/** Same phase-to-combo mapping as pixel-fx-layer's ultiProgress, inverted: where in the combo (0..1) a phase starts. */
export function comboAtUlti(u: number, finisherStart: number): number {
  if (finisherStart <= 0) return Math.max(0, (u - 0.5) * 2);
  return u < 0.5 ? (u / 0.5) * finisherStart : finisherStart + ((u - 0.5) / 0.5) * (1 - finisherStart);
}

/**
 * Smallest exchange length (ms) that plays every phase of the hero's ultimate to its end, as a function of the combo's
 * share of the exchange and where its finisher beat starts. `staggerMs` is the longest a build-up effect may wait for room (Cinematic).
 * Undefined for a hero without a staged ultimate (its timing is already the pose's).
 */
export function ultiEffectsFloor(warriorId: string | null | undefined, staggerMs = 0): ((comboMs: number, finisherStart: number) => number) | undefined {
  // The star is not known where the exchange is timed, so the floor is the longest of the four forms' ultimates.
  const phases = warriorId ? [1, 2, 3, 4].flatMap((f) => heroUltiAt(warriorId, f)?.phases ?? []) : undefined;
  if (!phases?.length) return undefined;
  const timed = phases.map((ph) => {
    const mod = PFX[ph.fx];
    const fit = ph.fit ?? (ph.start < 0.5 ? 1.4 : 1.2);
    const lenMs = (mod.meta?.loop ? fit : Math.min(fit, mod.meta?.duration ?? 1)) * 1000;
    // The layer holds back only build-up phases (never a landing blow or an impact frame), and only in Cinematic.
    const delayMs = ph.shake || ph.fx === 'impactFrame' ? 0 : staggerMs;
    return { start: ph.start, endAfterStartMs: lenMs + delayMs };
  });
  return (comboShare, finisherStart) => {
    let need = 0;
    // Every time scales with the exchange length D: a phase starts at ULTI_CHARGE*D + at*comboShare*D and must be over
    // by D + credit, so D >= (length + safety - credit) / (1 - ULTI_CHARGE - at*comboShare).
    for (const t of timed) {
      const room = 1 - ULTI_CHARGE - comboAtUlti(t.start, finisherStart) * comboShare;
      need = Math.max(need, (t.endAfterStartMs + SAFETY_MS - HITSTOP_CREDIT_MS) / Math.max(0.05, room));
    }
    return Math.round(need);
  };
}

/**
 * Where each phase of the hero's ultimate starts in the combo (0..1) and how long it must keep playing, ms (with the
 * safety margin and the hit-stop credit): the exact form of the floor above, for an exchange whose parts are not all
 * stretched alike. `spentMs`: how long after its start the phase's blow is over, which is when the boss may fall.
 * `form` narrows it to the ultimate of one star, where that is known.
 */
export function ultiEffectSpans(warriorId: string | null | undefined, staggerMs = 0, form?: number): ((finisherStart: number) => UltiEffectSpan[]) | undefined {
  const phases = warriorId ? (form === undefined ? [1, 2, 3, 4] : [form]).flatMap((f) => heroUltiAt(warriorId, f)?.phases ?? []) : undefined;
  if (!phases?.length) return undefined;
  return (finisherStart) => phases.map((ph) => {
    const mod = PFX[ph.fx];
    const fit = ph.fit ?? (ph.start < 0.5 ? 1.4 : 1.2);
    const lenMs = (mod.meta?.loop ? fit : Math.min(fit, mod.meta?.duration ?? 1)) * 1000;
    const delayMs = ph.shake || ph.fx === 'impactFrame' ? 0 : staggerMs;
    return { at: comboAtUlti(ph.start, finisherStart), lenMs: lenMs + delayMs + SAFETY_MS - HITSTOP_CREDIT_MS, spentMs: ph.layer === 'back' ? 0 : lenMs * SPENT_AT };
  });
}
