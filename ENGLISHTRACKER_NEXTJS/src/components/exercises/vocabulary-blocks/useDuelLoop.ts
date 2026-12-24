// Drives both fighters while no exchange plays: asks the director what happens, stands them where their weapons meet, and
// paints a pose only when it changes. It owns the two containers' transforms for as long as it runs.
import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';
import { duelWeaponLine } from '@/lib/hero-3d/registry';
import { duelFrame, type DuelFrame } from '@/lib/hero-3d/duel-3d';
import { clearOf, contactOf, type Contact, type WeaponLine } from '@/lib/hero-3d/duel-contact';
import type { WarriorArchetypeId } from './combat-engine';
import type { BossArchetypeId } from './boss-stages';
import { createFrameGuard } from './frame-guard';
import { DUEL_PAIRS, createDuel, type DuelCue, type DuelInput, type DuelPair } from './duel-director';
import { DUEL_FX, createDuelFx } from './duel-fx';
import { reportDuelTooHeavy } from './duel-setting';

/** Where the duel left the fighters, for the exchange that cuts in. */
export interface DuelHandoff {
  at: number;
  heroDx: number;
  bossDx: number;
  /** Where the weapons met, on the arena. */
  contactX: number;
  contactY: number;
  /** Where the hero stands when its thrust reaches the boss. */
  lungeDx: number;
}

export interface DuelLoopOptions {
  active: boolean;
  /** The hero is busy (gathering before its ultimate): only the boss is moved and drawn. */
  heroBusy: boolean;
  hero: { warriorId: WarriorArchetypeId | undefined; form: number };
  boss: { warriorId: WarriorArchetypeId; bossId: BossArchetypeId; glowEyes: boolean };
  keyboardOpen: boolean;
  color: string;
  mage: boolean;
  /** The facts of this moment; read every frame. */
  input: (now: number) => DuelInput;
  /** The boss is busy with an act of its own (spinning up a blow, laughing, getting up). */
  bossBusy: () => boolean;
  drawHero: (frame: DuelFrame, now: number) => void;
  drawBoss: (now: number) => void;
  bossFrameRef: MutableRefObject<DuelFrame | null>;
  move: (el: HTMLElement, transform: string) => void;
  /** Runs a reading of the arena with the camera out of the way. */
  still?: <T>(read: () => T) => T;
  cue: (cue: DuelCue) => void;
  arenaRef: RefObject<HTMLElement>;
  heroRef: RefObject<HTMLElement>;
  bossRef: RefObject<HTMLElement>;
  heroCanvasRef: MutableRefObject<HTMLCanvasElement | null>;
  bossCanvasRef: RefObject<HTMLCanvasElement>;
  fxCanvasRef: RefObject<HTMLCanvasElement>;
}

/** Poses change at most this often: 20 a second reads as hand-drawn, and spares a phone. */
const POSE_MS = 48;
/** How fast the reach settles when other weapons are about to meet, and the ground won in a lock. */
const GLIDE_MS = 95;
const PUSH_SHARE = 0.055;
/** A body thrown forward tips over its feet, one braking tips back: degrees per px/ms, and the most it ever tips. */
const TILT = 13;
const TILT_MAX = 7;
/** From the boss's middle to the front of its chest, as a share of its picture. */
const CHEST = 0.1;
/** Touching weapons are brought onto one point: how fast that is let go again, and the most a body is raised for it. */
const PIN_OFF_MS = 110;
const PIN_RAISE = 0.05;
/** On guard they keep out of the other's reach, so no blade hangs through a body: how fast that room is made and given up. */
const ROOM_MS = 110;
const ROOM_SHARE = 0.94;
const onGuard = ({ act }: DuelFrame) => act === 'guard' || act === 'step';
/** Frames watched before saying whether the device keeps up. The first seconds are still painting poses. */
const GUARD_FRAMES = 420;
const GUARD_SKIP_MS = 6000;

