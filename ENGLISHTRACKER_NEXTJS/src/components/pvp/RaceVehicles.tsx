'use client';

import { useEffect, useRef } from 'react';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { seatedJoints, type SeatedView } from '@/lib/hero-3d/seated';
import { naturalJoints } from '@/lib/hero-3d/dances-3d';
import type { Vehicle } from '@/lib/pvp/race';
import { flameFor, trimFor } from '@/lib/pvp/vehicle-form';
import styles from './RaceVehicles.module.css';

/** Flat side-view vehicles drawn from simple shapes; `color` is the racer's colour. `front` is the layer in front of the hero. */
/** What each form adds on top of the plain body (same 72x36 box): 2 a stripe, 3 fins + a flame, 4 gold plating + a long flame. */
function Decor({ vehicle, form }: { vehicle: Vehicle; form: number }) {
  if (form < 2) return null;
  const t = trimFor(form);
  const fl = flameFor(form);
  const long = form >= 4 ? 16 : 9;
  const flame = (x: number, y: number) => (
    <g className={styles.flame}><path d={`M${x} ${y - 3} L${x - long} ${y} L${x} ${y + 3} Z`} fill={fl} /><path d={`M${x} ${y - 1.5} L${x - long * 0.55} ${y} L${x} ${y + 1.5} Z`} fill="#fff" opacity=".85" /></g>
  );
  if (vehicle === 'kart') {
    return (
      <g>
        <rect x="6" y="19" width="60" height="2.6" fill={t} />
        {form >= 3 && <><rect x="4" y="8" width="12" height="2.6" rx="1" fill={t} /><rect x="7" y="10" width="2" height="5" fill="#1f2433" /><rect x="12" y="10" width="2" height="5" fill="#1f2433" />{flame(3, 23)}</>}
        {form >= 4 && <><rect x="6" y="26" width="60" height="2" rx="1" fill={t} opacity=".9" /><circle cx="19" cy="28" r="3" fill={t} /><circle cx="53" cy="28" r="3" fill={t} /></>}
      </g>
    );
  }
  if (vehicle === 'boat') {
    return (
      <g>
        <rect x="6" y="21" width="56" height="2.2" fill={t} />
        {form >= 3 && <><rect x="34" y="3" width="1.6" height="14" fill="#1f2433" /><path d="M35.6 3 L47 6.5 L35.6 10 Z" fill={t} />{flame(3, 22)}</>}
        {form >= 4 && <><rect x="3" y="15.5" width="66" height="2" rx="1" fill={t} /><circle cx="66" cy="22" r="2.2" fill={t} /></>}
      </g>
    );
  }
  return (
    <g>
      <rect x="14" y="18.5" width="48" height="2.4" fill={t} />
      {form >= 3 && <><path d="M32 18 L20 6 H25 L37 18 Z" fill={t} opacity=".9" />{flame(5, 20)}</>}
      {form >= 4 && <><path d="M32 22 L18 33 H23 L37 22 Z" fill={t} opacity=".9" /><circle cx="70" cy="20" r="1.8" fill={t} /></>}
    </g>
  );
}

function Body({ vehicle, color, form = 1 }: { vehicle: Vehicle; color: string; form?: number }) {
  const glow = form >= 4 ? 'drop-shadow(0 0 5px #fbbf24)' : form === 3 ? 'drop-shadow(0 0 4px #38bdf8)' : undefined;
  return (
    <span style={{ display: 'block', filter: glow }}>
      <PlainBody vehicle={vehicle} color={color} form={form} />
    </span>
  );
}

