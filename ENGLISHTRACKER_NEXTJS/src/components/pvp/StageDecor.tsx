import type { CSSProperties } from 'react';
import styles from './StageDecor.module.css';

/** Where the lanterns, lights and braziers hang, as percent across the stage. */
const LANTERNS = [14, 30, 70, 86];
const STRING_LIGHTS = [8, 18, 28, 38, 48, 58, 68, 78, 88];
const BUILDINGS = [
  { left: 0, width: 12, height: 22 }, { left: 13, width: 9, height: 32 }, { left: 23, width: 14, height: 18 },
  { left: 63, width: 12, height: 30 }, { left: 76, width: 10, height: 20 }, { left: 87, width: 13, height: 27 },
];

function Rig() {
  return (
    <div className={styles.rig}>
      <i className={styles.truss} />
      {Array.from({ length: 7 }, (_, i) => <b key={i} className={styles.lamp} style={{ left: `${8 + i * 14.7}%`, ['--n' as string]: i } as CSSProperties} />)}
    </div>
  );
}

/** The set dressing of one stage theme: flat shapes only, behind the dancers. */
export function StageDecor({ theme }: { theme: 'dojo' | 'rooftop' | 'temple' }) {
  return (
    <div className={`${styles.decor} ${styles[theme]}`} aria-hidden="true">
      <Rig />
      {theme === 'dojo' && (
        <>
          <i className={styles.banner} />
          {LANTERNS.map((x, i) => <span key={x} className={styles.lantern} style={{ left: `${x}%`, ['--n' as string]: i } as CSSProperties}><i /><b /></span>)}
          <i className={styles.shoji} />
        </>
      )}
      {theme === 'rooftop' && (
        <>
          {BUILDINGS.map((b) => <i key={b.left} className={styles.building} style={{ left: `${b.left}%`, width: `${b.width}%`, height: `${b.height}cqw` }} />)}
          <i className={styles.wire} />
          {STRING_LIGHTS.map((x, i) => <b key={x} className={styles.bulb} style={{ left: `${x}%`, ['--n' as string]: i } as CSSProperties} />)}
          <i className={styles.rail} />
        </>
      )}
      {theme === 'temple' && (
        <>
          <span className={`${styles.pillar} ${styles.pillarL}`}><i /></span>
          <span className={`${styles.pillar} ${styles.pillarR}`}><i /></span>
          <span className={`${styles.brazier} ${styles.brazierL}`}><b /><i /></span>
          <span className={`${styles.brazier} ${styles.brazierR}`}><b /><i /></span>
          <i className={styles.arch} />
        </>
      )}
      <i className={styles.floor} />
    </div>
  );
}
