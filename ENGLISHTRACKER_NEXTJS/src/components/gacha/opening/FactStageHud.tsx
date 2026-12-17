'use client';

import type { CSSProperties } from 'react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import type { Fact } from '@/lib/gacha/facts';
import { HeroSprite } from '../HeroSprite';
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

  const renderLabel = () => (
    <div className={styles.labelRow}>
      <span>{fact.label.en}</span>
      {fact.label.vi && (
        <span className={`${styles.labelVi} ${viClass}`} aria-hidden={!viVisible}>
          · {fact.label.vi}
        </span>
      )}
    </div>
  );

  return (
    <div className={styles.hud} style={hudStyle}>
      <div className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
      {factIndex === 0 && <div className={styles.antiGlare} aria-hidden="true" />}
      <div key={`ef-${factIndex}`} className={styles.edgeFlash} aria-hidden="true" />

      {factIndex === 0 && (
        <div key="f0" className={`${styles.stageCard} ${tone === 'gold' ? styles.stageGold : ''}`}>
          {renderLabel()}
          <div className={styles.crestBox} aria-hidden="true">
            <span className={styles.crestGlyph}>{display.rankIcon}</span>
          </div>
          <div className={styles.valueEn}>{display.value.en}</div>
          {display.value.vi && (
            <div className={`${styles.valueVi} ${viClass}`} aria-hidden={!viVisible}>
              {display.value.vi}
            </div>
          )}
          {display.note && (
            <div className={styles.noteBlock}>
              <div className={styles.noteEn}>{display.note.en}</div>
              {display.note.vi && (
                <div className={`${styles.noteVi} ${viClass}`} aria-hidden={!viVisible}>
                  {display.note.vi}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {factIndex === 1 && (
        <div key="f1" className={`${styles.stageCard} ${tone === 'gold' ? styles.stageGold : ''}`}>
          {renderLabel()}
          <div className={styles.weaponStage} aria-hidden="true">
            <div className={styles.weaponSlash} />
            <WeaponForgeCanvas heroId={hero.id} accentHue={accentHue} className={styles.weaponCanvas} />
          </div>
          <div className={styles.valueEn}>{display.value.en}</div>
          {display.value.vi && (
            <div className={`${styles.valueVi} ${viClass}`} aria-hidden={!viVisible}>
              {display.value.vi}
            </div>
          )}
        </div>
      )}

      {factIndex === 2 && (
        <div key="f2" className={`${styles.stageCard} ${styles.cutinCard} ${tone === 'gold' ? styles.stageGold : ''}`}>
          <div className={styles.cutinBand}>
            <div className={styles.cutinStripeTop} aria-hidden="true" />
            {renderLabel()}
            <div className={styles.ultiName}>{display.value.en}</div>
            <div className={styles.cutinStripeBot} aria-hidden="true" />
          </div>
        </div>
      )}

      {factIndex === 3 && (
        <div key="f3" className={`${styles.stageCard} ${tone === 'gold' ? styles.stageGold : ''}`}>
          {renderLabel()}
          <div className={styles.portalFrame}>
            <div className={styles.silhouetteWrap} aria-hidden="true">
              <HeroSprite heroId={hero.id} form={form} scale={portrait ? 2 : 3} eager label="" />
            </div>
          </div>
          <div className={styles.valueEn}>{display.value.en}</div>
        </div>
      )}
    </div>
  );
}
