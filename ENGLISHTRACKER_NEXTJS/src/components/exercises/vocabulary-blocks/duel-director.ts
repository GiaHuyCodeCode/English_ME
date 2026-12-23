// Who does what, how far apart and how fast, for the fight that goes on while the student listens and types. Pure: a clock
// and a few facts in, one picture out. It never knows whether the letters typed so far are right, so it cannot give it away.
import { DUEL_FRAMES, duelFrame, type DuelAct, type DuelFrame } from '@/lib/hero-3d/duel-3d';

export type DuelMoment = 'parry' | 'counter' | 'break' | 'notch1' | 'notch2';
/** Which two acts the fighters are at when their weapons meet: their distance at gap 0 is solved for them. */
export type DuelPair = 'lock' | 'heroCut' | 'bossCut' | 'heroCross' | 'bossCross' | 'loom' | 'aim';
export const DUEL_PAIRS: Record<DuelPair, readonly [DuelFrame, DuelFrame]> = {
  lock: [duelFrame('lock', 0.4), duelFrame('lock', 0.6)],
  heroCut: [duelFrame('swing', 0.6), duelFrame('block', 0.6)],
  bossCut: [duelFrame('block', 0.6), duelFrame('swing', 0.6)],
  heroCross: [duelFrame('cross', 0.6), duelFrame('ward', 0.6)],
  bossCross: [duelFrame('ward', 0.6), duelFrame('cross', 0.6)],
  loom: [duelFrame('brace', 1), duelFrame('loom', 1)],
  aim: [duelFrame('thrust', 1), duelFrame('expose', 0)],
};
export type DuelCue = 'clash' | 'lock' | 'shove' | 'slam' | 'key';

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
  /** The hero swings a heavy weapon: shorter locks, harder shoves. */
  heavy?: boolean;
}

export interface DuelShot {
  hero: DuelFrame;
  boss: DuelFrame;
  /** How far each has come in from its own spot. Weapons touch when the two add up to 2, whoever did the walking. */
  heroIn: number;
  bossIn: number;
  /** 1: both at their own spot, 0: weapons touching. */
  gap: number;
  /** How fast the bodies follow, ms: a scripted beat has its own easing, a sudden change of plan needs softening. */
  settle: number;
  pair: DuelPair;
  /** The weapons are on each other right now: they are held together to the pixel. */
  touch: boolean;
  /** -1: the hero is being driven back, 1: the boss is. */
  push: number;
  /** Speed of the clock: 1 in a clash, 0.5 while the word is read, 0.2 in a decision moment. */
  rate: number;
  cues: DuelCue[];
}

type Side = 'hero' | 'boss';

interface Beat {
  ms: number;
  hero: DuelAct;
  boss: DuelAct;
  /** Where each ends up (see DuelShot.heroIn). */
  to: readonly [number, number];
  pair?: DuelPair;
  /** Weapons meet at this share of the beat; the bodies are there by then. */
  hit?: number;
  cue?: DuelCue;
  /** Who gathers itself first and then throws its weight in; the other only sees it coming late. */
  rush?: Side;
  /** Who throws the other off; that one is late too, and slides to a halt. */
  shove?: Side;
  /** The blade lock: who is winning it. Runs on real time, so a slow clock cannot stretch it. */
  lock?: Side;
}

const beat = (ms: number, hero: DuelAct, boss: DuelAct, to: readonly [number, number], more: Partial<Beat> = {}): Beat => ({ ms, hero, boss, to, ...more });
/** Keeping an eye on each other: the feet step only when the body really goes somewhere. */
const move = (ms: number, hero: number, boss: number): Beat => beat(ms, 'step', 'step', [hero, boss]);
const heroCut = (ms = 520): Beat => beat(ms, 'swing', 'block', [1.2, 0.8], { pair: 'heroCut', hit: 0.6 });
const bossCut = (ms = 560): Beat => beat(ms, 'block', 'swing', [0.8, 1.2], { pair: 'bossCut', hit: 0.62 });
/** The second blow of a combo, from the other side; the one who blocks gives a little ground. */
const heroCross = (ms = 470): Beat => beat(ms, 'cross', 'ward', [1.32, 0.68], { pair: 'heroCross', hit: 0.6 });
const bossCross = (ms = 500): Beat => beat(ms, 'ward', 'cross', [0.68, 1.32], { pair: 'bossCross', hit: 0.62 });

