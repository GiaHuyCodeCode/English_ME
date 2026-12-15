'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { OpenResult } from '@/lib/gacha/api';
import { buildBeats, type FactMode } from '@/lib/gacha/facts';
import { HERO_PALETTE } from '@/components/exercises/vocabulary-blocks/hero-palettes';
import { warmListFor } from '@/components/exercises/vocabulary-blocks/fx-warmup';
import { heroRamp } from '@/components/exercises/vocabulary-blocks/pixel-fx-layer';
import { drawDomain, SCHOOL_MOTIF } from '@/components/exercises/vocabulary-blocks/domain-stage';
import { SCHOOLS } from '@/components/exercises/vocabulary-blocks/hero-schools';
import { createPixelFxClient, type PixelFxClient } from '@/components/exercises/vocabulary-blocks/pixel-fx-client';
import { PFX } from '@/components/exercises/vocabulary-blocks/pixel-fx-catalog';
import { HeroSprite } from '../HeroSprite';
import { BagArt } from '../BagArt';
import { StageSet, Tunnel } from './Scenes';
import { HeroBackdrop } from './HeroBackdrop';
import { heroEntry } from '../HeroCard';
import { playBeat } from './audio';
import { MpSurge } from './MpSurge';
import { StarUpCeremony } from './StarUpCeremony';
import { companionFx, pityCue } from './cues';
import { HERO_WEAPON_FORGE } from '@/lib/weapon-forge';
import { buildTimeline, timelineEnd, TEAR_AUTO_SECONDS, type TimelineStep } from './timeline';
import styles from './OpeningStage.module.css';

const HIT_STOP_MS = 90;
/** Seconds the perform beat spends on the hero's ultimate (matches timeline.ts). */
const PERFORM_SECONDS = 4.5;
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
  /** Called once the scene has played to its end and the student taps through to the chest. */
  onDone: () => void;
}