function PlainBody({ vehicle, color, form }: { vehicle: Vehicle; color: string; form: number }) {
  if (vehicle === 'kart') {
    return (
      <svg viewBox="0 0 72 36" width="100%" aria-hidden="true" style={{ overflow: 'visible' }}>
        <rect x="6" y="15" width="60" height="12" rx="5" fill={color} />
        <rect x="46" y="10" width="18" height="8" rx="3" fill={color} />
        <rect x="14" y="11" width="9" height="6" rx="2" fill="#1f2433" opacity=".55" />
        <rect x="3" y="12" width="9" height="5" rx="2" fill="#1f2433" />
        <circle cx="19" cy="28" r="7" fill="#161a26" /><circle cx="19" cy="28" r="3" fill="#8b92a8" />
        <circle cx="53" cy="28" r="7" fill="#161a26" /><circle cx="53" cy="28" r="3" fill="#8b92a8" />
        <Decor vehicle={vehicle} form={form} />
      </svg>
    );
  }
  if (vehicle === 'boat') {
    return (
      <svg viewBox="0 0 72 36" width="100%" aria-hidden="true" style={{ overflow: 'visible' }}>
        <path d="M3 17 H69 L58 30 H14 Z" fill={color} />
        <rect x="6" y="16" width="62" height="3" fill="#161a26" opacity=".3" />
        <rect x="30" y="17" width="12" height="3" rx="1" fill="#e8ecf5" />
        <path d="M2 33 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#e8f4ff" strokeWidth="2.5" />
        <Decor vehicle={vehicle} form={form} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 72 36" width="100%" aria-hidden="true" style={{ overflow: 'visible' }}>
      <path d="M32 18 L20 6 H32 L44 18 Z" fill={color} opacity=".8" />
      <path d="M6 19 Q8 13 24 13 H56 Q70 14 70 20 Q70 26 56 26 H18 Q6 26 6 19 Z" fill={color} />
      <path d="M32 22 L18 33 H30 L42 22 Z" fill={color} opacity=".8" />
      <rect x="4" y="9" width="4" height="13" rx="1.5" fill="#161a26" />
      <Decor vehicle={vehicle} form={form} />
      </svg>
  );
}

function Front({ vehicle }: { vehicle: Vehicle }) {
  // The wheel, the oars and the yoke are held by the hero itself (drawn with it), so nothing floats in front here.
  if (vehicle !== 'plane') return null;
  return (
    <svg viewBox="0 0 72 36" width="100%" className={styles.front} aria-hidden="true" style={{ overflow: "visible" }}>
      <path d="M23 21 Q22 -21 41 -21 Q60 -21 59 21 Z" fill="#bfe3ff" opacity=".35" stroke="#fff" strokeWidth="1.4" />
            <g className={styles.prop}><ellipse cx="70.5" cy="19" rx="1.8" ry="9" fill="#1f2433" opacity=".6" /></g>
    </svg>
  );
}

export const SEATED_FRAME_MS = 1000 / 24;
const FRAME_MS = SEATED_FRAME_MS;

/** Draws the unarmed Roblox hero seated for `vehicle` into a 256x192 canvas; shared by the flat and the 3D views. */
export function paintSeatedHero(ctx: CanvasRenderingContext2D, heroId: string, vehicle: Vehicle, timeSec: number, crashed: boolean, view: SeatedView = 'side', steer = 0, dance: number | null = null, form = 1): void {
  if (dance !== null) {
    // Over the line: the hero is out of the vehicle and dances while the others finish.
    drawHero3DToCanvas(ctx, { warriorId: heroId, form, pose: 'idle', time: timeSec, useBake: false, noWeapon: true, danceJoints: naturalJoints(dance, timeSec, 118) });
    return;
  }
  drawHero3DToCanvas(ctx, {
    warriorId: heroId, form, pose: 'idle', time: timeSec, useBake: false, noWeapon: true,
    danceJoints: seatedJoints(vehicle, timeSec, crashed, view, steer),
    held: vehicle === 'boat' ? 'oars' : vehicle === 'kart' ? 'wheel' : 'yoke', steer,
  });
}

/** The Roblox hero drawn seated, unarmed, redrawn at ~24 fps so the driving / rowing / flying moves play. */
function SeatedHero({ heroId, vehicle, crashed, form }: { heroId: string; vehicle: Vehicle; crashed: boolean; form: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const crashedRef = useRef(crashed);
  crashedRef.current = crashed;
  const formRef = useRef(form);
  formRef.current = form;
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx || !is3DHeroId(heroId)) return;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < FRAME_MS) return;
      last = t;
      paintSeatedHero(ctx, heroId, vehicle, t / 1000, crashedRef.current, 'side', 0, null, formRef.current);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [heroId, vehicle]);
  return <canvas ref={ref} width={256} height={192} className={styles.canvas} aria-hidden="true" />;
}

/** A hero seated in its vehicle: the hero sits between the body and the front layer, so the body hides the legs. */
export function RaceRider({ vehicle, color, heroId, crashed, drifting, form = 1 }: { vehicle: Vehicle; color: string; heroId: string; crashed?: boolean; drifting?: boolean; form?: number }) {
  return (
    <span className={`${styles.rig} ${styles[vehicle]}`}>
      <span className={`${styles.slide} ${drifting ? styles.drift : ''}`}>
        <span className={styles.hero}><SeatedHero heroId={heroId} vehicle={vehicle} crashed={Boolean(crashed)} form={form} /></span>
        <span className={styles.body}><Body vehicle={vehicle} color={color} form={form} /></span>
        <Front vehicle={vehicle} />
        {drifting && <span className={styles.fx} aria-hidden="true"><i /><i /><i /><b /></span>}
      </span>
    </span>
  );
}