/** Two to four seconds each. */
export const SNIPPETS: Readonly<Record<string, readonly Beat[]>> = {
  probe: [move(560, 0.85, 0.5), move(420, 0.72, 0.5), move(560, 0.45, 0.72), move(560, 0.6, 0.72)],
  cut: [move(420, 0.75, 0.75), heroCut(), heroCross(), move(480, 0.6, 0.35), move(520, 0.5, 0.62)],
  answer: [move(400, 0.75, 0.75), bossCut(), heroCut(480), heroCross(), move(560, 0.6, 0.35)],
  lean: [move(400, 0.8, 0.75), beat(600, 'dodge', 'swing', [0.55, 1.15]), heroCut(460), move(520, 0.7, 0.4), move(480, 0.55, 0.45)],
  miss: [move(400, 0.75, 0.8), beat(600, 'swing', 'dodge', [1.15, 0.55]), bossCross(480), move(520, 0.4, 0.7), move(480, 0.45, 0.55)],
  storm: [move(360, 0.8, 0.85), bossCut(480), bossCross(440), beat(460, 'dodge', 'swing', [0.5, 1.2]), heroCross(440), move(560, 0.6, 0.45)],
  circle: [move(900, 0.2, 0.45), move(700, 0.45, 0.3), move(800, 0.6, 0.55)],
  dare: [move(500, 0.25, 0.25), beat(1300, 'guard', 'taunt', [0.3, 0.25]), move(500, 0.7, 0.5)],
  beckon: [move(500, 0.25, 0.25), beat(1300, 'taunt', 'guard', [0.25, 0.3]), move(500, 0.5, 0.7)],
};
const CALM = ['probe', 'cut', 'answer', 'lean', 'miss', 'circle', 'dare', 'beckon'];
const FIERCE = ['storm', 'answer', 'storm', 'lean', 'cut', 'dare', 'probe'];

/** Longest and shortest blade lock, in real time. While the student types it stays at the short end. */
export const LOCK_MS = { min: 700, max: 1400, typing: 950 } as const;
/** The picture holds for a blink when a rush lands. */
const IMPACT_HOLD_MS = 60;
/** The same for every blow that is stopped, and how much of its beat the weapons then stay on each other. */
const BLOW_HOLD_MS = 55;
const GRIND = 0.14;
/** Both spring back this far off a stopped blow. */
const SPRING = 0.13;
/** Share of a rush spent gathering, and of a shove spent loading the shoulder. */
const COIL = 0.44;
const LOAD = 0.3;

/** One clash from start to end: rush in, bounce, strain, and somebody is thrown off. */
const clashOf = (attacker: Side, winner: Side, lockMs: number, heavy: boolean): Beat[] => {
  const met: readonly [number, number] = attacker === 'hero' ? [1.25, 0.75] : [0.75, 1.25];
  const thrown = met[winner === 'hero' ? 1 : 0] - (heavy ? 0.9 : 0.7);
  const after: readonly [number, number] = winner === 'hero' ? [met[0] + 0.08, Math.max(0.1, thrown)] : [Math.max(0.1, thrown), met[1] + 0.08];
  return [
    beat(380, attacker === 'hero' ? 'rush' : 'lockIn', attacker === 'boss' ? 'rush' : 'lockIn', met, { hit: 0.97, cue: 'lock', rush: attacker }),
    beat(170, 'recoil', 'recoil', met),
    beat(lockMs, 'lock', 'lock', met, { lock: winner }),
    beat(420, winner === 'hero' ? 'shove' : 'shoved', winner === 'boss' ? 'shove' : 'shoved', after, { hit: LOAD, cue: 'shove', shove: winner }),
  ];
};
/** While the student types: a blow, the answer to it, a breath. Always on the spot, so the eye stays on the word. */
const watch = (a: number, b: number): Beat[] => a < 0.5
  ? [move(380 + 260 * b, 0.8, 0.8), b < 0.5 ? heroCut(560) : heroCross(540), b < 0.25 || b > 0.75 ? bossCut(580) : bossCross(560), move(460 + 400 * a, 0.86, 0.74)]
  : [move(380 + 260 * b, 0.78, 0.82), b < 0.5 ? bossCut(600) : bossCross(580), b < 0.25 || b > 0.75 ? heroCut(560) : heroCross(540), move(460 + 400 * (a - 0.5), 0.74, 0.86)];