export function OpeningStage({ result, factMode, pityBefore = 0, onDone }: Props) {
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
  const heroScale = Math.max(5, Math.min(14, Math.floor(Math.min((view.w * 0.5) / 64, (view.h * 0.38) / 48))));
  const fxScale = Math.max(3, Math.round(Math.min(view.w / 320, view.h / 180)));
  const viewRef = useRef(view);
  viewRef.current = view;

  const [phase, setPhase] = useState<'bag' | 'play' | 'done'>('bag');
  const [held, setHeld] = useState(0); // 0..1 of the auto-tear window
  const [t, setT] = useState(0);
  const fxHost = useRef<HTMLDivElement>(null);
  const domainCanvas = useRef<HTMLCanvasElement>(null);
  const fx = useRef<PixelFxClient | null>(null);
  const lastBeat = useRef<string>('');
  const frozenUntil = useRef(0);
  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true);
  const pressing = useRef(false);
  const pressStart = useRef<number | null>(null);
  const startX = useRef(0);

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
    const names = [...warmListFor(result.heroId), 'confetti', 'fireworkBurst', ...(result.legendary ? [companionFx(companion, new Set(Object.keys(PFX)))] : [])];
    fx.current.warm(names.filter((n) => n in PFX) as Parameters<PixelFxClient['warm']>[0]);
    return () => { fx.current?.dispose(); fx.current = null; };
  }, [result.heroId, result.legendary]);

  const step = phase === 'play' ? activeStep(steps, t) : null;
  const stepKey = step ? `${step.kind}:${step.factIndex ?? ''}` : phase;

  // Each new beat: hit-stop, sparks, buzz.
  useEffect(() => {
    if (!step || lastBeat.current === stepKey) return;
    lastBeat.current = stepKey;
    const host = fxHost.current;
    const now = performance.now();
    if (step.kind === 'fact' || step.kind === 'flip' || step.kind === 'perform') {
      if (!reduced.current) frozenUntil.current = now + HIT_STOP_MS;
      if (host && fx.current) {
        const w = host.clientWidth;
        const h = host.clientHeight;
        // The perform beat plays the hero's ultimate (below); the other beats punctuate with a spark.
        if (step.kind !== 'perform') {
          const s = fxScale;
          fx.current.spawn(PFX.hitSpark, { x: w / 2, y: h * 0.47, floorY: h * 0.8, scale: s, seed: (step.factIndex ?? 0) + 7, palette: [dark, main, hot] }, now);
        }
      }
    }
    if ((step.kind === 'flip' || step.kind === 'banner') && host && fx.current && !reduced.current) {
      const at = { x: host.clientWidth / 2, y: host.clientHeight * 0.5, floorY: host.clientHeight * 0.8, scale: fxScale, seed: 3, palette: heroRamp([main, hot, hot], result.heroId) };
      if (step.kind === 'flip') fx.current.cue({ fx: 'confetti', at: 'screen', palette: 'gold', layer: 'front' }, at, now, 3);
      else {
        fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: -70, palette: 'fire', layer: 'front' }, at, now, 1.6);
        fx.current.cue({ fx: 'fireworkBurst', at: 'sky', dx: 70, palette: 'gold', layer: 'front' }, { ...at, seed: 9 }, now + 400, 1.6);
      }
    }
    if (step.kind === 'legendaryExtra' && step.at > 0 && host && fx.current) {
      const key = companionFx(HERO_WEAPON_FORGE[result.heroId as keyof typeof HERO_WEAPON_FORGE]?.form4Companion ?? '', new Set(Object.keys(PFX)));
      const mod = (PFX as unknown as Record<string, Parameters<PixelFxClient['spawn']>[0]>)[key];
      fx.current.spawn(mod, { x: host.clientWidth / 2, y: host.clientHeight * 0.46, floorY: host.clientHeight * 0.8, scale: fxScale, seed: 11, palette: [dark, main, hot] }, now);
    }
    playBeat(step.kind, step.factIndex ?? 0, reduced.current);
  }, [step, stepKey, dark, main, hot, result.heroId, fxScale]);

  // The domain beat: the hero's own ground replaces the stage (school motif, tinted with its palette), grows, holds
  // while the ultimate is cast inside it, and gives the ground back at the end.
  useEffect(() => {
    const cv = domainCanvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    if (!step || step.kind !== 'domain') {
      if (cv.width) ctx.clearRect(0, 0, cv.width, cv.height);
      return;
    }
    const w = viewRef.current.w;
    const h = viewRef.current.h;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    ctx.clearRect(0, 0, w, h);
    const u = Math.min(1, Math.max(0, (t - step.at) / step.dur));
    const school = hero?.school;
    if (!school) return;
    drawDomain(ctx, SCHOOL_MOTIF[school], u, {
      width: w, height: h, bx: w * 0.7, by: h * 0.46, floorY: h * 0.82, hx: w * 0.5, scale: fxScale, dark, main, seed: result.openingId,
    });
  }, [t, step, hero, fxScale, dark, main, result.openingId]);

  // The perform beat is the hero's own ultimate: its staged phases play as the beat advances, centred on the hero and
  // aimed at a point to its right, the way the arena stages it against a boss.
  useEffect(() => {
    const host = fxHost.current;
    if (!step || (step.kind !== 'perform' && step.kind !== 'domain') || !host || !fx.current) return;
    const u = Math.min(1, Math.max(0, (t - step.at) / Math.min(step.dur, PERFORM_SECONDS)));
    const w = host.clientWidth;
    const h = host.clientHeight;
    const cy = h * 0.46;
    fx.current.ultimate(result.heroId, u, {
      x: w * 0.5 + w * 0.2, y: cy, floorY: h * 0.82, scale: fxScale, seed: 41,
      palette: heroRamp([main, hot, hot], result.heroId), hx: w * 0.5 + 64 * heroScale * 0.3, hy: cy,
    }, performance.now(), reduced.current);
  }, [t, step, result.heroId, fxScale, main, hot, heroScale]);

  if (!hero) return null;

  const style = { '--accent': main, '--hot': hot } as CSSProperties;
  const onDown = (e: React.PointerEvent) => { pressing.current = true; pressStart.current = performance.now(); startX.current = e.clientX; };
  const onMove = (e: React.PointerEvent) => { if (pressing.current && Math.abs(e.clientX - startX.current) > 70) tear(); };
  const onUp = () => { pressing.current = false; pressStart.current = null; };

  const fact = step?.kind === 'fact' && step.factIndex != null ? beats[step.factIndex] : null;
  const kind = step?.kind;
  const onStage = phase === 'done' || kind === 'flip' || kind === 'perform' || kind === 'domain' || kind === 'banner' || kind === 'mpSurge' || kind === 'starUp';
  const showHero = kind !== 'starUp' && onStage;
  const showBanner = kind === 'banner' || kind === 'mpSurge' || phase === 'done';
  const form = Math.min(4, result.starAfter) as number;
  const factIndex = step?.factIndex ?? 0;
  const neon = kind === 'fact' ? (factIndex % 2 === 0 ? hot : main) : hot;
  const camStyle: CSSProperties | undefined = phase === 'bag' ? { transform: `scale(${1.3 + held * 0.4})` } : undefined;
  const camClass = kind === 'tear' ? styles.camTear : kind === 'fact' ? styles.camFact : phase === 'bag' ? styles.camIdle : '';
  const valueLen = fact?.value.en.length ?? 0;
  const valueSize = valueLen > 18 ? 8.5 : valueLen > 11 ? 10.5 : 13;
  const items = (idx: number[]) => idx.map((i) => {
    const b = beats[i];
    return (
      <div key={b.kind} className={styles.item} style={{ '--i': i } as CSSProperties}>
        <div className={styles.itemLabel}>{b.label.en}{b.label.vi ? ` · ${b.label.vi}` : ''}</div>
        <div className={styles.itemValue}>{b.value.en}</div>
        {b.value.vi && <div className={styles.itemVi}>{b.value.vi}</div>}
      </div>
    );
  });

  return (
    <div className={styles.stage} style={style} role="dialog" aria-modal="true" aria-label={`Mở túi: ${hero.name}`}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      {onStage ? (
        <StageSet accent={main} hot={hot} board={showBanner ? (
          <div className={styles.items}>
            <div className={styles.col}>{items([0, 1])}</div>
            <div />
            <div className={styles.col}>{items([2, 3])}</div>
          </div>
        ) : undefined} />
      ) : (
        <Tunnel key={kind === 'fact' ? `f${factIndex}` : kind === 'tear' ? 'tear' : 'idle'} neon={neon} wall={main}
          rays={kind === 'fact' && factIndex >= 1} camClass={camClass} camStyle={camStyle}>
          {phase === 'bag' && (
            <div className={`${styles.doorBag} ${held > 0.05 && pressing.current ? styles.bagHeld : styles.bagIdle} ${cue !== 'none' ? styles.gold : ''}`}>
              <BagArt schoolId={hero.school} kind="THUONG" className={styles.bagArt} />
            </div>
          )}
          {kind === 'tear' && (
            <>
              <div className={`${styles.doorBag} ${styles.bagTear}`}><BagArt schoolId={hero.school} kind="THUONG" className={styles.bagArt} /></div>
              <div className={styles.leak} />
            </>
          )}
          {fact && (
            <div className={styles.panel} style={{ '--vs': `${valueSize}cqw` } as CSSProperties}>
              <div className={styles.panelLabel}>{fact.label.en}{fact.label.vi ? ` · ${fact.label.vi}` : ''}</div>
              <div className={styles.panelValue}>{fact.value.en}</div>
              {fact.value.vi && <div className={styles.panelVi}>{fact.value.vi}</div>}
            </div>
          )}
        </Tunnel>
      )}
      <HeroBackdrop heroId={result.heroId} />
      <canvas ref={domainCanvas} className={styles.domainCv} />
      <div className={styles.fx} ref={fxHost} />
      {kind === 'legendaryExtra' && <div className={styles.dark} />}
      {kind === 'perform' && <div className={styles.dim} />}
      {pityHit && (kind === 'flip' || kind === 'perform') && <div className={styles.aura} />}
      {(kind === 'tear' || kind === 'fact' || kind === 'flip' || kind === 'banner') && <div key={`w${stepKey}`} className={`${styles.whiteout} ${kind === 'flip' ? styles.whiteSlow : ''}`} />}
      {kind === 'tear' && <div className={styles.whiteEnd} />}
      {showHero && (
        <div className={styles.heroSlot}>
          <div className={`${kind === 'flip' ? styles.flip : ''} ${kind === 'perform' ? styles.lunge : ''} ${kind === 'domain' ? styles.cast : ''}`}>
            <HeroSprite heroId={result.heroId} form={form} scale={heroScale} className={styles.hero} label={hero.name} />
          </div>
        </div>
      )}
      {(kind === 'flip' || kind === 'perform') && <div className={styles.shock} />}
      <div className={styles.lower} aria-live="polite">
        {phase === 'bag' && (
          <>
            <div className={styles.ring} style={{ '--p': `${Math.round(held * 100)}%` } as CSSProperties}><i /></div>
            <div className={styles.hint}>{cue === 'glow' ? 'Túi này sắp có hero mới' : 'Giữ hoặc vuốt để xé túi'}</div>
          </>
        )}
        {kind === 'fact' && (
          <div className={styles.pips} aria-hidden>
            {[0, 1, 2, 3].map((i) => <span key={i} className={`${styles.pip} ${i <= factIndex ? styles.pipOn : ''}`} />)}
          </div>
        )}
        {kind === 'perform' && <div className={styles.tech}>{hero.ultiName}</div>}
        {kind === 'domain' && (
          <>
            <div className={styles.domainKicker}>Domain Expansion · Mở rộng lãnh địa</div>
            <div className={styles.tech}>{SCHOOLS[hero.school].name}</div>
          </>
        )}
        {showBanner && (
          <>
            {result.isNew && <span className={styles.new}>New</span>}
            <div className={styles.name}>{hero.name}</div>
            <div className={styles.stars} aria-label={`${result.starAfter} sao`}>{'★'.repeat(result.starAfter)}</div>
          </>
        )}
        {kind === 'legendaryExtra' && (
          <>
            <div className={styles.aura} />
            <div className={styles.legend}>Legendary</div>
            {step?.at !== undefined && step.at > steps.find((x) => x.kind === 'legendaryExtra')!.at && <div className={styles.tech}>{hero.ultiName}</div>}
          </>
        )}
        {kind === 'starUp' && <StarUpCeremony heroId={result.heroId} from={result.starBefore} to={result.starAfter} name={hero.name} />}
        {(kind === 'mpSurge' || (phase === 'done' && !result.isNew)) && <MpSurge gained={result.mpGained} />}
        {phase === 'done' && <button type="button" className={styles.go} onClick={onDone} autoFocus>Vào rương</button>}
      </div>
    </div>
  );
}
