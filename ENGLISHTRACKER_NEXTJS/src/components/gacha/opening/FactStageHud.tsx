'use client';

import type { CSSProperties } from 'react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import type { Fact } from '@/lib/gacha/facts';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import { RANK_ORDER, RANKS } from '@/lib/gacha/rank';
import { factAccentHue, resolveFactDisplay, shouldRevealVi, type StageTone } from './fact-stage';
import { FactionCrest } from '../FactionCrest';
import styles from './FactStageHud.module.css';

interface Props {
  hero: HeroCatalogEntry;
  fact: Fact;
  factIndex: number;
  form: number;
  tone: StageTone;
  palette: readonly [string, string, string];
  speed: number;
  isNew: boolean;
  reducedMotion: boolean;
  beatElapsed: number;
  portrait: boolean;
}

export function FactStageHud({
  hero,
  fact,
  factIndex,
  form,
  tone,
  palette,
  speed,
  isNew,
  reducedMotion,
  beatElapsed,
  portrait,
}: Props) {
  const [dark, main, hot] = palette;
  const accentHue = factAccentHue(hero, factIndex, tone, main, hot);
  const viVisible = shouldRevealVi({ speed, isNew, reducedMotion, beatElapsed });
  const viClass = viVisible ? styles.viShown : styles.viHidden;
  const display = resolveFactDisplay(fact, hero, factIndex, tone);
  const sameWork = HERO_CATALOG.filter((h) => h.work === hero.work);

  const hudStyle = {
    '--fact-hue': accentHue,
    '--hero-dark': dark,
    '--hero-main': main,
    '--hero-hot': hot,
  } as CSSProperties;

  const liveAnnouncement = `${fact.label.en}: ${display.value.en}${display.note ? `. ${display.note.en}` : ''}`;

  const tag = (
    <div className={styles.tag}>
      <span>{fact.label.en}</span>
      {fact.label.vi && <span className={`${styles.tagVi} ${viClass}`} aria-hidden={!viVisible}>{fact.label.vi}</span>}
    </div>
  );

  return (
    <div className={styles.hud} style={hudStyle} data-fact={factIndex} data-tone={tone}>
      <div className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
      <i className={styles.band} aria-hidden="true" />
      <i className={`${styles.band} ${styles.bandB}`} aria-hidden="true" />
      <div key={`copy-${factIndex}`} className={styles.copy}>
        <div className={styles.body}>
          {tag}
          {factIndex === 1 && <FactionCrest school={hero.school} size={72} />}
          {factIndex === 3 && (
            <div className={styles.seriesCount} aria-hidden="true">
              <div className={styles.seriesPips}>
                {sameWork.slice(0, 18).map((h) => <i key={h.id} data-me={h.id === hero.id || undefined} />)}
              </div>
              <span className={styles.seriesNote}>{sameWork.length} hero cùng bộ phim</span>
            </div>
          )}
          <div className={styles.value}>
            <span className={styles.valueEn} data-long={display.value.en.length > 14 || undefined} data-xlong={display.value.en.length > 24 || undefined}>{display.value.en}</span>
            {display.value.vi && <span className={`${styles.valueVi} ${viClass}`} aria-hidden={!viVisible}>{display.value.vi}</span>}
          </div>
          {factIndex === 0 && (
            <ol className={styles.ladder} aria-hidden="true">
              {RANK_ORDER.map((id) => <li key={id} data-on={id === display.rankId || undefined} style={id === display.rankId ? { background: RANKS[id].hue } : undefined} />)}
            </ol>
          )}
          {factIndex === 3 && fact.clue && <div className={styles.clue} aria-hidden="true">{fact.clue}</div>}
        </div>
      </div>
    </div>
  );
}
