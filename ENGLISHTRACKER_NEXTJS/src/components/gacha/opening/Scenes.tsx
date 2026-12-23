import type { CSSProperties, ReactNode } from 'react';
import { SceneBackdrop } from './SceneBackdrop';
import type { SceneId } from './scene';
import styles from './Scenes.module.css';

// The doorway at the end of the corridor, in percent of the screen. The HTML door box uses the same numbers.
/** The most the camera ever zooms in; the doorway is built this much larger so it only ever shrinks. */
export const MAX_ZOOM = 7.5;

export const DOOR = { x1: 42, y1: 36, x2: 58, y2: 58 } as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const RUNGS = [0.2, 0.42, 0.62, 0.78];
const COURSES = [0.12, 0.26, 0.42, 0.58, 0.74, 0.88];
const DEPTHS = [0, ...RUNGS, 1];
const ROWS = [0, ...COURSES, 1];

/** Coloured glass set into the walls: the cells between the ribs and the brick courses, a fixed pattern in two colours. */
const PANES = DEPTHS.slice(0, -1).flatMap((_, i) => ROWS.slice(0, -1).flatMap((__, j) => {
  const pick = (i * 3 + j * 2) % 7;
  if (pick === 1 || pick === 4 || pick === 6) return [];
  const at = (side: 'l' | 'r', d: number, r: number) => {
    const x = side === 'l' ? lerp(0, DOOR.x1, d) : lerp(100, DOOR.x2, d);
    return `${x.toFixed(2)},${lerp(100 * r, lerp(DOOR.y1, DOOR.y2, r), d).toFixed(2)}`;
  };
  const quad = (side: 'l' | 'r') => [at(side, DEPTHS[i], ROWS[j]), at(side, DEPTHS[i + 1], ROWS[j]), at(side, DEPTHS[i + 1], ROWS[j + 1]), at(side, DEPTHS[i], ROWS[j + 1])].join(' ');
  return [{ key: `${i}-${j}`, l: quad('l'), r: quad('r'), tone: pick === 3 ? 'frame' : pick === 5 ? 'light' : 'wall' }];
}));

/** A wall torch drawn in whole pixels (8 x 14). Two flame frames swap in steps, so it flickers like sprite art, not like a glow. */
function Torch({ side }: { side: 'l' | 'r' }) {
  return (
    <svg className={`${styles.torch} ${side === 'l' ? styles.torchL : styles.torchR}`} viewBox="0 0 8 14" shapeRendering="crispEdges" aria-hidden>
      <rect x="3" y="7" width="2" height="7" fill="#3b2a1c" />
      <rect x="2" y="6" width="4" height="2" fill="#5a4330" />
      <g className={styles.flameA}>
        <rect x="3" y="0" width="2" height="1" fill="#ffd27a" />
        <rect x="2" y="1" width="4" height="2" fill="#f59a3c" />
        <rect x="2" y="3" width="4" height="3" fill="#e0602a" />
        <rect x="3" y="2" width="2" height="3" fill="#ffe9a8" />
      </g>
      <g className={styles.flameB}>
        <rect x="4" y="0" width="1" height="2" fill="#ffd27a" />
        <rect x="2" y="2" width="4" height="1" fill="#f59a3c" />
        <rect x="1" y="3" width="6" height="3" fill="#e0602a" />
        <rect x="3" y="3" width="2" height="2" fill="#ffe9a8" />
      </g>
    </svg>
  );
}

