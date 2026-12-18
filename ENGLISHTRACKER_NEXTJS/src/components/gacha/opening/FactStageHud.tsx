'use client';

import type { CSSProperties } from 'react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import type { Fact } from '@/lib/gacha/facts';
import { HeroSprite } from '../HeroSprite';
import { RANK_ORDER, RANKS } from '@/lib/gacha/rank';
import { factAccentHue, resolveFactDisplay, shouldRevealVi, type StageTone } from './fact-stage';
import { WeaponForgeCanvas } from './WeaponForgeCanvas';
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

  const hudStyle = {
    '--fact-hue': accentHue,
    '--hero-dark': dark,
    '--hero-main': main,
    '--hero-hot': hot,
  } as CSSProperties;

  const liveAnnouncement = `${fact.label.en}: ${display.value.en}${display.note ? `. ${display.note.en}` : ''}`;

  const viText = (t: { vi?: string } | undefined, cls: string) =>
    t?.vi ? <span className={`${cls} ${viClass}`} aria-hidden={!viVisible}>{t.vi}</span> : null;

  const tag = (
    <div className={styles.tag}>
      <span>{fact.label.en}</span>
      {fact.label.vi && <span className={`${styles.tagVi} ${viClass}`} aria-hidden={!viVisible}>{fact.label.vi}</span>}
    </div>
  );

  const stats = fact.stats?.length ? (
    <dl className={styles.stats}>
      {fact.stats.map((st) => (
        <div key={st.label.en} className={styles.stat}>
          <dt>{st.label.en}{viText(st.label, styles.statVi)}</dt>
          <dd>{st.value.en}{st.value.vi && <small className={`${viClass}`} aria-hidden={!viVisible}> · {st.value.vi}</small>}</dd>
        </div>
      ))}
    </dl>
  ) : null;

  return (
    <div className={styles.hud} style={hudStyle} data-fact={factIndex} data-tone={tone}>
      <div className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
      <i key={`et-${factIndex}`} className={styles.edgeTop} aria-hidden="true" />
      <i key={`eb-${factIndex}`} className={styles.edgeBot} aria-hidden="true" />
      <div key={`copy-${factIndex}`} className={styles.copy}>
        <div className={styles.body}>
          {tag}
          {factIndex === 1 && (
            <div className={styles.art} aria-hidden="true">
              <WeaponForgeCanvas heroId={hero.id} accentHue={accentHue} className={styles.weaponCanvas} />
            </div>
          )}
          {factIndex === 3 && (
            <div className={`${styles.art} ${styles.silhouette}`} aria-hidden="true">
              <HeroSprite heroId={hero.id} form={form} scale={portrait ? 3 : 4} eager label="" />
            </div>
          )}
          <div className={styles.value}>
            <span className={styles.valueEn} data-long={display.value.en.length > 14 || undefined}>{display.value.en}</span>
            {display.value.vi && <span className={`${styles.valueVi} ${viClass}`} aria-hidden={!viVisible}>{display.value.vi}</span>}
          </div>
          {factIndex === 0 && (
            <ol className={styles.ladder} aria-hidden="true">
              {RANK_ORDER.map((id) => <li key={id} data-on={id === display.rankId || undefined} style={id === display.rankId ? { background: RANKS[id].hue } : undefined} />)}
            </ol>
          )}
          {display.note && (
            <p className={styles.note}>
              {display.note.en}
              {display.note.vi && <span className={`${styles.noteVi} ${viClass}`} aria-hidden={!viVisible}>{display.note.vi}</span>}
            </p>
          )}
          {stats}
          {factIndex === 3 && fact.clue && <div className={styles.clue} aria-hidden="true">{fact.clue}</div>}
        </div>
      </div>
    </div>
  );
}
