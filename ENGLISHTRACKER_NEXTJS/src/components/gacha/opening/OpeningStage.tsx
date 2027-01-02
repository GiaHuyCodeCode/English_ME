'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { FastForward } from 'lucide-react';
import { useScrollLock } from '@/lib/use-scroll-lock';
import type { BagKind, OpenResult } from '@/lib/gacha/api';
import { buildBeats, type FactMode } from '@/lib/gacha/facts';
import { RANKS } from '@/lib/gacha/rank';
import { HERO_PALETTE } from '@/components/exercises/vocabulary-blocks/hero-palettes';
import { heroRamp } from '@/components/exercises/vocabulary-blocks/pixel-fx-layer';
import { createPixelFxClient, type PixelFxClient } from '@/components/exercises/vocabulary-blocks/pixel-fx-client';
import { PFX } from '@/components/exercises/vocabulary-blocks/pixel-fx-catalog';
import { preloadHeroSprite } from '../HeroSprite';
import { HeroStage3D } from '../HeroStage3D';
import { PixelChest, CHEST_LOOK } from '../PixelChest';
import { MAX_ZOOM, StageSet, Tunnel } from './Scenes';
import { HeroBackdrop } from './HeroBackdrop';
import { sceneFor } from './scene';
import { FEET, heroPlacement } from './hero-placement';
import { heroEntry } from '../HeroCard';
import { LID_POP_AT, playBeat, playLidPop } from './audio';
import { MpSurge } from './MpSurge';
import { StarUpCeremony } from './StarUpCeremony';
import { SpinCard } from './SpinCard';
import { FACTION_ICON } from '../FactionCrest';
import { FactStageHud } from './FactStageHud';
import { formLabel } from '@/lib/gacha/forms';
import { companionFx, pityCue } from './cues';
import { HERO_WEAPON_FORGE } from '@/lib/weapon-forge';
import {
  buildOpeningWarmList,
  canFastForward,
  factStageFxPlan,
  factTheme,
  onAccent,
  openingAriaLabel,
  resolveStageTone,
  seriesPosters,
} from './fact-stage';
import {
  buildTimeline,
  tearDurationFor,
  timelineEnd,
  TEAR_AUTO_SECONDS,
  type BeatKind,
  type TimelineStep,
} from './timeline';
import styles from './OpeningStage.module.css';

const HIT_STOP_MS = 90;
const HOLD_THRESHOLD_MS = 120;
const FALLBACK: readonly [string, string, string] = ['#1d2a12', '#f2678e', '#ffe3ea'];

export function openingPalette(heroId: string): readonly [string, string, string] {
  return HERO_PALETTE[heroId] ?? FALLBACK;
}

/** The step the clock is inside, ignoring the light leak that overlaps the tear. */
export function activeStep(steps: readonly TimelineStep[], t: number): TimelineStep | null {
  let found: TimelineStep | null = null;
  for (const s of steps) if (s.kind !== 'leak' && t >= s.at && t < s.at + s.dur) found = s;
  return found;
}

interface Props {
  result: OpenResult;
  factMode: FactMode;
  /** Pity counter before this bag, for the gold glow (bag 4) and the pity scene (bag 5). */
  pityBefore?: number;
  /** Which chest was opened; a scene resumed after a reload falls back to the regular chest. */
  bagKind?: BagKind;
  /** Called once the scene has played to its end and the student taps through to the chest. */
  onDone: () => void;
  /** How many more chests wait after this one; above 0 the scene offers "Bỏ qua tất cả". */
  queueLeft?: number;
  /** The student chose to skip every remaining scene: this one goes straight to its stage. */
  autoSkip?: boolean;
  onSkipAll?: () => void;
  /** Heroes the student already owns and has seen; the series room shows no other. */
  ownedIds?: ReadonlySet<string>;
}

const NONE_OWNED: ReadonlySet<string> = new Set();

