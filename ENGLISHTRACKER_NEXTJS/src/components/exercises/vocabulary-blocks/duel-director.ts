// Who does what, how far apart and how fast, for the fight that goes on while the student listens and types. Pure: a clock
// and a few facts in, one picture out. It never knows whether the letters typed so far are right, so it cannot give it away.
import { duelFrame, type DuelAct, type DuelFrame } from '@/lib/hero-3d/duel-3d';

export type DuelMoment = 'parry' | 'counter' | 'break' | 'notch1' | 'notch2';
/** Which two acts the fighters are at when their weapons meet: their distance at gap 0 is solved for them. */
export type DuelPair = 'lock' | 'heroCut' | 'bossCut' | 'loom' | 'aim';
export const DUEL_PAIRS: Record<DuelPair, readonly [DuelFrame, DuelFrame]> = {
  lock: [duelFrame('lock', 0.4), duelFrame('lock', 0.6)],
  heroCut: [duelFrame('swing', 0.6), duelFrame('block', 1)],
  bossCut: [duelFrame('block', 1), duelFrame('swing', 0.6)],
  loom: [duelFrame('brace', 1), duelFrame('loom', 1)],
  aim: [duelFrame('thrust', 1), duelFrame('expose', 0)],
};
export type DuelCue = 'clash' | 'lock' | 'slam' | 'key';

export interface DuelInput {
  /** The word is being read out. */
  listening: boolean;
  /** Feedback on screen, or a fighter busy with an act of its own: both stay at their own spot. */
  apart: boolean;
  /** The boss is on the floor: the hero may enjoy it. */
  bossDown: boolean;
  /** The boss is in an act of its own (getting up, laughing): nothing it does here would be seen. */
  bossBusy?: boolean;
  /** Keys pressed so far in this word, whatever they were. */
  keys: number;
  moment: DuelMoment | null;
  /** How much of the parry's time is gone, 0..1. */
  spent: number;
  /** Second half of the boss's health. */
  enraged: boolean;
  lastStand: boolean;
}

export interface DuelShot {
  hero: DuelFrame;
  boss: DuelFrame;
  /** 1: both at their own spot, 0: weapons touching. */
  gap: number;
  pair: DuelPair;
  /** -1: the hero is being driven back, 1: the boss is. */
  push: number;
  /** Speed of the clock: 1 in a clash, 0.5 while the word is read, 0.2 in a decision moment. */
  rate: number;
  cues: DuelCue[];
}

interface Beat {
  ms: number;
  hero: DuelAct;
  boss: DuelAct;
  gap: number;
  pair?: DuelPair;
  /** Weapons meet at this share of the beat. */
  hit?: number;
  cue?: DuelCue;
}

const beat = (ms: number, hero: DuelAct, boss: DuelAct, gap: number, more: Partial<Beat> = {}): Beat => ({ ms, hero, boss, gap, ...more });
const heroCut = (ms = 520): Beat => beat(ms, 'swing', 'block', 0, { pair: 'heroCut', hit: 0.6 });
const bossCut = (ms = 560): Beat => beat(ms, 'block', 'swing', 0, { pair: 'bossCut', hit: 0.62 });

/** Two to four seconds each. */
export const SNIPPETS: Readonly<Record<string, readonly Beat[]>> = {
  probe: [beat(520, 'step', 'step', 0.35), beat(420, 'guard', 'step', 0.28), beat(520, 'step', 'guard', 0.55), beat(620, 'step', 'step', 0.3)],
  cut: [beat(420, 'step', 'step', 0.2), heroCut(), beat(460, 'step', 'step', 0.45), beat(700, 'guard', 'guard', 0.5)],
  answer: [beat(420, 'step', 'step', 0.2), bossCut(), beat(300, 'guard', 'step', 0.18), heroCut(480), beat(560, 'step', 'step', 0.5)],
  lean: [beat(420, 'step', 'step', 0.18), beat(640, 'dodge', 'swing', 0.12), beat(420, 'guard', 'step', 0.3), beat(560, 'step', 'guard', 0.5)],
  miss: [beat(420, 'step', 'step', 0.18), beat(640, 'swing', 'dodge', 0.14), beat(420, 'step', 'guard', 0.32), beat(560, 'guard', 'step', 0.5)],
  storm: [beat(360, 'step', 'step', 0.15), bossCut(480), bossCut(440), beat(300, 'dodge', 'swing', 0.12), beat(620, 'step', 'step', 0.5)],
  circle: [beat(900, 'step', 'step', 0.7), beat(700, 'guard', 'guard', 0.6), beat(800, 'step', 'step', 0.45)],
  dare: [beat(500, 'step', 'step', 0.75), beat(1300, 'guard', 'taunt', 0.7), beat(500, 'step', 'step', 0.4)],
  beckon: [beat(500, 'step', 'step', 0.75), beat(1300, 'taunt', 'guard', 0.7), beat(500, 'step', 'step', 0.4)],
};
const CALM = ['probe', 'cut', 'answer', 'lean', 'miss', 'circle', 'dare', 'beckon'];
const FIERCE = ['storm', 'answer', 'storm', 'lean', 'cut', 'dare', 'probe'];

