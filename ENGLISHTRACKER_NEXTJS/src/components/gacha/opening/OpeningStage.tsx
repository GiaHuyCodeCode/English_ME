'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useScrollLock } from '@/lib/use-scroll-lock';
import type { OpenResult } from '@/lib/gacha/api';
import { buildBeats, type FactMode } from '@/lib/gacha/facts';
import { RANKS } from '@/lib/gacha/rank';
import { HERO_PALETTE } from '@/components/exercises/vocabulary-blocks/hero-palettes';
import { heroRamp } from '@/components/exercises/vocabulary-blocks/pixel-fx-layer';
import { createPixelFxClient, type PixelFxClient } from '@/components/exercises/vocabulary-blocks/pixel-fx-client';
import { PFX } from '@/components/exercises/vocabulary-blocks/pixel-fx-catalog';
import { HeroSprite } from '../HeroSprite';
import type { BagKind } from '@/lib/gacha/api';
import { PixelChest, CHEST_LOOK } from '../PixelChest';
import { MAX_ZOOM, StageSet, Tunnel } from './Scenes';
import { HeroBackdrop } from './HeroBackdrop';
import { sceneFor } from './scene';
import { heroEntry } from '../HeroCard';
import { LID_POP_AT, playBeat, playLidPop } from './audio';
import { MpSurge } from './MpSurge';
import { StarUpCeremony } from './StarUpCeremony';
import { SpinCard } from './SpinCard';
import { formLabel } from '@/lib/gacha/forms';
import { companionFx, pityCue } from './cues';
import { HERO_WEAPON_FORGE } from '@/lib/weapon-forge';
import { buildTimeline, timelineEnd, TEAR_AUTO_SECONDS, type TimelineStep } from './timeline';
import styles from './OpeningStage.module.css';

const HIT_STOP_MS = 90;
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
}

