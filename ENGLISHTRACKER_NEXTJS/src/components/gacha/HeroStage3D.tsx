'use client';

import { useEffect, useRef } from 'react';
import { drawHero3DToCanvas } from '@/lib/hero-3d/registry';
import type { FaceEmotion } from '@/lib/hero-3d/accessories/face';
import { CHEER_SHOW_MS, cheerMomentAt } from '@/lib/hero-3d/hero-cheer-3d';
import { choreoJoints, choreographyFor } from '@/lib/hero-3d/choreography';
import { heroUltiAt } from '@/components/exercises/vocabulary-blocks/hero-identity/ulti-evolution';
import { heroPaletteFor } from '@/components/exercises/vocabulary-blocks/hero-palettes';
import { createPixelFxLayer, heroRamp, sparkRamp, type PixelSpawn } from '@/components/exercises/vocabulary-blocks/pixel-fx-layer';
import { seedFor } from '@/lib/pvp/seed';
import { SHOW_BPM, strikeAt, ultiPhaseAt } from '@/lib/gacha/hero-show';

/** The stage in art pixels, the unit of the battle's effects: wide enough to see a whole move around both figures. */
const GRID_W = 240;
const GRID_H = 168;
const PX = 3;
const W = GRID_W * PX;
const H = GRID_H * PX;
const FLOOR = 136;
/** Ultimate: where the two stand, and the height blows land at (the bull's-eye). */
const HERO_X = 58;
const TARGET_X = 172;
const AIM_Y = FLOOR - 26;
/** Height of the hero's 4:3 frame, dancing alone and fighting. */
const DANCE_H = 129;
const FIGHT_H = 72;
const SONG_SEC = 600;
/** Where the feet sit inside the hero's 4:3 frame. */
const FEET = 0.91;

/** The wooden target the ultimate lands on. `jolt` (0..1) knocks it back and lights it up. */
function drawTarget(ctx: CanvasRenderingContext2D, jolt: number, t: number) {
  const up = AIM_Y - FLOOR;
  const ring = (r: number, colour: string) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(0, up, r, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.translate(TARGET_X, FLOOR);
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(jolt * (0.16 + 0.05 * Math.sin(t * 60)));
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-1.5, up, 3, -up);
  ctx.fillRect(-7, -2.5, 14, 2.5);
  ring(12, '#8a5a30');
  ring(10.4, '#f4ead6');
  ring(7.4, '#d6403a');
  ring(4.4, '#f4ead6');
  ring(1.8, '#d6403a');
  if (jolt > 0.05) {
    ctx.globalAlpha = jolt * 0.55;
    ring(12, '#ffffff');
  }
  ctx.restore();
}

interface Props {
  heroId: string;
  form: number;
  /** "dance": the hero dances to a beat. "ulti": it plays its ultimate on a target, over and over. "cheer": weapon play, a pose, its laugh. */
  mode: 'dance' | 'ulti' | 'cheer';
  /** Optional explicit face emotion preview (overrides automatic act emotion when not 'idle'). */
  emotion?: FaceEmotion;
  label: string;
  /** Colour of the disc the hero stands on. */
  floor: string;
  className?: string;
}

