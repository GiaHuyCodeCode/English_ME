'use client';

import { useEffect, useRef } from 'react';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { seatedJoints, type SeatedView } from '@/lib/hero-3d/seated';
import type { Vehicle } from '@/lib/pvp/race';
import styles from './RaceVehicles.module.css';

/** Flat side-view vehicles drawn from simple shapes; `color` is the racer's colour. `front` is the layer in front of the hero. */
function Body({ vehicle, color }: { vehicle: Vehicle; color: string }) {
  if (vehicle === 'kart') {
    return (
      <svg viewBox="0 0 72 36" width="100%" aria-hidden="true">
        <rect x="6" y="15" width="60" height="12" rx="5" fill={color} />
        <rect x="46" y="10" width="18" height="8" rx="3" fill={color} />
        <rect x="14" y="11" width="9" height="6" rx="2" fill="#1f2433" opacity=".55" />
        <rect x="3" y="12" width="9" height="5" rx="2" fill="#1f2433" />
        <circle cx="19" cy="28" r="7" fill="#161a26" /><circle cx="19" cy="28" r="3" fill="#8b92a8" />
        <circle cx="53" cy="28" r="7" fill="#161a26" /><circle cx="53" cy="28" r="3" fill="#8b92a8" />
      </svg>
    );
  }
  if (vehicle === 'boat') {
    return (
      <svg viewBox="0 0 72 36" width="100%" aria-hidden="true">
        <path d="M3 17 H69 L58 30 H14 Z" fill={color} />
        <rect x="6" y="16" width="62" height="3" fill="#161a26" opacity=".3" />
        <rect x="30" y="17" width="12" height="3" rx="1" fill="#e8ecf5" />
        <path d="M2 33 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#e8f4ff" strokeWidth="2.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 72 36" width="100%" aria-hidden="true">
      <path d="M32 18 L20 6 H32 L44 18 Z" fill={color} opacity=".8" />
      <path d="M6 19 Q8 13 24 13 H56 Q70 14 70 20 Q70 26 56 26 H18 Q6 26 6 19 Z" fill={color} />
      <path d="M32 22 L18 33 H30 L42 22 Z" fill={color} opacity=".8" />
      <rect x="4" y="9" width="4" height="13" rx="1.5" fill="#161a26" />
    </svg>
  );
}

/** Behind the hero: the oar on the far side of the boat, so the rower pulls one on each side. */
function Back({ vehicle }: { vehicle: Vehicle }) {
  if (vehicle !== 'boat') return null;
  return (
    <svg viewBox="0 0 72 36" width="100%" className={styles.front} aria-hidden="true">
      <g className={styles.oarFar}>
        <line x1="40" y1="14" x2="62" y2="27" stroke="#6b431f" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="63" cy="28" rx="4" ry="1.8" transform="rotate(32 63 28)" fill="#8a5a2b" />
      </g>
    </svg>
  );
}

function Front({ vehicle }: { vehicle: Vehicle }) {
  if (vehicle === 'kart') {
    return (
      <svg viewBox="0 0 72 36" width="100%" className={styles.front} aria-hidden="true">
        <line x1="45" y1="22" x2="41" y2="12" stroke="#2b3145" strokeWidth="2" strokeLinecap="round" />
        <g className={styles.wheel}><ellipse cx="41" cy="11" rx="2.6" ry="5.5" fill="none" stroke="#161a26" strokeWidth="2" /></g>
      </svg>
    );
  }
  if (vehicle === 'boat') {
    return (
      <svg viewBox="0 0 72 36" width="100%" className={styles.front} aria-hidden="true">
        <g className={styles.oar}>
          <line x1="36" y1="15" x2="60" y2="30" stroke="#8a5a2b" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="61" cy="31" rx="4.5" ry="2" transform="rotate(32 61 31)" fill="#a9733a" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 72 36" width="100%" className={styles.front} aria-hidden="true" style={{ overflow: "visible" }}>
      <path d="M23 21 Q22 -21 41 -21 Q60 -21 59 21 Z" fill="#bfe3ff" opacity=".35" stroke="#fff" strokeWidth="1.4" />
      <g className={styles.yoke}><line x1="47" y1="21" x2="43" y2="13" stroke="#2b3145" strokeWidth="2" strokeLinecap="round" /></g>
      <g className={styles.prop}><ellipse cx="70.5" cy="19" rx="1.8" ry="9" fill="#1f2433" opacity=".6" /></g>
    </svg>
  );
}

export const SEATED_FRAME_MS = 1000 / 24;
const FRAME_MS = SEATED_FRAME_MS;

/** Draws the unarmed Roblox hero seated for `vehicle` into a 256x192 canvas; shared by the flat and the 3D views. */
export function paintSeatedHero(ctx: CanvasRenderingContext2D, heroId: string, vehicle: Vehicle, timeSec: number, crashed: boolean, view: SeatedView = 'side', steer = 0): void {
  drawHero3DToCanvas(ctx, {
    warriorId: heroId, form: 1, pose: 'idle', time: timeSec, useBake: false, noWeapon: true,
    danceJoints: seatedJoints(vehicle, timeSec, crashed, view, steer),
  });
}

/** The Roblox hero drawn seated, unarmed, redrawn at ~24 fps so the driving / rowing / flying moves play. */
function SeatedHero({ heroId, vehicle, crashed }: { heroId: string; vehicle: Vehicle; crashed: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const crashedRef = useRef(crashed);
  crashedRef.current = crashed;
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx || !is3DHeroId(heroId)) return;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < FRAME_MS) return;
      last = t;
      paintSeatedHero(ctx, heroId, vehicle, t / 1000, crashedRef.current);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [heroId, vehicle]);
  return <canvas ref={ref} width={256} height={192} className={styles.canvas} aria-hidden="true" />;
}

/** A hero seated in its vehicle: the hero sits between the body and the front layer, so the body hides the legs. */
export function RaceRider({ vehicle, color, heroId, crashed, drifting }: { vehicle: Vehicle; color: string; heroId: string; crashed?: boolean; drifting?: boolean }) {
  return (
    <span className={`${styles.rig} ${styles[vehicle]}`}>
      <span className={`${styles.slide} ${drifting ? styles.drift : ''}`}>
        <Back vehicle={vehicle} />
        <span className={styles.hero}><SeatedHero heroId={heroId} vehicle={vehicle} crashed={Boolean(crashed)} /></span>
        <span className={styles.body}><Body vehicle={vehicle} color={color} /></span>
        <Front vehicle={vehicle} />
        {drifting && <span className={styles.fx} aria-hidden="true"><i /><i /><i /><b /></span>}
      </span>
    </span>
  );
}