/** A stone vault that runs back to an arched alcove. Brick courses and ribs converge on the alcove; one warm torch tone lights it. */
export function Tunnel({ neon, wall, children, camClass, camStyle, doorClass, doorStyle }: {
  neon: string; wall: string; rays?: boolean; children: ReactNode; camClass?: string; camStyle?: CSSProperties;
  doorClass?: string; doorStyle?: CSSProperties;
}) {
  const { x1, y1, x2, y2 } = DOOR;
  return (
    <div className={styles.tunnel} style={{ '--neon': neon, '--wall': wall } as CSSProperties} aria-hidden>
      <div className={`${styles.cam} ${camClass ?? ''}`} style={camStyle}>
        <svg className={styles.hall} viewBox="0 0 100 100" preserveAspectRatio="none">
          <rect width="100" height="100" style={{ fill: 'color-mix(in srgb, var(--wall) 14%, #0f0d16)' }} />
          <polygon points={`0,0 ${x1},${y1} ${x1},${y2} 0,100`} style={{ fill: 'color-mix(in oklab, var(--wall) 24%, #17122b)' }} />
          <polygon points={`100,0 ${x2},${y1} ${x2},${y2} 100,100`} style={{ fill: 'color-mix(in oklab, var(--wall) 20%, #15112a)' }} />
          {PANES.map((p) => (
            <g key={p.key} className={styles.pane} data-tone={p.tone}><polygon points={p.l} /><polygon points={p.r} /></g>
          ))}
          <polygon points={`0,0 100,0 ${x2},${y1} ${x1},${y1}`} style={{ fill: 'color-mix(in srgb, var(--wall) 10%, #0a090f)' }} />
          <polygon points={`0,100 100,100 ${x2},${y2} ${x1},${y2}`} style={{ fill: 'color-mix(in oklab, var(--wall) 14%, #120f1f)' }} />
          {/* the carpet, in the colour of the door frame */}
          <polygon points={`22,100 78,100 ${lerp(x1, x2, 0.72)},${y2} ${lerp(x1, x2, 0.28)},${y2}`} style={{ fill: 'color-mix(in oklab, var(--neon) 72%, #17122b)' }} />
          <polygon points={`30,100 70,100 ${lerp(x1, x2, 0.66)},${y2} ${lerp(x1, x2, 0.34)},${y2}`} style={{ fill: 'color-mix(in oklab, var(--wall) 78%, #17122b)' }} />
          {/* brick courses: lines from the screen edge into the alcove */}
          <g className={styles.courses}>
            {COURSES.map((c) => (
              <g key={c}>
                <line x1="0" y1={lerp(0, 100, c)} x2={x1} y2={lerp(y1, y2, c)} />
                <line x1="100" y1={lerp(0, 100, c)} x2={x2} y2={lerp(y1, y2, c)} />
              </g>
            ))}
            {[0, 0.2, 0.4, 0.6, 0.8, 1].map((c) => (
              <line key={`f${c}`} x1={lerp(-45, 145, c)} y1="100" x2={lerp(x1, x2, c)} y2={y2} />
            ))}
          </g>
          {/* stone ribs: each arch ring is a little nearer the alcove and a little lighter */}
          {RUNGS.map((t) => (
            <rect key={t} x={lerp(0, x1, t)} y={lerp(0, y1, t)} width={lerp(100, x2 - x1, t)} height={lerp(100, y2 - y1, t)}
              className={styles.rib} style={{ strokeOpacity: 0.55 + t * 0.4 }} />
          ))}
          {/* the rounded frame leaves the corners of the doorway rectangle uncovered: paint them like the ceiling and floor beside them */}
          <path d={`M${x1},${y1} h3 a3,3 0 0 0 -3,3 Z M${x2},${y1} h-3 a3,3 0 0 1 3,3 Z`} style={{ fill: 'color-mix(in srgb, var(--wall) 10%, #0a090f)' }} />
          <path d={`M${x1},${y2} h3 a3,3 0 0 1 -3,-3 Z`} style={{ fill: 'color-mix(in srgb, var(--wall) 34%, #1a1722)' }} />
          <path d={`M${x2},${y2} h-3 a3,3 0 0 0 3,-3 Z`} style={{ fill: 'color-mix(in srgb, var(--wall) 30%, #181520)' }} />
          <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} className={styles.frame} />
        </svg>
        <Torch side="l" />
        <Torch side="r" />
      </div>
      {/* The doorway is laid out at its largest size and scaled down, never up: scaling up a small layer is what blurred the text. */}
      <div className={styles.door}>
        <div className={`${styles.doorZoom} ${doorClass ?? ''}`} style={doorStyle}>{children}</div>
      </div>
    </div>
  );
}

/** The reveal stage: spotlights above, a lit floor below, a curved board behind the podium. */
export function StageSet({ accent, hot, dark, scene, board, backdrop }: { accent: string; hot: string; dark: string; scene: SceneId; board?: ReactNode; backdrop?: ReactNode }) {
  const beams = scene === 'blades' || scene === 'arcane' || scene === 'grid' || scene === 'spirit';
  return (
    <div className={styles.stageSet} style={{ '--neon': hot, '--wall': accent } as CSSProperties} aria-hidden>
      <SceneBackdrop scene={scene} dark={dark} main={accent} hot={hot} />
      {backdrop}
      {beams && <div className={styles.beams}>{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>}
      <div className={styles.board}>{board}</div>
      <div className={styles.floor} />
      <div className={`${styles.pyro} ${styles.pyroL}`} />
      <div className={`${styles.pyro} ${styles.pyroR}`} />
      <div className={styles.podium} />
    </div>
  );
}
