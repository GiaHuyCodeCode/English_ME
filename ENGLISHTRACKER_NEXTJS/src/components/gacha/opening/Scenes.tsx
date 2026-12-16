import type { CSSProperties, ReactNode } from 'react';
import { SceneBackdrop } from './SceneBackdrop';
import type { SceneId } from './scene';
import styles from './Scenes.module.css';

// The doorway at the end of the corridor, in percent of the screen. The HTML door box uses the same numbers.
/** The most the camera ever zooms in; the doorway is built this much larger so it only ever shrinks. */
export const MAX_ZOOM = 7.5;

export const DOOR = { x1: 42, y1: 36, x2: 58, y2: 58 } as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const RUNGS = [0.28, 0.5, 0.68, 0.82];

/** Four walls running into a lit doorway, drawn in one SVG so it scales to any screen. */
export function Tunnel({ neon, wall, rays, children, camClass, camStyle, doorClass, doorStyle }: {
  neon: string; wall: string; rays?: boolean; children: ReactNode; camClass?: string; camStyle?: CSSProperties;
  doorClass?: string; doorStyle?: CSSProperties;
}) {
  const { x1, y1, x2, y2 } = DOOR;
  const screen = (side: 'l' | 'r') => {
    const a1 = 0.16, a2 = 0.74;
    const x = (a: number) => (side === 'l' ? lerp(0, x1, a) : lerp(100, x2, a));
    const top = (a: number) => lerp(0, y1, a) + (lerp(100, y2, a) - lerp(0, y1, a)) * 0.14;
    const bot = (a: number) => lerp(100, y2, a) - (lerp(100, y2, a) - lerp(0, y1, a)) * 0.14;
    return `${x(a1)},${top(a1)} ${x(a2)},${top(a2)} ${x(a2)},${bot(a2)} ${x(a1)},${bot(a1)}`;
  };
  return (
    <div className={styles.tunnel} style={{ '--neon': neon, '--wall': wall } as CSSProperties} aria-hidden>
      <div className={`${styles.cam} ${camClass ?? ''}`} style={camStyle}>
        <svg className={styles.hall} viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="wl" x1="0" x2="1"><stop offset="0" stopColor="var(--wall)" stopOpacity=".22" /><stop offset="1" stopColor="var(--wall)" stopOpacity=".05" /></linearGradient>
            <linearGradient id="wr" x1="1" x2="0"><stop offset="0" stopColor="var(--wall)" stopOpacity=".22" /><stop offset="1" stopColor="var(--wall)" stopOpacity=".05" /></linearGradient>
            <linearGradient id="sl" x1="0" x2="1"><stop offset="0" stopColor="var(--wall)" stopOpacity=".95" /><stop offset=".6" stopColor="var(--neon)" stopOpacity=".55" /><stop offset="1" stopColor="var(--wall)" stopOpacity=".1" /></linearGradient>
            <linearGradient id="sr" x1="1" x2="0"><stop offset="0" stopColor="var(--wall)" stopOpacity=".95" /><stop offset=".6" stopColor="var(--neon)" stopOpacity=".55" /><stop offset="1" stopColor="var(--wall)" stopOpacity=".1" /></linearGradient>
            <linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#0c0e14" /><stop offset="1" stopColor="var(--wall)" stopOpacity=".3" /></linearGradient>
            <linearGradient id="ce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07080c" /><stop offset="1" stopColor="var(--wall)" stopOpacity=".25" /></linearGradient>
          </defs>
          <rect width="100" height="100" fill="#06070b" />
          <polygon points={`0,0 ${x1},${y1} ${x1},${y2} 0,100`} fill="url(#wl)" />
          <polygon points={`100,0 ${x2},${y1} ${x2},${y2} 100,100`} fill="url(#wr)" />
          <polygon points={`0,0 100,0 ${x2},${y1} ${x1},${y1}`} fill="url(#ce)" />
          <polygon points={`0,100 100,100 ${x2},${y2} ${x1},${y2}`} fill="url(#fl)" />
          <polygon points={screen('l')} fill="url(#sl)" />
          <polygon points={screen('r')} fill="url(#sr)" />
          {RUNGS.map((t) => (
            <rect key={t} x={lerp(0, x1, t)} y={lerp(0, y1, t)} width={lerp(100, x2 - x1, t)} height={lerp(100, y2 - y1, t)}
              className={styles.rung} style={{ opacity: 0.25 + t * 0.7 }} />
          ))}
          <g className={styles.neonLines}>
            <line x1="0" y1="0" x2={x1} y2={y1} />
            <line x1="100" y1="0" x2={x2} y2={y1} />
            <line x1="0" y1="100" x2={x1} y2={y2} />
            <line x1="100" y1="100" x2={x2} y2={y2} />
            <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} />
          </g>
        </svg>
        {rays && <div className={styles.rays} />}
      </div>
      {/* The doorway is laid out at its largest size and scaled down, never up: scaling up a small layer is what blurred the text. */}
      <div className={styles.door}>
        <div className={`${styles.doorZoom} ${doorClass ?? ''}`} style={doorStyle}>{children}</div>
      </div>
    </div>
  );
}

/** The reveal stage: truss and spotlights above, a lit floor below, a curved board behind the podium. */
export function StageSet({ accent, hot, dark, scene, board, backdrop }: { accent: string; hot: string; dark: string; scene: SceneId; board?: ReactNode; backdrop?: ReactNode }) {
  const beams = scene === 'blades' || scene === 'arcane' || scene === 'grid' || scene === 'spirit';
  return (
    <div className={styles.stageSet} style={{ '--neon': hot, '--wall': accent } as CSSProperties} aria-hidden>
      <SceneBackdrop scene={scene} dark={dark} main={accent} hot={hot} />
      {backdrop}
      {beams && <div className={styles.beams}>{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>}
      <div className={styles.truss} />
      <div className={styles.board}>{board}</div>
      <div className={styles.floor} />
      <div className={`${styles.pyro} ${styles.pyroL}`} />
      <div className={`${styles.pyro} ${styles.pyroR}`} />
      <div className={styles.podium} />
    </div>
  );
}