export function OpeningStage({ result, factMode, pityBefore = 0, bagKind = 'THUONG', onDone }: Props) {
  const hero = heroEntry(result.heroId);
  const pityHit = result.isNew && pityBefore >= 4 && result.pityAfter === 0;
  const cue = pityCue(pityBefore, pityHit);
  const steps = useMemo(
    () => buildTimeline({ legendary: result.legendary, isNew: result.isNew, starBefore: result.starBefore, starAfter: result.starAfter, pityHit }),
    [result, pityHit],
  );
  const end = useMemo(() => timelineEnd(steps), [steps]);
  const beats = useMemo(() => (hero ? buildBeats(hero, factMode) : []), [hero, factMode]);
  const [dark, main, hot] = openingPalette(result.heroId);

  const [view, setView] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const read = () => setView({ w: window.innerWidth, h: window.innerHeight });
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  // The hero fills about half the stage height; the bag a little more.
  // On a tall phone screen the four facts sit above the hero, so the hero is a little smaller there.
  const portrait = view.h > view.w;
  const heroScale = portrait
    ? Math.max(3, Math.min(8, Math.floor(Math.min((view.w * 0.8) / 64, (view.h * 0.3) / 48))))
    : Math.max(4, Math.min(14, Math.floor(Math.min((view.w * 0.5) / 64, (view.h * 0.34) / 48))));
  const fxScale = Math.max(3, Math.round(Math.min(view.w / 320, view.h / 180)));
  const viewRef = useRef(view);
  viewRef.current = view;

  const [phase, setPhase] = useState<'bag' | 'play' | 'done'>('bag');
  const [held, setHeld] = useState(0); // 0..1 of the auto-tear window
  const [t, setT] = useState(0);
  const fxHost = useRef<HTMLDivElement>(null);
  const fx = useRef<PixelFxClient | null>(null);
  const lastBeat = useRef<string>('');
  const frozenUntil = useRef(0);
  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true);
  const pressing = useRef(false);
  const pressStart = useRef<number | null>(null);
  const startX = useRef(0);

  // The scene owns the whole screen: the page behind must not scroll, and a portal keeps it clear of any transformed ancestor.
  useScrollLock(true);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const skip = useCallback(() => { setT(end); setPhase('done'); }, [end]);
  const tear = useCallback(() => setPhase((p) => (p === 'bag' ? 'play' : p)), []);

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
      if (phase === 'bag') {
        waited += dt;
        const held01 = pressing.current && pressStart.current != null ? Math.min(1, (now - pressStart.current) / 1000 / 1) : 0;
        setHeld(Math.max(held01, Math.min(1, waited / TEAR_AUTO_SECONDS)));
        if (held01 >= 1 || waited >= TEAR_AUTO_SECONDS) tear();
      } else if (phase === 'play' && !frozen) {
        clock += dt;
        setT(clock);
        if (clock >= end) setPhase('done');
      }
      const host = fxHost.current;
      if (host && fx.current) fx.current.frame(host.clientWidth, host.clientHeight, fxScale, frozen ? 0 : dt, frozen, now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, end, tear, fxScale]);

  useEffect(() => {
    if (!fxHost.current) return;
    fx.current = createPixelFxClient(fxHost.current);
    // Warm only what this one opening will use, so the Legendary scene never compiles effects mid-beat.
    const companion = HERO_WEAPON_FORGE[result.heroId as keyof typeof HERO_WEAPON_FORGE]?.form4Companion ?? '';
    const names = ['hitSpark', 'confetti', 'fireworkBurst', ...(result.legendary ? [companionFx(companion, new Set(Object.keys(PFX)))] : [])];
    fx.current.warm(names.filter((n) => n in PFX) as Parameters<PixelFxClient['warm']>[0]);
    return () => { fx.current?.dispose(); fx.current = null; };
  }, [result.heroId, result.legendary]);

  // The spin card's artwork is fetched while the bag is still being torn, so the card never waits on the network.
  useEffect(() => {
    const img = new Image();
    img.src = `/heroes/art/${result.heroId}.webp`;
  }, [result.heroId]);

  const step = phase === 'play' ? activeStep(steps, t) : null;
  const lidPopped = step?.kind === 'tear' && t - step.at > LID_POP_AT;
  useEffect(() => { if (lidPopped) playLidPop(reduced.current); }, [lidPopped]);
  const stepKey = step ? `${step.kind}:${step.factIndex ?? ''}` : phase;

  // Each new beat: hit-stop, sparks, buzz.
  useEffect(() => {
    if (!step || lastBeat.current === stepKey) return;
    lastBeat.current = stepKey;
    const host = fxHost.current;
    const now = performance.now();
    if (step.kind === 'fact' || step.kind === 'flip') {
      if (!reduced.current) frozenUntil.current = now + HIT_STOP_MS;
      if (host && fx.current) {
        const w = host.clientWidth;
        const h = host.clientHeight;
        fx.current.spawn(PFX.hitSpark, { x: w / 2, y: h * 0.47, floorY: h * 0.8, scale: fxScale, seed: (step.factIndex ?? 0) + 7, palette: [dark, main, hot] }, now);
      }
    }
    if ((step.kind === 'flip' || step.kind === 'banner') && host && fx.current && !reduced.current) {
      // hx/hy pin the "screen" and "hero" anchors to the middle; left unset they sit a hand's width to the left.
      const midX = host.clientWidth / 2;
      const at = { x: midX, y: host.clientHeight * 0.5, hx: midX, hy: host.clientHeight * 0.5, floorY: host.clientHeight * 0.8, scale: fxScale, seed: 3, palette: heroRamp([main, hot, hot], result.heroId) };
      // The two bursts stand a fifth of the screen width either side of the middle (offsets are in art pixels).
      const spread = Math.round((host.clientWidth / fxScale) * 0.2);
      if (step.kind === 'flip') fx.current.cue({ fx: 'confetti', at: 'screen', palette: 'gold', layer: 'front' }, at, now, 3);
      else {
        fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: -spread, palette: 'fire', layer: 'front' }, at, now, 1.6);
        fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: spread, palette: 'gold', layer: 'front' }, { ...at, seed: 9 }, now + 400, 1.6);
      }
    }
    if (step.kind === 'finale' && host && fx.current && !reduced.current) {
      const midX = host.clientWidth / 2;
      const at = { x: midX, y: host.clientHeight * 0.5, hx: midX, hy: host.clientHeight * 0.5, floorY: host.clientHeight * 0.8, scale: fxScale, seed: 21, palette: heroRamp([main, hot, hot], result.heroId) };
      const spread = Math.round((host.clientWidth / fxScale) * 0.22);
      fx.current.cue({ fx: 'confetti', at: 'screen', palette: 'gold', layer: 'front' }, at, now, 3);
      fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: -spread, palette: 'gold', layer: 'front' }, at, now + 200, 1.6);
      fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: spread, palette: 'fire', layer: 'front' }, { ...at, seed: 5 }, now + 900, 1.6);
      fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: 0, palette: 'gold', layer: 'front' }, { ...at, seed: 13 }, now + 1700, 1.8);
    }
    if (step.kind === 'legendaryExtra' && step.at > 0 && host && fx.current) {
      const key = companionFx(HERO_WEAPON_FORGE[result.heroId as keyof typeof HERO_WEAPON_FORGE]?.form4Companion ?? '', new Set(Object.keys(PFX)));
      const mod = (PFX as unknown as Record<string, Parameters<PixelFxClient['spawn']>[0]>)[key];
      fx.current.spawn(mod, { x: host.clientWidth / 2, y: host.clientHeight * 0.46, floorY: host.clientHeight * 0.8, scale: fxScale, seed: 11, palette: [dark, main, hot] }, now);
    }
    playBeat(step.kind, step.factIndex ?? 0, reduced.current, step.kind === 'cardSpin' ? { dur: step.dur, legendary: result.legendary } : undefined);
  }, [step, stepKey, dark, main, hot, result.heroId, fxScale]);

  if (!hero || !mounted) return null;

  const style = { '--accent': main, '--hot': hot } as CSSProperties;
  const onDown = (e: React.PointerEvent) => { pressing.current = true; pressStart.current = performance.now(); startX.current = e.clientX; };
  const onMove = (e: React.PointerEvent) => { if (pressing.current && Math.abs(e.clientX - startX.current) > 70) tear(); };
  const onUp = () => { pressing.current = false; pressStart.current = null; };

  const fact = step?.kind === 'fact' && step.factIndex != null ? beats[step.factIndex] : null;
  const kind = step?.kind;
  // `toChest` stays on the stage: dropping back to the corridor for 0.4s and rebuilding the stage is what made the end stutter.
  const onStage = phase === 'done' || kind === 'flip' || kind === 'banner' || kind === 'mpSurge' || kind === 'starUp' || kind === 'finale' || kind === 'toChest';
  const showHero = kind !== 'starUp' && onStage;
  const showBanner = kind === 'banner' || kind === 'mpSurge' || kind === 'finale' || kind === 'toChest' || phase === 'done';
  const finaleOn = kind === 'finale' || kind === 'toChest' || phase === 'done';
  const rank = RANKS[hero.rank];
  const form = Math.min(4, result.starAfter) as number;
  const factIndex = step?.factIndex ?? 0;
  // The corridor wears the chest's colours, not the hero's: the hero stays a surprise until the flip.
  const look = CHEST_LOOK[bagKind];
  const neon = kind === 'fact' ? (factIndex % 2 === 0 ? look.neon : look.wall) : look.neon;
  const zoomNow = 1.3 + held * 0.4;
  const camStyle: CSSProperties | undefined = phase === 'bag' ? { transform: `scale(${zoomNow})` } : undefined;
  const doorStyle: CSSProperties | undefined = phase === 'bag' ? { transform: `scale(${zoomNow / MAX_ZOOM})` } : undefined;
  const camClass = kind === 'tear' ? styles.camTear : kind === 'fact' ? styles.camFact : phase === 'bag' ? styles.camIdle : '';
  const doorClass = kind === 'tear' ? styles.dTear : kind === 'fact' ? styles.dFact : phase === 'bag' ? styles.dIdle : '';
  const valueLen = fact?.value.en.length ?? 0;
  // The doorway is narrow on a phone, so the text there can be a good deal bigger relative to it.
  // ...but never so big that its longest word has to be cut: the panel is 88cqw wide inside its padding and a bold glyph is about 0.64em.
  const longestWord = Math.max(1, ...(fact?.value.en ?? '').split(/\s+/).map((w) => w.length));
  const valueSize = Math.min((valueLen > 18 ? 8.5 : valueLen > 11 ? 10.5 : 13) * (portrait ? 1.35 : 1), 88 / (0.64 * longestWord));
  const items = beats.map((b, i) => (
    <div key={b.kind} className={styles.item} style={{ '--i': i } as CSSProperties}>
      <div className={styles.itemLabel}>{b.label.en}{b.label.vi ? ` · ${b.label.vi}` : ''}</div>
      <div className={styles.itemValue}>{b.value.en}</div>
      {b.value.vi && <div className={styles.itemVi}>{b.value.vi}</div>}
      {b.note && <div className={styles.itemNote}>{b.note.en}{b.note.vi ? ` · ${b.note.vi}` : ''}</div>}
    </div>
  ));

  return createPortal(
    <div className={styles.stage} style={style} role="dialog" aria-modal="true" aria-label={`Mở túi: ${hero.name}`}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      {onStage ? (
        <StageSet accent={main} hot={hot} dark={dark} scene={sceneFor(result.heroId, hero.school)} backdrop={<HeroBackdrop heroId={result.heroId} />} board={showBanner ? (
          <div className={styles.items}>{items}</div>
        ) : undefined} />
      ) : (
        <Tunnel key={kind === 'fact' ? `f${factIndex}` : kind === 'tear' ? 'tear' : 'idle'} neon={neon} wall={look.wall}
          rays={kind === 'fact' && factIndex >= 1} camClass={camClass} camStyle={camStyle} doorClass={doorClass} doorStyle={doorStyle}>
          {phase === 'bag' && (
            <div className={`${styles.doorBag} ${held > 0.05 && pressing.current ? styles.bagHeld : styles.bagIdle} ${cue !== 'none' ? styles.gold : ''}`} style={{ '--glow': look.neon } as CSSProperties}>
              <PixelChest kind={bagKind} lift={held * 0.25} className={styles.bagArt} />
            </div>
          )}
          {kind === 'tear' && (
            <>
              <div className={`${styles.doorBag} ${styles.bagTear}`}><PixelChest kind={bagKind} lift={step && t - step.at > LID_POP_AT ? 1 : 0.25} className={styles.bagArt} /></div>
              <div className={styles.leak} />
            </>
          )}
          {fact && (
            <div className={styles.panel} style={{ '--vs': `${valueSize}cqw` } as CSSProperties}>
              <div className={styles.panelLabel}>{fact.label.en}{fact.label.vi ? ` · ${fact.label.vi}` : ''}</div>
              <div className={styles.panelValue}>{fact.value.en}</div>
              {fact.value.vi && <div className={styles.panelVi}>{fact.value.vi}</div>}
              {fact.note && <div className={styles.panelNote}>{fact.note.en}{fact.note.vi ? ` · ${fact.note.vi}` : ''}</div>}
            </div>
          )}
        </Tunnel>
      )}
      {kind === 'cardSpin' && step && (
        <SpinCard hero={hero} local={Math.max(0, t - step.at)} dur={step.dur} legendary={result.legendary} reducedMotion={reduced.current} />
      )}
      <div className={styles.fx} ref={fxHost} />
      {kind === 'legendaryExtra' && <div className={styles.dark} />}
      {pityHit && kind === 'flip' && <div className={styles.aura} />}
      {(kind === 'tear' || kind === 'fact' || kind === 'flip' || kind === 'banner') && <div key={`w${stepKey}`} className={`${styles.whiteout} ${kind === 'flip' ? styles.whiteSlow : ''}`} />}
      {kind === 'tear' && <div className={styles.whiteEnd} />}
      {showHero && (
        <div className={styles.heroSlot}>
          <div className={kind === 'flip' ? styles.flip : ''}>
            <HeroSprite heroId={result.heroId} form={form} scale={heroScale} className={styles.hero} label={hero.name} />
          </div>
        </div>
      )}
      {kind === 'flip' && <div className={styles.shock} />}
      <div className={styles.lower} aria-live="polite">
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
            {result.isNew && <span className={styles.new}>New</span>}
            <div className={styles.name}>{hero.name}</div>
            <div className={styles.stars} aria-label={formLabel(result.starAfter)}>{formLabel(result.starAfter)}</div>
            {/* Always laid out (just invisible before the finale) so nothing below the name jumps when it appears. */}
            <div className={`${styles.finale} ${finaleOn ? styles.finaleOn : ''}`} data-rank={hero.rank} style={{ '--rank': rank.hue } as CSSProperties}>
              <span className={styles.tierBadge}>{rank.icon} {rank.vi}</span>
              <span className={styles.origin}>{hero.character} · {hero.work}</span>
            </div>
          </>
        )}
        {kind === 'legendaryExtra' && (
          <>
            <div className={styles.aura} />
            <div className={styles.legend}>Legendary</div>
          </>
        )}
        {kind === 'starUp' && <StarUpCeremony heroId={result.heroId} from={result.starBefore} to={result.starAfter} name={hero.name} />}
        {!result.isNew && (kind === 'mpSurge' || finaleOn) && <MpSurge gained={result.mpGained} />}
        {showBanner && (
          <button type="button" className={styles.go} onClick={onDone} autoFocus={phase === 'done'} disabled={phase !== 'done'}
            style={{ visibility: phase === 'done' ? 'visible' : 'hidden' }}>Vào rương</button>
        )}
      </div>
      {phase !== 'done' && (
        <button type="button" className={styles.skip} onClick={skip} onPointerDown={(e) => e.stopPropagation()}>Bỏ qua</button>
      )}
    </div>,
    document.body,
  );
}
