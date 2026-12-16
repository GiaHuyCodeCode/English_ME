'use client';

import type { CSSProperties } from 'react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import { RANKS } from '@/lib/gacha/rank';
import { HeroArt } from '../HeroArtCard';
import { spinState } from './card-spin';
import styles from './OpeningStage.module.css';

interface Props {
  hero: HeroCatalogEntry;
  star: number;
  /** Seconds into the cardSpin beat, and the beat's length. */
  local: number;
  dur: number;
  legendary: boolean;
  reducedMotion: boolean;
}

/**
 * The card that spins out of the corridor before the stage appears. Its back carries the rank colour only (no hero
 * shows while it spins); the artwork turns up on the last half turn, then the card zooms to fill the screen and a
 * white flash hands over to the stage.
 */
export function SpinCard({ hero, star, local, dur, legendary, reducedMotion }: Props) {
  const s = spinState(local, dur, legendary, reducedMotion);
  const rank = RANKS[hero.rank];
  const vars = { '--rk': rank.hue } as CSSProperties;
  const back = <div className={styles.spinBack}><i aria-hidden="true">★</i></div>;
  return (
    <div className={styles.spinWrap} style={vars} aria-hidden="true">
      <div className={styles.spinGlow} style={{ opacity: s.glow, width: `${60 + s.glow * 90}vmin`, height: `${60 + s.glow * 90}vmin` }} />
      <div
        className={styles.spinCard}
        style={{ transform: `translateY(${(1 - s.rise) * 55}vh) scale(${s.scale}) rotateY(${s.angle}deg)` }}
      >
        <div className={styles.spinFace}>{back}</div>
        {s.reveal ? (
          <div className={`${styles.spinFace} ${styles.spinFront}`} style={{ transform: 'rotateY(180deg)' }}>
            <HeroArt hero={hero} star={star} />
            <div className={styles.spinScrim} />
            <div className={styles.spinName}>
              <b>{hero.name}</b>
              <span>{rank.vi}</span>
            </div>
            <div className={styles.spinShine} style={{ transform: `translateX(${s.shine}%)` }} />
          </div>
        ) : (
          <div className={styles.spinFace} style={{ transform: 'rotateY(180deg)' }}>{back}</div>
        )}
      </div>
      <div className={styles.spinWhite} style={{ opacity: s.white }} />
    </div>
  );
}