const EMBER: Beat = beat(1300, 'ember', 'guard', [0.2, 0.2]);
const ROAR: Beat = beat(1200, 'guard', 'roar', [0.15, 0.15], { hit: 0.74, cue: 'slam' });

/** A key pressed this recently means the student is typing. */
const TYPING_MS = 2500;
/** A move that is in the way of a decision or of feedback ends this much faster, so the guard is never more than a blink away. */
const HURRY = 3;
const RATE_READING = 0.5;
const RATE_MOMENT = 0.2;

/** Bodies follow a scripted beat closely, and a change of plan softly, ms. */
const SETTLE_BEAT = 34;
const SETTLE_LOOSE = 95;
/** How far one round of steps carries a fighter, and the slowest walk that still lifts the feet (per ms). */
const STRIDE = 0.42;
const WALK_MIN = 0.00018;
/** Unseen this long, the fighters start again from their own spots. */
const FRESH_MS = 400;

const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const smooth = (k: number) => k * k * (3 - 2 * k);
const easeOut = (k: number) => 1 - (1 - k) ** 3;

/** Where a fighter is on its way from `a` to `b`, `u` through the beat. */
function travel(b: Beat, side: Side, from: number, to: number, u: number): number {
  if (b.rush) {
    // Drawing back first, then faster and faster; the other steps up to meet it once it sees it come.
    if (b.rush !== side) return from + (to - from) * easeOut(clamp((u - 0.62) / 0.35));
    const back = from - 0.13;
    return u < COIL ? from + (back - from) * easeOut(u / COIL) : back + (to - back) * clamp((u - COIL) / (0.97 - COIL)) ** 2;
  }
  if (b.shove) {
    if (b.shove === side) return u < LOAD ? from - 0.06 * smooth(u / LOAD) : from - 0.06 + (to - from + 0.06) * easeOut((u - LOAD) / (1 - LOAD));
    return from + (to - from) * easeOut(clamp((u - LOAD) / (1 - LOAD)));
  }
  if (b.pair && b.hit && u > b.hit + GRIND) return to - SPRING * easeOut(clamp((u - b.hit - GRIND) / 0.2));
  return from + (to - from) * (b.hit ? clamp(u / b.hit) ** 2 : smooth(u));
}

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
  /** Where each stands, where the beat found it, and how far through its steps it is. */
  const pos = { hero: 0, boss: 0 };
  let from = { hero: 0, boss: 0 };
  const feet = { hero: 0, boss: 0 };
  let keys = 0;
  let keyAt = -Infinity;
  let lean = 0.5;
  let kick = 0;
  /** The bounce of a blow, and what is left of the held picture. */
  let bounce = 0;
  let hold = 0;
  let previous = '';
  let attacker: Side = 'boss';
  let clashNext = false;
  let cheered = false;
  let wantRoar = false;
  let embered = false;

  const start = (beats: readonly Beat[]) => {
    queue = [...beats];
    at = 0;
    hitDone = false;
    from = { ...pos };
  };
  const pick = (enraged: boolean) => {
    const pool = (enraged ? FIERCE : CALM).filter((name) => name !== previous);
    previous = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
    return SNIPPETS[previous];
  };
  const clash = (input: DuelInput, typing: boolean) => {
    attacker = attacker === 'hero' ? 'boss' : 'hero';
    const heroWins = input.lastStand ? false : input.moment === 'notch2' ? true : random() < (input.enraged ? 0.3 : 0.5);
    const longest = typing ? LOCK_MS.typing : LOCK_MS.max;
    const heavy = input.heavy ?? false;
    const ms = (LOCK_MS.min + (longest - LOCK_MS.min) * random()) * (heavy ? 0.8 : 1);
    return clashOf(attacker, heroWins ? 'hero' : 'boss', ms, heavy);
  };

  return {
    roar: () => { wantRoar = true; },
    tick(now, input) {
      const away = last === 0 ? 0 : now - last;
      const dt = clamp(away, 0, 100);
      last = now;
      // An exchange has been and gone: whatever was going on before it is over.
      if (away > FRESH_MS) { queue = []; pos.hero = pos.boss = 0; bounce = hold = 0; }
      const cues: DuelCue[] = [];
      if (input.keys !== keys) {
        // A new word starts the count again; that is not a key.
        if (input.keys > 0) {
          keyAt = now;
          kick = 1;
          cues.push('key');
        }
        keys = input.keys;
      }
      kick = Math.max(0, kick - dt / 260);
      bounce = Math.max(0, bounce - dt / 150);
      const typing = now - keyAt < TYPING_MS;
      const { moment } = input;
      const slow = moment === 'parry' || moment === 'counter' || moment === 'break';
      // A decision to make or feedback to read: what is playing hurries to its end. Typing alone hurries nothing.
      const unwanted = queue.length > 0 && queue[0] !== ROAR && (slow || input.apart);
      const rate = unwanted ? HURRY : slow ? RATE_MOMENT : input.listening && !input.apart ? RATE_READING : input.lastStand ? 0.75 : 1;
      const held = Math.min(hold, dt);
      hold -= held;
      const step = (dt - held) * rate;
      clock += step;

      const loop = (act: DuelAct, ms: number) => duelFrame(act, clock / ms);
      const calm = { hero: loop('guard', 1150), boss: loop('guard', 1450) };
      /** The boss is gathering or coming with a big one: the hero digs in behind its weapon, breathing, and waits for it. */
      const dugIn = (spent: number) => duelFrame('brace', clamp(spent * 0.8 + 0.1 * (1 - Math.cos(now / 190))));
      /** The shot with both fighters at `h` and `b`; the next beat starts from there. */
      const shot = (hero: DuelFrame, boss: DuelFrame, h: number, b: number, more: Partial<DuelShot> = {}): DuelShot => {
        pos.hero = h;
        pos.boss = b;
        return { hero, boss, heroIn: h, bossIn: b, gap: 1 - (h + b) / 2, settle: SETTLE_LOOSE, pair: 'lock', touch: false, push: 0, rate, cues, ...more };
      };

      // The boss starts to charge: whatever the hero was attacking with is broken off there and then.
      if (moment === 'parry' && queue.length > 0 && queue[0] !== ROAR) queue = [];

      if (queue.length > 0) {
        const b = queue[0];
        at += b.lock ? (unwanted ? b.ms : dt - held) : step;
        const u = clamp(at / b.ms);
        if (b.hit !== undefined && !hitDone && u >= b.hit) {
          hitDone = true;
          cues.push(b.cue ?? 'clash');
          if (b.cue !== 'shove' && b.cue !== 'slam') bounce = 1;
          if (b.cue === 'lock') hold = IMPACT_HOLD_MS;
          else if (b.pair && !unwanted) hold = BLOW_HOLD_MS;
        }
        const was = { ...pos };
        const h = travel(b, 'hero', from.hero, b.to[0], u);
        const o = travel(b, 'boss', from.boss, b.to[1], u);
        const frameOf = (act: DuelAct, side: Side, gone: number): DuelFrame => {
          if (act === 'step' || act === 'guard') {
            // The feet go as far as the body does, and stand when it stands.
            feet[side] += gone / STRIDE;
            return step > 0 && Math.abs(gone) / step > WALK_MIN ? duelFrame('step', feet[side]) : calm[side];
          }
          // Stopped by the other's weapon, a cut does not go through: it grinds on it and springs back.
          if (act === 'swing' && b.pair && b.hit && hitDone) return duelFrame('rebound', (u - b.hit) / (1 - b.hit));
          if (b.rush && b.rush !== side) return duelFrame(act, (u - 0.62) / 0.35);
          if (b.shove && b.shove !== side) return duelFrame(act, (u - LOAD * 0.8) / (1 - LOAD * 0.8));
          // Every blow and parry is drawn with the touch at 0.6, whenever in its beat it lands.
          if (b.pair && b.hit) return duelFrame(act, u < b.hit ? (u / b.hit) * 0.6 : 0.6 + ((u - b.hit) / (1 - b.hit)) * 0.4);
          return duelFrame(act, u);
        };
        let hero = frameOf(b.hero, 'hero', h - was.hero);
        let boss = frameOf(b.boss, 'boss', o - was.boss);
        let push = 0;
        if (b.lock) {
          // It goes back and forth while one side slowly gets the better of it.
          if (at <= dt) lean = 0.5;
          const won = b.lock === 'hero' ? 1 : -1;
          const goal = clamp(0.5 + won * 0.4 * smooth(u) + 0.2 * Math.sin(at / 95) + 0.14 * kick);
          lean += (goal - lean) * clamp(dt / 90);
          hero = duelFrame('lock', lean);
          boss = duelFrame('lock', 1 - lean);
          // Ground is won a step at a time: the bodies shift when the legs do.
          push = (hero.slot / (DUEL_FRAMES.lock - 1) - 0.5) * 2;
        }
        const touch = b.pair ? hitDone && u < b.hit! + GRIND : b.rush ? hitDone : b.shove ? u < LOAD : Boolean(b.lock) || b.hero === 'recoil';
        const tap = b.lock ? 0 : 0.05 * kick;
        const recoil = 0.1 * bounce;
        const out = shot(hero, boss, h, o, { settle: unwanted ? SETTLE_LOOSE : SETTLE_BEAT, pair: b.pair ?? 'lock', push, touch });
        out.heroIn += tap - recoil;
        out.bossIn += tap - recoil;
        out.gap = 1 - (out.heroIn + out.bossIn) / 2;
        if (at >= b.ms) {
          // The student has started to type: the rest of a show nobody is watching is left out.
          const drop = unwanted || (typing && SNIPPETS[previous]?.includes(b));
          queue = drop ? [] : queue.slice(1);
          at = 0;
          hitDone = false;
          from = { ...pos };
        }
        return out;
      }

      if (wantRoar && !slow && !input.bossDown && !input.bossBusy) {
        wantRoar = false;
        start([ROAR]);
        return shot(calm.hero, calm.boss, pos.hero, pos.boss);
      }
      if (!input.bossDown) cheered = false;
      if (moment !== 'notch1') embered = false;
      if (input.apart) {
        if (input.bossDown && !cheered) {
          cheered = true;
          start([beat(1400, 'taunt', 'guard', [0, 0])]);
        }
        return shot(moment === 'parry' ? dugIn(0) : calm.hero, calm.boss, 0, 0);
      }
      if (moment === 'parry') {
        const s = clamp(input.spent);
        // The distance left is the time left. Every key shakes the two weapons the same way.
        const near = 1 - 0.62 * (1 - s) ** 1.3;
        // The hero holds its own spot: all of the way is the boss's to walk.
        return shot(dugIn(s), duelFrame('loom', s), 0, 2 * near, { pair: 'loom', push: -0.4 * s, touch: s >= 0.95 });
      }
      if (moment === 'counter') return shot(loop('guard', 1150), duelFrame('open', 1), 0.7, 0.7, { pair: 'heroCut', push: 0.3 });
      if (moment === 'break') return shot(duelFrame('thrust', 0.5), loop('expose', 700), 0.6, 0.6, { pair: 'aim' });

      // A few steps or a trade of blows, then a clash, and round again.
      if (moment === 'notch1' && !typing && !embered) {
        embered = true;
        start([EMBER]);
      } else if (clashNext) {
        clashNext = false;
        start(clash(input, typing));
      } else {
        clashNext = true;
        start(typing ? watch(random(), random()) : pick(input.enraged));
      }
      return shot(calm.hero, calm.boss, pos.hero, pos.boss, { settle: SETTLE_BEAT });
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