export function useDuelLoop(options: DuelLoopOptions) {
  const ref = useRef(options);
  ref.current = options;
  const director = useRef<ReturnType<typeof createDuel> | null>(null);
  const fx = useRef<ReturnType<typeof createDuelFx> | null>(null);
  const handoff = useRef<DuelHandoff | null>(null);
  const strikes = useRef(0);
  director.current ??= createDuel();
  fx.current ??= createDuelFx();
  const { active, hero, boss, keyboardOpen } = options;

  useEffect(() => {
    if (!active) return;
    const o0 = ref.current;
    const arena = o0.arenaRef.current;
    const heroEl = o0.heroRef.current;
    const bossEl = o0.bossRef.current;
    if (!arena || !heroEl || !bossEl) return;
    const contacts = new Map<DuelPair, Contact>();
    /** Room two points need on guard, px; worked out once per size. */
    let clear = -1;
    let box: { width: number; home: number; hero: number; heroBox: { w: number; h: number; top: number }; bossBox: { w: number; h: number; top: number } } | null = null;
    /** Sizes only change with the arena's: read then, never inside the loop. */
    const measure = () => (ref.current.still ?? ((read: () => void) => read()))(readBoxes);
    const readBoxes = () => {
      const a = arena.getBoundingClientRect();
      const h = ref.current.heroCanvasRef.current?.getBoundingClientRect();
      const b = ref.current.bossCanvasRef.current?.getBoundingClientRect();
      contacts.clear();
      clear = -1;
      box = !h || !b || a.width === 0 ? null : {
        width: a.width, hero: heroEl.offsetLeft, home: bossEl.offsetLeft - heroEl.offsetLeft,
        heroBox: { w: h.width, h: h.height, top: h.top - a.top }, bossBox: { w: b.width, h: b.height, top: b.top - a.top },
      };
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(arena);
    const linesOf = (heroFrame: DuelFrame, bossFrame: DuelFrame): [WeaponLine, WeaponLine] | null => {
      const o = ref.current;
      const h = duelWeaponLine({ warriorId: o.hero.warriorId, form: o.hero.form, duelFrame: heroFrame });
      const b = duelWeaponLine({ warriorId: o.boss.warriorId, form: 4, bossId: o.boss.bossId, glowEyes: o.boss.glowEyes, duelFrame: bossFrame });
      return h && b ? [h, b] : null;
    };
    const contact = (pair: DuelPair): Contact | null => {
      const known = contacts.get(pair);
      if (known || !box) return known ?? null;
      const lines = linesOf(...DUEL_PAIRS[pair]);
      if (!lines) return null;
      const found = contactOf(...lines, box.heroBox, box.bossBox);
      // Aimed at its open chest, not at its weapon: the point ends just inside the body.
      if (pair === 'aim') found.sep = Math.min(0.5, Math.max(0.2, lines[0].tip[0] - 0.5)) * box.heroBox.w + CHEST * box.bossBox.w;
      contacts.set(pair, found);
      return found;
    };

    const guard = createFrameGuard();
    let frames = 0;
    let raf = 0;
    let last = 0;
    let since = 0;
    /** How far in from its own spot a fighter stands when the weapons touch half way, px. */
    let reach = -1;
    let heroX = 0;
    let bossX = 0;
    let push = 0;
    let jolt = 0;
    /** Tip of each body over its feet, deg, and where it stood one frame ago. */
    let heroTilt = 0;
    let bossTilt = 0;
    /** What each body is moved by so that two touching weapons are on one point, px. */
    const pin = { x: 0, y: 0 };
    let room = 0;
    let was: { hero: number; boss: number } | null = null;
    let posedAt = 0;
    let bossDrawn = '';
    let from = { heroDx: 0, bossDx: 0, contactX: 0, contactY: 0, lungeDx: 0 };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last === 0 ? 16 : Math.min(100, now - last);
      if (since === 0) since = now;
      if (last > 0 && now - last < 1000 && now - since > GUARD_SKIP_MS) {
        guard.push(now - last);
        if (++frames >= GUARD_FRAMES) {
          frames = 0;
          // Twice in a row: once may be another tab, or the browser busy with the page.
          strikes.current = guard.endExchange() === 'demote' ? strikes.current + 1 : 0;
          if (strikes.current >= 2) reportDuelTooHeavy();
        }
      }
      last = now;
      const o = ref.current;
      if (!box) { measure(); return; }
      const bossBusy = o.bossBusy();
      const input = o.input(now);
      const shot = director.current!.tick(now, { ...input, bossBusy, heroBusy: o.heroBusy, apart: input.apart || bossBusy || o.heroBusy });
      const met = contact(shot.pair);
      if (!met) return;
      const glide = 1 - Math.exp(-dt / GLIDE_MS);
      const settle = 1 - Math.exp(-dt / shot.settle);
      const goal = (box.home - met.sep) / 2;
      reach = reach < 0 ? goal : reach + (goal - reach) * glide;
      heroX += (shot.heroIn * reach - heroX) * settle;
      bossX += (shot.bossIn * reach - bossX) * settle;
      push += (shot.push * PUSH_SHARE * box.width - push) * glide;
      jolt = Math.max(0, jolt - dt / 110);
      // Arms straining against each other never keep quite still.
      const strain = shot.hero.act === 'lock' ? 0.7 * Math.sin(now / 17) : 0;
      const touching = shot.touch && !o.heroBusy && !bossBusy;
      // Two weapons on each other shake as one.
      const shake = jolt * 1.6 * Math.sin(now / 9) + strain;
      const bossShake = touching ? shake : -shake;
      let heroDx = o.heroBusy ? 0 : heroX + push;
      let bossDx = push - bossX;
      if (clear < 0) {
        const lines = linesOf(duelFrame('guard', 0), duelFrame('guard', 0));
        clear = lines ? Math.min(box.home, clearOf(...lines, box.heroBox, box.bossBox) * ROOM_SHARE) : 0;
      }
      room += ((onGuard(shot.hero) && onGuard(shot.boss) && !o.heroBusy && !bossBusy ? 1 : 0) - room) * (1 - Math.exp(-dt / ROOM_MS));
      const crowded = Math.max(0, clear - (box.home + bossDx - heroDx)) * room / 2;
      heroDx -= crowded;
      bossDx += crowded;
      // Weight: they lean into a rush and rock back when it stops; whoever takes a blow is knocked back on its heels.
      const ease = 1 - Math.exp(-dt / 70);
      const tipped = (v: number) => Math.max(-TILT_MAX, Math.min(TILT_MAX, v * TILT));
      heroTilt += (tipped(was ? (heroDx - was.hero) / dt : 0) - (shot.hero.act === 'block' ? 5 * jolt : 0) - heroTilt) * ease;
      bossTilt += (tipped(was ? (bossDx - was.boss) / dt : 0) + (shot.boss.act === 'block' ? 5 * jolt : 0) - bossTilt) * ease;
      was = { hero: heroDx, boss: bossDx };
      const sx = 1 + 0.035 * jolt, sy = 1 - 0.05 * jolt;
      const lines = touching ? linesOf(shot.hero, shot.boss) : null;
      const here = lines ? contactOf(...lines, box.heroBox, box.bossBox, { deg: heroTilt, sx, sy }, { deg: bossTilt, sx, sy }) : null;
      if (here) {
        // Half of what is missing each: the two spots end up on one point, whatever the bodies are doing.
        const most = PIN_RAISE * box.heroBox.h;
        pin.x = (box.home + bossDx - heroDx - here.sep) / 2;
        pin.y = Math.max(-most, Math.min(most, here.drop / 2));
      } else {
        const off = Math.exp(-dt / PIN_OFF_MS);
        pin.x *= off;
        pin.y *= off;
      }
      if (!o.heroBusy) heroDx += pin.x;
      bossDx -= pin.x;
      const squash = ` scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      if (!o.heroBusy) o.move(heroEl, `translate3d(${(heroDx + shake).toFixed(2)}px, ${pin.y.toFixed(2)}px, 0) rotate(${heroTilt.toFixed(2)}deg)${squash}`);
      o.move(bossEl, `translate3d(${(bossDx + bossShake).toFixed(2)}px, ${(-pin.y).toFixed(2)}px, 0) rotate(${bossTilt.toFixed(2)}deg)${squash}`);
      from = { heroDx, bossDx, contactX: box.hero + heroDx + (here ?? met).x, contactY: (here ?? met).y, lungeDx: Math.max(heroDx, box.home + bossDx - (contact('aim') ?? met).sep) };

      // Poses change in steps, but never in the middle of a touch: what is on screen is what was brought together.
      if (now - posedAt >= POSE_MS || touching) {
        posedAt = now;
        // drawHero skips a pose that is already on screen, unless its embers are burning.
        if (!o.heroBusy) o.drawHero(shot.hero, now);
        const bossKey = bossBusy ? '' : `${shot.boss.act}:${shot.boss.slot}`;
        o.bossFrameRef.current = bossBusy ? null : shot.boss;
        if (bossKey !== bossDrawn || bossBusy) { o.drawBoss(now); bossDrawn = bossKey; }
      }

      for (const cue of shot.cues) {
        if (cue === 'key' && shot.gap > 0.25) continue;
        jolt = 1;
        // Whoever is thrown off kicks up the floor.
        const thrown = shot.hero.act === 'shoved' ? { x: box.hero + heroDx, y: box.heroBox.top + box.heroBox.h * 0.92 } : { x: bossEl.offsetLeft + bossDx, y: box.bossBox.top + box.bossBox.h * 0.92 };
        const at = cue === 'shove' ? thrown : cue === 'slam' ? { x: bossEl.offsetLeft + bossDx - box.bossBox.w * 0.15, y: box.bossBox.top + box.bossBox.h * 0.9 } : { x: from.contactX, y: from.contactY };
        placeFx(o, at.x, at.y);
        fx.current!.add(cue === 'slam' ? 'dust' : cue === 'shove' ? 'skid' : cue, now, o.color);
        if (o.mage && cue !== 'slam' && cue !== 'shove' && cue !== 'key') fx.current!.add('shield', now, o.color);
        o.cue(cue);
      }
      const ctx = o.fxCanvasRef.current?.getContext('2d');
      if (ctx) fx.current!.draw(ctx, now);
    };
    raf = requestAnimationFrame(tick);
    const bossFrameRef = o0.bossFrameRef;
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      bossFrameRef.current = null;
      handoff.current = last === 0 ? null : { at: performance.now(), ...from };
      ref.current.move(heroEl, 'translate3d(0px, 0px, 0)');
      ref.current.move(bossEl, 'translate3d(0px, 0px, 0)');
    };
  }, [active, hero.warriorId, hero.form, boss.bossId, boss.glowEyes, keyboardOpen]);

  return { director, fx, handoff };
}

/** Centres the effects canvas on a point of the arena. */
export function placeFx(o: Pick<DuelLoopOptions, 'fxCanvasRef' | 'move'>, x: number, y: number) {
  const el = o.fxCanvasRef.current;
  if (el) o.move(el, `translate3d(${Math.round(x - DUEL_FX.w / 2)}px, ${Math.round(y - DUEL_FX.h / 2)}px, 0)`);
}
