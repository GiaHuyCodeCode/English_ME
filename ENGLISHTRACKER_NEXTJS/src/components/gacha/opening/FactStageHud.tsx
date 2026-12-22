'use client';

import type { CSSProperties } from 'react';
import { Crown, Flag, Ghost, HandFist, Lightbulb, Lock, Moon, Star, Swords, type LucideIcon } from 'lucide-react';
import { HERO_PALETTE } from '@/components/exercises/vocabulary-blocks/hero-palettes';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import type { Fact, Text } from '@/lib/gacha/facts';
import { RANK_ORDER, RANKS, type RankId } from '@/lib/gacha/rank';
import { onAccent, resolveFactDisplay, seriesPosters, shouldRevealVi, type FactTheme, type StageTone } from './fact-stage';
import { FACTION_ICON } from '../FactionCrest';
import { HeroSprite } from '../HeroSprite';
import styles from './FactStageHud.module.css';

const RANK_ICON: Readonly<Record<RankId, LucideIcon>> = {
  cong_pha: HandFist, dai_ma_vuong: Moon, chua_te: Crown, kiem_thanh: Swords,
  linh_vuong: Ghost, hien_gia: Lightbulb, hiep_si_doan: Flag, huyen_thoai: Star,
};

interface Props {
  hero: HeroCatalogEntry;
  fact: Fact;
  factIndex: number;
  tone: StageTone;
  theme: FactTheme;
  palette: readonly [string, string, string];
  speed: number;
  isNew: boolean;
  reducedMotion: boolean;
  beatElapsed: number;
  /** Heroes the student already owns; any other hero of the series stays a locked card. */
  ownedIds: ReadonlySet<string>;
}

/** The lit room at the end of the corridor. Each fact has its own colours and its own picture, over a dark shelf with one supporting detail. */
export function FactStageHud({ hero, fact, factIndex, tone, theme, palette, speed, isNew, reducedMotion, beatElapsed, ownedIds }: Props) {
  const [dark, main, hot] = palette;
  const viVisible = shouldRevealVi({ speed, isNew, reducedMotion, beatElapsed });
  const viClass = viVisible ? styles.viShown : styles.viHidden;
  const display = resolveFactDisplay(fact, hero, factIndex, tone);
  const stat = fact.stats?.[0];
  const longest = Math.max(...display.value.en.split(/\s+/).map((w) => w.length));

  const style = {
    '--plate': theme.plate,
    '--ink': theme.ink,
    '--frame': theme.frame,
    '--frame-ink': theme.frameInk,
    '--hero-dark': dark,
    '--hero-main': main,
    '--hero-hot': hot,
  } as CSSProperties;

  const both = (t: Text) => (t.vi ? `${t.en} · ${t.vi}` : t.en);
  const value = (
    <div className={styles.value}>
      <span className={styles.valueEn} style={{ '--long': longest, '--len': display.value.en.length } as CSSProperties}>{display.value.en}</span>
      {display.value.vi && <span className={`${styles.valueVi} ${viClass}`} aria-hidden={!viVisible}>{display.value.vi}</span>}
    </div>
  );

  let picture: React.ReactNode;
  let shelf: React.ReactNode;

  if (factIndex === 0 || factIndex === 1) {
    const Emblem = factIndex === 0 ? RANK_ICON[display.rankId] : FACTION_ICON[hero.school];
    picture = (
      <>
        <Emblem className={styles.shadowEmblem} strokeWidth={1.5} aria-hidden="true" />
        <div className={styles.split}>
          <span className={styles.emblem} aria-hidden="true"><Emblem strokeWidth={2} /></span>
          {value}
        </div>
      </>
    );
    shelf = factIndex === 0 ? (
      <ol className={styles.ranks} aria-hidden="true">
        {RANK_ORDER.map((id, i) => {
          const Icon = RANK_ICON[id];
          return (
            <li key={id} data-on={id === display.rankId || undefined} style={{ '--hue': RANKS[id].hue, '--i': i } as CSSProperties}>
              <Icon strokeWidth={2.25} />
            </li>
          );
        })}
      </ol>
    ) : (
      <p className={styles.line}>{display.note?.en}</p>
    );
  } else if (factIndex === 2) {
    picture = (
      <>
        <i className={`${styles.slash} ${styles.slashA}`} aria-hidden="true" />
        <i className={`${styles.slash} ${styles.slashB}`} aria-hidden="true" />
        <i className={`${styles.slash} ${styles.slashC}`} aria-hidden="true" />
        <div className={styles.slab}>{value}</div>
      </>
    );
    shelf = stat && (
      <p className={styles.line}>
        <span className={styles.lineLabel}>{both(stat.label)}</span>
        <b>{stat.value.en}</b>
      </p>
    );
  } else {
    const { owned, locked } = seriesPosters(hero, ownedIds);
    const cards: (HeroCatalogEntry | 'locked' | 'mystery')[] = [...owned, ...Array<'locked'>(locked).fill('locked')];
    cards.splice(Math.ceil(cards.length / 2), 0, 'mystery');
    const words = (fact.clue ?? '').split('   ').filter(Boolean).map((w) => w.split(' '));
    const letters = words.reduce((n, w) => n + w.length, 0) + (words.length - 1) * 0.6;
    picture = (
      <div className={styles.cinema}>
        <div className={styles.posters} aria-hidden="true" style={{ '--cards': cards.length } as CSSProperties}>
          {cards.map((h, i) => {
            const at = i - (cards.length - 1) / 2;
            const known = typeof h === 'object' ? h : null;
            const hue = known ? (HERO_PALETTE[known.id]?.[1] ?? main) : theme.frame;
            const look = h === 'mystery' ? styles.mystery : h === 'locked' ? styles.locked : '';
            return (
              <span key={i} className={`${styles.poster} ${look}`} style={{ '--at': at, '--i': i, '--hue': hue, '--hue-ink': onAccent(hue) } as CSSProperties}>
                {known ? <HeroSprite heroId={known.id} form={1} scale={6} eager /> : h === 'locked' ? <Lock strokeWidth={2.25} /> : '?'}
              </span>
            );
          })}
        </div>
        {value}
      </div>
    );
    shelf = (
      <div className={styles.tiles} aria-hidden="true" style={{ '--n': letters, '--longest': Math.max(...words.map((w) => w.length)) } as CSSProperties}>
        {words.map((w, i) => (
          <span key={i}>{w.map((ch, j) => <i key={j} data-open={ch !== '_' || undefined}>{ch === '_' ? '' : ch}</i>)}</span>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.hud} style={style} data-fact={factIndex} data-tone={tone}>
      <div className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {`${fact.label.en}: ${display.value.en}${display.note ? `. ${display.note.en}` : ''}`}
      </div>
      <div key={factIndex} className={styles.room}>
        <div className={styles.picture}>{picture}</div>
        <div className={styles.shelf}>{shelf}</div>
        <div className={styles.sign}>
          <b>{fact.label.en}</b>
          {fact.label.vi && <span>{fact.label.vi}</span>}
        </div>
      </div>
    </div>
  );
}
