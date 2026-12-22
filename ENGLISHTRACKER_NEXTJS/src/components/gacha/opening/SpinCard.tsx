'use client';

import type { CSSProperties } from 'react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import { FACTION_ICON } from '../FactionCrest';
import { frameColors } from '@/lib/gacha/factions';
import { spinState } from './card-spin';
import styles from './OpeningStage.module.css';

interface Props {
  hero: HeroCatalogEntry;
  /** Seconds into the cardSpin beat, and the beat's length. */
  local: number;
  dur: number;
  legendary: boolean;
  reducedMotion: boolean;
}

/**
 * The card that spins out of the corridor before the stage appears. Both faces carry the faction's colours and emblem only: the hero
 * stays hidden the whole time and first shows on the stage, once the card has zoomed to fill the screen and a white
 * flash hands over.
 */
export function SpinCard({ hero, local, dur, legendary, reducedMotion }: Props) {
  const s = spinState(local, dur, legendary, reducedMotion);
  const [main, sub] = frameColors(hero.school, hero.legendary);
  const Emblem = FACTION_ICON[hero.school];
  const vars = { '--rk': main, '--rk2': sub } as CSSProperties;
  const back = <div className={styles.spinBack}><i aria-hidden="true"><Emblem size="62%" strokeWidth={2} /></i></div>;
  return (
    <div className={styles.spinWrap} style={vars} aria-hidden="true">
      <div className={styles.spinGlow} style={{ opacity: s.glow, width: `${60 + s.glow * 90}vmin`, height: `${60 + s.glow * 90}vmin` }} />
      <div
        className={styles.spinCard}
        style={{ transform: `translateY(${(1 - s.rise) * 55}vh) scale(${s.scale}) rotateY(${s.angle}deg)` }}
      >
        <div className={styles.spinFace}>{back}</div>
        <div className={styles.spinFace} style={{ transform: 'rotateY(180deg)' }}>{back}</div>
      </div>
      <div className={styles.spinWhite} style={{ opacity: s.white }} />
    </div>
  );
}
