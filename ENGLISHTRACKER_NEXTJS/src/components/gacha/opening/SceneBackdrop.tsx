import type { CSSProperties } from 'react';
import { starField, type SceneId } from './scene';
import styles from './SceneBackdrop.module.css';

const IDX = [0, 1, 2, 3, 4, 5, 6, 7];
const STARS = starField(70, 7);

/** The scene behind the reveal board: pure CSS, only transform and opacity animate. */
export function SceneBackdrop({ scene, dark, main, hot }: { scene: SceneId; dark: string; main: string; hot: string }) {
  const vars = { '--dark': dark, '--main': main, '--hot': hot } as CSSProperties;
  return (
    <div className={`${styles.scene} ${styles[scene]}`} style={vars} data-scene={scene} aria-hidden>
      {IDX.map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
      {(scene === 'void' || scene === 'monarch') && <b className={styles.stars} style={{ boxShadow: STARS }} />}
      {scene === 'monarch' && <span className={styles.arise}>ARISE</span>}
    </div>
  );
}