export function OpeningStage({ result, factMode, pityBefore = 0, bagKind = 'THUONG', onDone, queueLeft = 0, autoSkip = false, onSkipAll, ownedIds = NONE_OWNED }: Props) {
  const hero = heroEntry(result.heroId);
  const pityHit = result.legendary && pityBefore >= 9 && result.pityAfter === 0;
  const cue = pityCue(pityBefore, pityHit);
  const steps = useMemo(
    () => buildTimeline({ legendary: result.legendary, isNew: result.isNew, starBefore: result.starBefore, starAfter: result.starAfter, pityHit }),
    [result, pityHit],
  );
  const end = useMemo(() => timelineEnd(steps), [steps]);
  const beats = useMemo(() => (hero ? buildBeats(hero, factMode) : []), [hero, factMode]);
  const fxPlan = useMemo(() => (hero ? factStageFxPlan(hero) : null), [hero]);
  const [dark, main, hot] = openingPalette(result.heroId);

  const [view, setView] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const read = () => setView({ w: window.innerWidth, h: window.innerHeight });
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  const place = heroPlacement(view.w, view.h);
  const footY = (view.h * place.foot) / 100;
  const heroY = footY - 24 * FEET * place.scale;
  const fxScale = Math.max(3, Math.round(Math.min(view.w / 320, view.h / 180)));
  // Confetti settles on the hero's own floor. Fireworks hang 82 art pixels above the floor they are given (pixel-fx-layer),
  // so theirs is chosen to put them a quarter of the way down the screen, above the hero.
  const skyFloorY = view.h * 0.25 + 82 * fxScale;

  const [phase, setPhase] = useState<'bag' | 'play' | 'done'>('bag');
  const [held, setHeld] = useState(0); // 0..1 of the auto-tear window
  const [t, setT] = useState(0);
  const [fastForward, setFastForward] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const fxHost = useRef<HTMLDivElement>(null);
  const fx = useRef<PixelFxClient | null>(null);
  const lastBeat = useRef<string>('');
  const frozenUntil = useRef(0);
  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true);
  const pressing = useRef(false);
  const pressStart = useRef<number | null>(null);
  const startX = useRef(0);

  const speed = fastForward ? 2.5 : 1;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const holdEligible = useRef(false);
  const holdTimer = useRef<number | null>(null);
  const phaseRef = useRef<'bag' | 'play' | 'done'>(phase);
  phaseRef.current = phase;

  // The scene owns the whole screen: the page behind must not scroll, and a portal keeps it clear of any transformed ancestor.
  useScrollLock(true);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const cancelHold = useCallback(() => {
    if (holdTimer.current != null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    holdEligible.current = false;
    setFastForward(false);
  }, []);

  const startHold = useCallback(() => {
    if (holdTimer.current != null) window.clearTimeout(holdTimer.current);
    holdEligible.current = true;
    holdTimer.current = window.setTimeout(() => {
      holdTimer.current = null;
      if (holdEligible.current) setFastForward(true);
    }, HOLD_THRESHOLD_MS);
  }, []);

  const skip = useCallback(() => {
    cancelHold();
    setT(end);
    setPhase('done');
  }, [cancelHold, end]);

  // "Bỏ qua tất cả": every chest after the first lands directly on its stage.
  useEffect(() => {
    if (autoSkip) skip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSkip]);

  const tear = useCallback(() => {
    pressing.current = false;
    pressStart.current = null;
    setPhase((p) => (p === 'bag' ? 'play' : p));
  }, []);

  // Clock: waits for the tear, then walks the timeline. Hit-stop freezes it for a few frames.
  useEffect(() => {
    let raf = 0;
    let prev = performance.now();
    let clock = 0;
    let waited = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const frozen = now < frozenUntil.current;
      const activeSpeed = phaseRef.current === 'play' ? speedRef.current : 1;
      if (phase === 'bag') {
        waited += dt;
        const held01 = pressing.current && pressStart.current != null ? Math.min(1, (now - pressStart.current) / 1000 / 1) : 0;
        setHeld(Math.max(held01, Math.min(1, waited / TEAR_AUTO_SECONDS)));
        if (held01 >= 1 || waited >= TEAR_AUTO_SECONDS) tear();
      } else if (phase === 'play' && !frozen) {
        clock += dt * activeSpeed;
        setT(clock);
        if (clock >= end) setPhase('done');
      }
      const host = fxHost.current;
      if (host && fx.current) {
        fx.current.frame(host.clientWidth, host.clientHeight, fxScale, frozen ? 0 : dt * activeSpeed, frozen, now);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, end, tear, fxScale]);

  useEffect(() => {
    if (!mounted || !hero || !fxHost.current) return;
    fx.current = createPixelFxClient(fxHost.current);
    // Warm base effects + at most 2 fact-phase PFX (BR-004), plus companion if legendary.
    const companionRaw = HERO_WEAPON_FORGE[result.heroId as keyof typeof HERO_WEAPON_FORGE]?.form4Companion ?? '';
    const companion = result.legendary ? companionFx(companionRaw, new Set(Object.keys(PFX))) : undefined;
    fx.current.warm(buildOpeningWarmList(result.heroId, result.legendary, companion));
    return () => { fx.current?.dispose(); fx.current = null; };
  }, [mounted, hero, result.heroId, result.legendary]);

  const form = Math.min(4, result.starAfter) as number;

  // Preload both spin artwork and the eager chibi sprite so Fact 3 silhouette and flip render immediately.
  useEffect(() => {
    const img = new Image();
    img.src = `/heroes/art/${result.heroId}.webp`;
    preloadHeroSprite(result.heroId, form);
    // The last room hangs the series mates on its wall: draw them one at a time while the chest is still closed.
    const mates = hero ? seriesPosters(hero, ownedIds).owned : [];
    const timers = mates.map((h, i) => window.setTimeout(() => preloadHeroSprite(h.id, 1), 400 + i * 250));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [result.heroId, form, hero, ownedIds]);

  const step = phase === 'play' ? activeStep(steps, t) : null;
  const stepKindRef = useRef<BeatKind | null>(step?.kind ?? null);
  stepKindRef.current = step?.kind ?? null;

  const fastForwardAllowed = canFastForward(phase, step?.kind ?? null);
  useEffect(() => {
    if (!fastForwardAllowed) cancelHold();
  }, [fastForwardAllowed, cancelHold]);

  // Global keyboard Space hold-to-2.5x + blur/visibility safety resets.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      if (e.target instanceof HTMLElement && e.target.closest('button, a, input, select, textarea')) return;
      if (!canFastForward(phaseRef.current, stepKindRef.current)) return;
      e.preventDefault();
      startHold();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') cancelHold();
    };
    const onVisibility = () => {
      if (document.hidden) cancelHold();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', cancelHold);
    window.addEventListener('pointercancel', cancelHold);
    window.addEventListener('blur', cancelHold);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', cancelHold);
      window.removeEventListener('pointercancel', cancelHold);
      window.removeEventListener('blur', cancelHold);
      document.removeEventListener('visibilitychange', onVisibility);
      cancelHold();
    };
  }, [startHold, cancelHold]);

  const lidPopped = step?.kind === 'tear' && t - step.at > LID_POP_AT;
  useEffect(() => { if (lidPopped) playLidPop(reduced.current); }, [lidPopped]);
  const stepKey = step ? `${step.kind}:${step.factIndex ?? ''}` : phase;

  // Keep CSS Web Animations playbackRate synced with Hold-to-2.5x across beat transitions.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof el.getAnimations !== 'function') return;
    for (const anim of el.getAnimations({ subtree: true })) {
      try {
        anim.playbackRate = speed;
      } catch {
        // Ignore animations that disallow playbackRate adjustments
      }
    }
  }, [speed, stepKey, phase]);

  // Each new beat: hit-stop, sparks, fact-stage PFX, buzz.
  useEffect(() => {
    if (!step || lastBeat.current === stepKey) return;
    lastBeat.current = stepKey;
    const host = fxHost.current;
    const now = performance.now();
    const beatTone = resolveStageTone({
      kind: step.kind,
      factIndex: step.factIndex,
      legendary: result.legendary,
      pityHit,
    });
    const room = step.kind === 'fact' && hero ? factTheme(hero, step.factIndex ?? 0, beatTone, [dark, main, hot]) : null;
    const fxPalette: [string, string, string] = room
      ? [room.plate, room.frame, '#ffffff']
      : beatTone === 'gold' ? ['#4a3200', '#ffd24a', '#fff3b0'] : [dark, main, hot];

    if (step.kind === 'fact' || step.kind === 'flip') {
      if (!reduced.current) {
        frozenUntil.current = now + HIT_STOP_MS / speedRef.current;
        if (host && fx.current) {
          const w = host.clientWidth;
          const h = host.clientHeight;
          if (step.kind === 'fact' && fxPlan) {
            // Fire and smoke burst out of the corridor walls on either side of the doorway, between facts.
            const burst = fxPlan.weaponFx;
            fx.current.spawn(PFX[burst], { x: w * 0.1, y: h * 0.6, floorY: h * 0.86, scale: fxScale, seed: 21 + (step.factIndex ?? 0), palette: fxPalette }, now);
            fx.current.spawn(PFX[burst], { x: w * 0.9, y: h * 0.6, floorY: h * 0.86, scale: fxScale, seed: 31 + (step.factIndex ?? 0), palette: fxPalette }, now);
          } else if (step.kind === 'flip') {
            fx.current.spawn(PFX.hitSpark, { x: w / 2, y: heroY, floorY: h * 0.8, scale: fxScale, seed: (step.factIndex ?? 0) + 7, palette: fxPalette }, now);
          }
        }
      }
    }
    if ((step.kind === 'flip' || step.kind === 'banner') && host && fx.current && !reduced.current) {
      // hx/hy pin the "screen" and "hero" anchors to the middle; left unset they sit a hand's width to the left.
      const midX = host.clientWidth / 2;
      const at = { x: midX, y: heroY, hx: midX, hy: heroY, floorY: footY, scale: fxScale, seed: 3, palette: heroRamp([main, hot, hot], result.heroId) };
      // The two bursts stand a fifth of the screen width either side of the middle (offsets are in art pixels).
      const spread = Math.round((host.clientWidth / fxScale) * 0.2);
      if (step.kind === 'flip') fx.current.cue({ fx: 'confetti', at: 'screen', palette: 'gold', layer: 'front' }, at, now, 3);
      else {
        fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: -spread, palette: 'fire', layer: 'front' }, { ...at, floorY: skyFloorY }, now, 1.6);
        fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: spread, palette: 'gold', layer: 'front' }, { ...at, floorY: skyFloorY, seed: 9 }, now + 400, 1.6);
      }
    }
    if (step.kind === 'finale' && host && fx.current && !reduced.current) {
      const midX = host.clientWidth / 2;
      const at = { x: midX, y: heroY, hx: midX, hy: heroY, floorY: footY, scale: fxScale, seed: 21, palette: heroRamp([main, hot, hot], result.heroId) };
      const spread = Math.round((host.clientWidth / fxScale) * 0.22);
      fx.current.cue({ fx: 'confetti', at: 'screen', palette: 'gold', layer: 'front' }, at, now, 3);
      fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: -spread, palette: 'gold', layer: 'front' }, { ...at, floorY: skyFloorY }, now + 200, 1.6);
      fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: spread, palette: 'fire', layer: 'front' }, { ...at, floorY: skyFloorY, seed: 5 }, now + 900, 1.6);
      fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: 0, palette: 'gold', layer: 'front' }, { ...at, floorY: skyFloorY, seed: 13 }, now + 1700, 1.8);
    }
    if (step.kind === 'legendaryExtra' && step.at > 0 && host && fx.current && !reduced.current) {
      const key = companionFx(HERO_WEAPON_FORGE[result.heroId as keyof typeof HERO_WEAPON_FORGE]?.form4Companion ?? '', new Set(Object.keys(PFX)));
      const mod = (PFX as unknown as Record<string, Parameters<PixelFxClient['spawn']>[0]>)[key];
      fx.current.spawn(mod, { x: host.clientWidth / 2, y: host.clientHeight * 0.46, floorY: host.clientHeight * 0.8, scale: fxScale, seed: 11, palette: fxPalette }, now);
    }
    playBeat(
      step.kind,
      step.factIndex ?? 0,
      reduced.current,
      step.kind === 'cardSpin'
        ? { dur: step.dur, legendary: result.legendary }
        : step.kind === 'fact'
          ? { fakeoutGold: step.factIndex === 2 && result.legendary && !pityHit }
          : undefined,
    );
  }, [step, stepKey, dark, main, hot, result.heroId, result.legendary, pityHit, fxScale, fxPlan, heroY, footY, skyFloorY]);

  if (!hero || !mounted) return null;

  const onDown = (e: React.PointerEvent) => {
    if (phaseRef.current === 'bag') {
      pressing.current = true;
      pressStart.current = performance.now();
      startX.current = e.clientX;
    } else if (canFastForward(phaseRef.current, stepKindRef.current)) {
      startHold();
    }
  };
  const onMove = (e: React.PointerEvent) => {
    if (phaseRef.current === 'bag' && pressing.current && Math.abs(e.clientX - startX.current) > 70) tear();
  };
  const onUp = () => {
    pressing.current = false;
    pressStart.current = null;
    cancelHold();
  };

  const fact = step?.kind === 'fact' && step.factIndex != null ? beats[step.factIndex] : null;
  const kind = step?.kind;
  // `toChest` stays on the stage: dropping back to the corridor for 0.4s and rebuilding the stage is what made the end stutter.
  const onStage = phase === 'done' || kind === 'flip' || kind === 'banner' || kind === 'mpSurge' || kind === 'starUp' || kind === 'finale' || kind === 'toChest';
  const showHero = kind !== 'starUp' && onStage;
  const showBanner = kind === 'banner' || kind === 'mpSurge' || kind === 'finale' || kind === 'toChest' || phase === 'done';
  const finaleOn = kind === 'finale' || kind === 'toChest' || phase === 'done';
  const rank = RANKS[hero.rank];
  const Emblem = FACTION_ICON[hero.school];
  const factIndex = step?.factIndex ?? 0;
  const tone = resolveStageTone({
    kind: kind ?? (phase === 'bag' ? 'bag' : 'finale'),
    factIndex,
    legendary: result.legendary,
    pityHit,
  });

  const tearDur = tearDurationFor(result.isNew);
  const factDur = step?.kind === 'fact' ? step.dur : 2.2;
  const style = {
    '--accent': main,
    '--on-accent': onAccent(main),
    '--hot': hot,
    '--tear-dur': `${tearDur}s`,
    '--fact-dur': `${factDur}s`,
    '--hero-foot': `${place.foot}%`,
    // Where the hero's body is centred (its feet sit on the slot line): the aura and the shockwave centre here.
    '--hero-cy': `${Math.round(heroY)}px`,
  } as CSSProperties;

  // The corridor wears the chest's colours until fakeout/pity gold takes over: the hero stays a surprise until the flip.
  const look = CHEST_LOOK[bagKind] ?? CHEST_LOOK.THUONG;
  // Each fact is a room with its own colours, and the corridor in front of it takes them on.
  const room = kind === 'fact' ? factTheme(hero, factIndex, tone, [dark, main, hot]) : null;
  const gold = tone === 'gold' && phase !== 'bag';
  const neon = room?.frame ?? (gold ? '#ffd24a' : look.neon);
  // The last room is dark, so its walls take the hero's warm colour instead of the plate's.
  const wallTone = room ? (factIndex === 3 ? (gold ? '#b8860b' : hot) : room.plate) : gold ? '#b8860b' : look.wall;
  const zoomNow = 1.3 + held * 0.4;
  const camStyle: CSSProperties | undefined = phase === 'bag' ? { transform: `scale(${zoomNow})` } : undefined;
  const doorStyle: CSSProperties | undefined = phase === 'bag' ? { transform: `scale(${zoomNow / MAX_ZOOM})` } : undefined;
  const camClass = kind === 'tear'
    ? styles.camTear
    : kind === 'fact'
      ? (factIndex % 2 === 0 ? styles.camFact : styles.camFactAlt)
      : phase === 'bag'
        ? styles.camIdle
        : '';
  const doorClass = kind === 'tear'
    ? styles.dTear
    : kind === 'fact'
      ? (factIndex % 2 === 0 ? styles.dFact : styles.dFactAlt)
      : phase === 'bag'
        ? styles.dIdle
        : '';

  const items = beats.map((b, i) => (
    <div key={b.kind} className={styles.item} style={{ '--i': i } as CSSProperties}>
      <div className={styles.itemLabel}><span>{b.label.en}</span>{b.label.vi && <span className={styles.itemLabelVi}>{b.label.vi}</span>}</div>
      <div className={styles.itemValue}>{b.value.en}</div>
      {b.value.vi && <div className={styles.itemVi}>{b.value.vi}</div>}
      {b.note && <div className={styles.itemNote}>{b.note.en}{b.note.vi ? ` · ${b.note.vi}` : ''}</div>}
    </div>
  ));

  return createPortal(
    <div
      ref={stageRef}
      className={`${styles.stage} ${place.split ? styles.split : ''}`}
      style={style}
      role="dialog"
      aria-modal="true"
      aria-label={openingAriaLabel(hero.name, onStage)}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {onStage ? (
        <StageSet accent={main} hot={hot} dark={dark} scene={sceneFor(result.heroId, hero.school)} backdrop={<HeroBackdrop heroId={result.heroId} />} board={showBanner ? (
          <div className={styles.items}>{items}</div>
        ) : undefined} />
      ) : (
        <Tunnel
          neon={neon}
          wall={wallTone}
          rays={kind === 'fact' && factIndex >= 1}
          camClass={camClass}
          camStyle={camStyle}
          doorClass={doorClass}
          doorStyle={doorStyle}
        >
          {phase === 'bag' && (
            <div className={`${styles.doorBag} ${held > 0.05 && pressing.current ? styles.bagHeld : styles.bagIdle} ${cue !== 'none' ? styles.gold : ''}`} style={{ '--glow': look.neon } as CSSProperties}>
              <PixelChest kind={bagKind} lift={held * 0.25} className={styles.bagArt} />
            </div>
          )}
          {fact && step?.kind === 'fact' && (
            <FactStageHud
              hero={hero}
              fact={fact}
              factIndex={factIndex}
              tone={tone}
              theme={room!}
              palette={[dark, main, hot]}
              speed={speed}
              isNew={result.isNew}
              reducedMotion={reduced.current}
              beatElapsed={Math.max(0, t - step.at)}
              ownedIds={ownedIds}
            />
          )}
          {kind === 'tear' && (
            <>
              <div className={`${styles.doorBag} ${styles.bagTear}`}><PixelChest kind={bagKind} lift={step && t - step.at > LID_POP_AT ? 1 : 0.25} className={styles.bagArt} /></div>
              <div className={styles.leak} />
            </>
          )}
        </Tunnel>
      )}


      {kind === 'cardSpin' && step && (
        <SpinCard hero={hero} local={Math.max(0, t - step.at)} dur={step.dur} legendary={result.legendary} reducedMotion={reduced.current} />
      )}
      <div className={styles.fx} ref={fxHost} />
      {kind === 'legendaryExtra' && <div className={styles.dark} />}
      {pityHit && kind === 'flip' && <div className={styles.aura} />}
      {(kind === 'tear' || kind === 'fact' || kind === 'flip') && <div key={`w${stepKey}`} className={`${styles.whiteout} ${kind === 'flip' ? styles.whiteSlow : ''}`} />}
      {kind === 'tear' && <div className={styles.whiteEnd} />}
      {showHero && (
        <div className={styles.heroSlot}>
          <div className={kind === 'flip' ? styles.flip : ''}>
            {/* The box keeps the sprite's 64 x 48 frame; the wider 3D canvas hangs round it so its feet stand on the same line. */}
            <div className={styles.dancer} style={{ width: 64 * place.scale, height: 48 * place.scale }}>
              <HeroStage3D heroId={result.heroId} form={form} mode="dance" floor={main} label={`${hero.name} đang nhảy`} />
            </div>
          </div>
        </div>
      )}
      {kind === 'starUp' && <StarUpCeremony heroId={result.heroId} from={result.starBefore} to={result.starAfter} name={hero.name} scale={place.scale} />}
      {kind === 'flip' && <div className={styles.shock} />}
      <div className={`${styles.lower} ${showBanner || kind === 'starUp' ? styles.reveal : ''}`} aria-live="polite">
        {phase === 'bag' && (
          <>
            <div className={styles.ring} style={{ '--p': `${Math.round(held * 100)}%` } as CSSProperties}><i /></div>
            <div className={styles.hint}>{cue === 'glow' ? 'Rương này sắp có hero mới' : 'Giữ hoặc vuốt để mở rương'}</div>
          </>
        )}
        {kind === 'fact' && (
          <div className={styles.pips} aria-hidden>
            {[0, 1, 2, 3].map((i) => <span key={i} className={`${styles.pip} ${i <= factIndex ? styles.pipOn : ''}`} />)}
          </div>
        )}
        {showBanner && (
          <>
            <div className={styles.title}>
              {result.isNew && <span className={styles.new}>New</span>}
              <div className={styles.name}>{hero.name}</div>
              <div className={styles.stars} aria-label={formLabel(result.starAfter)}>{formLabel(result.starAfter)}</div>
              {/* Rank, style and series are already on the board; only Huyền Thoại earns a second mention. Laid out before the finale so nothing jumps. */}
              {hero.rank === 'huyen_thoai' && (
                <div className={`${styles.finale} ${finaleOn ? styles.finaleOn : ''}`} data-rank={hero.rank}>
                  <span className={styles.tierBadge}><Emblem aria-hidden="true" size="1.2em" strokeWidth={2.5} /> {rank.en}</span>
                </div>
              )}
              {!result.isNew && (kind === 'mpSurge' || finaleOn) && <MpSurge gained={result.mpGained} />}
            </div>
          </>
        )}
        {kind === 'legendaryExtra' && (
          <>
            <div className={styles.aura} />
            <div className={styles.legend}>Legendary</div>
          </>
        )}
        {kind === 'starUp' && (
          <div className={styles.title}>
            <div className={styles.name}>{hero.name}</div>
            <div className={styles.stars} aria-label={`Lên ${formLabel(result.starAfter)}`}>{formLabel(result.starAfter)}</div>
            <div className={styles.hint}>Lên hình thái mới</div>
          </div>
        )}
        {showBanner && (
          <button
            type="button"
            className={styles.go}
            onClick={onDone}
            onPointerDown={(e) => e.stopPropagation()}
            autoFocus={phase === 'done'}
            disabled={phase !== 'done'}
            style={{ visibility: phase === 'done' ? 'visible' : 'hidden' }}
          >
            {queueLeft > 0 ? `Hero tiếp theo (còn ${queueLeft})` : 'Vào rương'}
          </button>
        )}
      </div>
      {fastForward && (
        <div className={styles.speedBadge} aria-hidden="true">
          <FastForward size={14} />
          <span>2.5x</span>
        </div>
      )}
      {phase !== 'done' && (
        <div className={styles.skipRow}>
          {queueLeft > 0 && onSkipAll && (
            <button type="button" className={styles.skip} onClick={() => { onSkipAll(); skip(); }} onPointerDown={(e) => e.stopPropagation()}>Bỏ qua tất cả</button>
          )}
          <button type="button" className={styles.skip} onClick={skip} onPointerDown={(e) => e.stopPropagation()}>Bỏ qua</button>
        </div>
      )}
    </div>,
    document.body,
  );
}
