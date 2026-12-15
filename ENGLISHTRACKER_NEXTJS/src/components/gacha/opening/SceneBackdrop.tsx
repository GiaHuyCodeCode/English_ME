import type { CSSProperties } from 'react';
import { particleCount, starField, type SceneChoice } from './scene';
import styles from './SceneBackdrop.module.css';

const IDX = [0, 1, 2, 3, 4, 5, 6, 7];
const STARS = starField(70, 7);

/** The scene behind the reveal board: pure CSS, only transform and opacity animate. */
export function SceneBackdrop({ choice, tier, dark, main, hot }: { choice: SceneChoice; tier: number; dark: string; main: string; hot: string }) {
  const vars = { '--dark': dark, '--main': main, '--hot': hot } as CSSProperties;
  if (choice.kind === 'special') {
    const id = choice.id;
    return (
      <div className={`${styles.scene} ${styles[id]}`} style={vars} data-scene={id} aria-hidden>
        {IDX.map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
        {(id === 'void' || id === 'monarch') && <b className={styles.stars} style={{ boxShadow: STARS }} />}
        {id === 'monarch' && <span className={styles.arise}>ARISE</span>}
      </div>
    );
  }
  const { spec } = choice;
  const dv = {
    ...vars,
    '--sky1': spec.sky[0], '--sky2': spec.sky[1],
    '--cx': `${choice.cx}%`, '--cy': `${choice.cy}%`, '--cs': choice.scale,
    '--flip': choice.flip ? -1 : 1,
  } as CSSProperties;
  const n = particleCount(tier);
  return (
    <div className={`${styles.scene} ${styles.domain} ${styles[`core_${spec.core}`]} ${styles[`ground_${spec.ground}`]} ${styles[`fx_${spec.fx}`]}`}
      style={dv} data-scene={spec.core} aria-hidden>
      <b className={styles.coreEl} />
      <b className={styles.coreEl2} />
      <b className={styles.groundEl} />
      {IDX.slice(0, n).map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
    </div>
  );
}