/** The live 3D hero of the detail card. With reduced motion the dance and the cheer are a still pose; the ultimate still plays because it is asked for. */
export function HeroStage3D({ heroId, form, mode, emotion, label, floor, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const off = document.createElement('canvas');
    off.width = 512;
    off.height = 384;
    const heroCtx = off.getContext('2d');
    if (!heroCtx) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const choreo = choreographyFor(seedFor(heroId), SONG_SEC, SHOW_BPM);
    const phases = (heroUltiAt(heroId, form)?.phases ?? []).filter((p) => p.fx !== 'impactFrame');
    const hits = phases.filter((p) => p.shake).map((p) => p.start);
    // The battle's own effect engine: it knows where each effect strikes, so every blow lands on the target.
    const layer = mode === 'ulti' ? createPixelFxLayer({ budgetMs: 1000 }) : null;
    const front = document.createElement('canvas');
    const back = document.createElement('canvas');
    const [dark, mid, hot] = heroPaletteFor(heroId, form) ?? ['#1e1b4b', '#38bdf8', '#ffffff'];
    const colors: [string, string, string] = [mid, dark, hot];
    const spot: PixelSpawn = {
      x: TARGET_X, y: AIM_Y, hx: HERO_X + 12, hy: AIM_Y, floorY: FLOOR, scale: 1, seed: seedFor(heroId) & 0xffff,
      palette: heroRamp(colors, heroId), sparks: sparkRamp(colors), ultiForm: form,
    };
    let loopNo = -1;
    let nextPhase = 0;
    let lastSec = 0;

    const disc = (x: number, rx: number, colour: string, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.ellipse(x, FLOOR, rx, rx * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    };
    const drawHero = (x: number, floorY: number, h: number) => ctx.drawImage(off, x - (h * 2) / 3, floorY - h * FEET, (h * 4) / 3, h);

    const previewEmotion = emotion && emotion !== 'idle' ? emotion : undefined;

    const dance = (sec: number) => {
      drawHero3DToCanvas(heroCtx, {
        warriorId: heroId, form, pose: 'idle', time: sec, useBake: false, hiRes: true, noWeapon: !calm,
        emotion: previewEmotion,
        danceJoints: calm ? undefined : choreoJoints(choreo, sec % SONG_SEC, SHOW_BPM),
      });
      disc(120, 69, floor, 0.55);
      disc(120, 60, floor, 0.9);
      disc(120, 25, '#000000', 0.45);
      drawHero(120, FLOOR, DANCE_H);
    };

    const cheer = (sec: number) => {
      // Reduced motion: the pose itself, held.
      const ms = calm ? CHEER_SHOW_MS * 0.4 : (sec * 1000) % CHEER_SHOW_MS;
      drawHero3DToCanvas(heroCtx, {
        warriorId: heroId, form, pose: 'idle', cheerFrame: cheerMomentAt(ms, CHEER_SHOW_MS),
        emotion: previewEmotion, useBake: false, hiRes: true,
      });
      disc(120, 69, floor, 0.55);
      disc(120, 60, floor, 0.9);
      disc(120, 25, '#000000', 0.45);
      drawHero(120, FLOOR, DANCE_H);
    };

    const ulti = (sec: number) => {
      if (!layer) return;
      const { loop, t, pose, moveT } = ultiPhaseAt(sec);
      if (loop !== loopNo) {
        loopNo = loop;
        nextPhase = 0;
        layer.reset();
      }
      while (nextPhase < phases.length && phases[nextPhase].start <= t) {
        const p = phases[nextPhase++];
        layer.cue(p, spot, sec * 1000, p.start < 0.5 ? 1.4 : 1.2);
      }
      layer.render(front, GRID_W, GRID_H, 1, Math.min(0.1, sec - lastSec), false, sec * 1000, back);
      lastSec = sec;
      const jolt = strikeAt(t, hits);
      drawHero3DToCanvas(heroCtx, {
        warriorId: heroId, form, pose, frame: Math.floor(sec * 11), move: pose === 'idle' ? null : 'finisher', moveT, time: sec,
        glowEyes: pose !== 'idle', emotion: previewEmotion, useBake: false, hiRes: true,
      });
      ctx.save();
      if (!calm && jolt > 0.4) ctx.translate(Math.sin(sec * 90) * jolt * 1.4, 0);
      disc(HERO_X, 24, floor, 0.8);
      const pixels = (c: HTMLCanvasElement) => {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(c, 0, 0, GRID_W, GRID_H);
        ctx.imageSmoothingEnabled = true;
      };
      if (back.width === GRID_W) pixels(back);
      drawTarget(ctx, jolt, sec);
      drawHero(HERO_X + (pose === 'attack' ? Math.sin(moveT * Math.PI) * 8 : 0), FLOOR, FIGHT_H);
      if (front.width === GRID_W) pixels(front);
      ctx.restore();
    };

    const paint = (sec: number) => {
      ctx.setTransform(PX, 0, 0, PX, 0, 0);
      ctx.clearRect(0, 0, GRID_W, GRID_H);
      ctx.imageSmoothingQuality = 'high';
      if (mode === 'ulti') ulti(sec); else if (mode === 'cheer') cheer(sec); else dance(sec);
    };

    let raf = 0;
    let last = 0;
    let cost = 0;
    const start = performance.now();
    paint(0);
    if (calm && mode !== 'ulti') return;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // Full speed while a redraw is cheap, 30 frames a second on slower phones.
      if (now - last < (cost > 7 ? 29 : 12)) return;
      last = now;
      const t0 = performance.now();
      paint(Math.max(0, now - start) / 1000);
      cost = cost * 0.9 + (performance.now() - t0) * 0.1;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [heroId, form, mode, emotion, floor]);

  return <canvas ref={ref} width={W} height={H} role="img" aria-label={label} className={className} />;
}