const ENTER_LOCK: Beat = beat(300, 'lockIn', 'lockIn', 0, { pair: 'lock', hit: 0.9, cue: 'lock' });
const EMBER: Beat = beat(1300, 'ember', 'guard', 0.8);
const ROAR: Beat = beat(1200, 'guard', 'roar', 0.85, { hit: 0.74, cue: 'slam' });

/** Locked with nothing typed: the boss leans in from here, and they break apart after this long. */
export const PRESS_AFTER_MS = 2600;
export const BREAK_AFTER_MS = 6500;
/** A key pressed this recently means the student is typing. */
const TYPING_MS = 2500;
/** A move that is no longer wanted ends this much faster, so the guard is never more than a blink away. */
const HURRY = 3;
const RATE_READING = 0.5;
const RATE_MOMENT = 0.2;

const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));

export interface DuelDirector {
  tick: (now: number, input: DuelInput) => DuelShot;
  /** The boss has lost half its health: it roars and slams the ground before anything else. */
  roar: () => void;
}

export function createDuel(random: () => number = Math.random): DuelDirector {
  let last = 0;
  /** The duel's own clock: real time times the rate. */
  let clock = 0;
  let queue: Beat[] = [];
  let at = 0;
  let hitDone = false;
  let locked = false;
  let lockedAt = 0;
  let keys = 0;
  let keyAt = -Infinity;
  let lean = 0.5;
  let kick = 0;
  let previous = '';
  let started = false;
  let snippets = 0;
  let cheered = false;
  let wantRoar = false;
  let embered = false;

  const start = (beats: readonly Beat[]) => {
    queue = [...beats];
    at = 0;
    hitDone = false;
    locked = false;
  };
  const pick = (enraged: boolean) => {
    const pool = (enraged ? FIERCE : CALM).filter((name) => name !== previous);
    previous = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
    snippets++;
    return SNIPPETS[previous];
  };

  return {
    roar: () => { wantRoar = true; },
    tick(now, input) {
      const dt = last === 0 ? 0 : clamp(now - last, 0, 100);
      last = now;
      const cues: DuelCue[] = [];
      if (input.keys !== keys) {
        // A new word starts the count again; that is not a key.
        if (input.keys > 0) {
          keyAt = now;
          kick = 1;
          cues.push('key');
        }
        if (input.keys === 0) snippets = 0;
        keys = input.keys;
      }
      kick = Math.max(0, kick - dt / 260);
      const typing = now - keyAt < TYPING_MS;
      const { moment } = input;
      const slow = moment === 'parry' || moment === 'counter' || moment === 'break';
      // Someone typing, a decision to make or feedback to read: the snippet that is playing hurries to its end.
      const unwanted = queue.length > 0 && queue[0].cue !== 'lock' && queue[0] !== ROAR && (slow || input.apart || typing);
      const rate = unwanted ? HURRY : slow ? RATE_MOMENT : input.listening && !input.apart ? RATE_READING : input.lastStand ? 0.75 : 1;
      const step = dt * rate;
      clock += step;

      const loop = (act: DuelAct, ms: number) => duelFrame(act, clock / ms);
      const calm = { hero: loop('guard', 1700), boss: loop('guard', 2100) };

      if (queue.length > 0) {
        const b = queue[0];
        at += step;
        const u = clamp(at / b.ms);
        if (b.hit !== undefined && !hitDone && u >= b.hit) {
          hitDone = true;
          cues.push(b.cue ?? 'clash');
        }
        const of = (act: DuelAct, walk: number) => act === 'step' ? loop('step', walk) : act === 'guard' ? loop('guard', walk * 3) : duelFrame(act, u);
        const shot: DuelShot = { hero: of(b.hero, 520), boss: of(b.boss, 600), gap: b.gap, pair: b.pair ?? 'lock', push: 0, rate, cues };
        if (at >= b.ms) {
          queue = unwanted ? [] : queue.slice(1);
          at = 0;
          hitDone = false;
          if (queue.length === 0 && b.cue === 'lock') {
            locked = true;
            lockedAt = clock;
            lean = 0.5;
          }
        }
        return shot;
      }

      if (wantRoar && !slow && !input.bossDown && !input.bossBusy) {
        wantRoar = false;
        start([ROAR]);
        return { ...calm, gap: 0.85, pair: 'lock', push: 0, rate, cues };
      }
      if (!input.bossDown) cheered = false;
      if (moment !== 'notch1') embered = false;
      if (input.apart) {
        locked = false;
        if (input.bossDown && !cheered) {
          cheered = true;
          start([beat(1400, 'taunt', 'guard', 1)]);
        }
        return { ...calm, gap: 1, pair: 'lock', push: 0, rate, cues };
      }
      if (moment === 'parry') {
        locked = false;
        const s = clamp(input.spent);
        // The distance left is the time left. Every key shakes the two weapons the same way.
        return { hero: duelFrame('brace', s), boss: duelFrame('loom', s), gap: 0.62 * (1 - s) ** 1.3, pair: 'loom', push: -0.4 * s, rate, cues };
      }
      if (moment === 'counter') {
        locked = false;
        return { hero: loop('guard', 1700), boss: duelFrame('open', 1), gap: 0.3, pair: 'heroCut', push: 0.3, rate, cues };
      }
      if (moment === 'break') {
        locked = false;
        return { hero: duelFrame('thrust', 0.5), boss: loop('expose', 700), gap: 0.4, pair: 'aim', push: 0, rate, cues };
      }

      if (!locked) {
        // One exchange of blows as the word is read, then into the lock and wait for the letters.
        if (moment === 'notch1' && !typing && !embered) {
          embered = true;
          start([EMBER]);
        } else if (!started || (!typing && (input.listening ? snippets < 2 : snippets < 1))) {
          started = true;
          start(pick(input.enraged));
        } else start([ENTER_LOCK]);
        return { ...calm, gap: 0.5, pair: 'lock', push: 0, rate, cues };
      }

      const held = now - Math.max(keyAt, 0);
      const waited = clock - lockedAt;
      if (!typing && moment !== 'notch2' && waited > (input.enraged ? BREAK_AFTER_MS * 0.7 : BREAK_AFTER_MS)) {
        start([...pick(input.enraged), ENTER_LOCK]);
        return { ...calm, gap: 0.3, pair: 'lock', push: 0, rate, cues };
      }
      // Back and forth, never still: two slow waves that do not line up, and whoever has the upper hand.
      const wave = 0.17 * Math.sin(clock / 610) + 0.09 * Math.sin(clock / 233);
      const pressed = !typing && held > PRESS_AFTER_MS ? clamp((waited - PRESS_AFTER_MS) / 3000) * 0.28 : 0;
      const goal = clamp(0.5 + wave - pressed + 0.22 * kick + (moment === 'notch2' ? 0.3 : moment === 'notch1' ? 0.1 : 0)
        - (input.enraged ? 0.08 : 0) - (input.lastStand ? 0.25 : 0));
      lean += (goal - lean) * clamp(step / 130);
      return { hero: duelFrame('lock', lean), boss: duelFrame('lock', 1 - lean), gap: 0, pair: 'lock', push: (lean - 0.5) * 2, rate, cues };
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The short act before a right answer's blows
// ---------------------------------------------------------------------------------------------------------------

export type PreludeKind = 'parry' | 'counter' | 'break' | 'rise';
/** Real time, frozen instant included. Always well under the scene's safety net for the next word. */
export const PRELUDE_MS: Record<PreludeKind, number> = { parry: 430, counter: 480, break: 420, rise: 400 };
/** The picture holds this long as the answer lands. */
export const PRELUDE_FREEZE_MS = 90;

export function preludeOf(o: { parried: boolean; countering: boolean; weakPoint: boolean; revived: boolean; lastStand: boolean }): PreludeKind | null {
  if (o.parried) return 'parry';
  if (o.revived || o.lastStand) return 'rise';
  if (o.countering) return 'counter';
  return o.weakPoint ? 'break' : null;
}

export interface PreludeShot {
  hero: DuelFrame;
  boss: DuelFrame;
  /** How far the hero has closed in, from where it stood (0) to where its thrust or cut lands (1). */
  lunge: number;
  /** How far it has run past the boss: 0 in front, 1 level with it, more behind it. */
  past: number;
  /** How far the boss is thrown back, as a share of its width. */
  thrown: number;
  /** The hero has turned round behind the boss. */
  turned: boolean;
}

export function preludeAt(kind: PreludeKind, ms: number): PreludeShot {
  const span = PRELUDE_MS[kind] - PRELUDE_FREEZE_MS;
  const u = clamp((ms - PRELUDE_FREEZE_MS) / span);
  const out = 1 - (1 - u) ** 3;
  switch (kind) {
    case 'parry': return { hero: duelFrame('deflect', u), boss: duelFrame('open', u), lunge: 0, past: 0, thrown: 0.16 * out, turned: false };
    case 'counter': return { hero: duelFrame('slip', u), boss: duelFrame('open', u < 0.6 ? 1 : 0.4), lunge: 0, past: 1.6 * clamp(u / 0.65), thrown: 0, turned: u > 0.6 };
    case 'break': return { hero: duelFrame('thrust', 0.5 + Math.min(0.5, u * 1.6)), boss: u < 0.3 ? duelFrame('expose', 0) : duelFrame('fold', (u - 0.3) / 0.7), lunge: clamp(u / 0.4) ** 2, past: 0, thrown: 0.12 * clamp((u - 0.3) / 0.7), turned: false };
    case 'rise': return { hero: duelFrame('rise', u), boss: duelFrame('open', clamp((u - 0.35) / 0.65)), lunge: clamp((u - 0.25) / 0.4), past: 0, thrown: 0.14 * clamp((u - 0.4) / 0.6), turned: false };
  }
}
