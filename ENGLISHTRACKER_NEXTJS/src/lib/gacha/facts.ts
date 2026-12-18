import type { HeroCatalogEntry } from './catalog';
import type { TeaserWord } from './teasers';
import { RANKS } from './rank';
import { HERO_CATALOG, heroesByWork } from './catalog';
import { SCHOOLS } from '../../components/exercises/vocabulary-blocks/hero-schools';

/** EN: English only. BI: English first, Vietnamese gloss for descriptive text (never for proper names). */
export type FactMode = 'EN' | 'BI';

export interface Text {
  en: string;
  vi?: string;
}

export interface Fact {
  kind: 'rank' | 'school' | 'ulti' | 'work';
  label: Text;
  value: Text;
  /** One short line under the value that explains it (bilingual in BI mode). */
  note?: Text;
  /** Small extra readouts shown beside the value (a clue each: how it fights, its first move, its series mates). */
  stats?: { label: Text; value: Text }[];
  /** The hero's name with every letter hidden but the first of each word: the last fact is a guessing game. */
  clue?: string;
}

/** "Rengoku Kyojuro" -> "R _ _ _ _ _ _  K _ _ _ _ _ _": first letter of each word, a dash for the rest. */
export function nameClue(name: string): string {
  return name.trim().split(/\s+/).map((w) => Array.from(w).map((ch, i) => (i === 0 ? ch.toUpperCase() : '_')).join(' ')).join('   ');
}

const TEASER_VI: Readonly<Record<TeaserWord, string>> = {
  Fierce: 'Dữ dội', Swift: 'Nhanh nhẹn', Mighty: 'Mạnh mẽ', Arcane: 'Huyền bí', Tricky: 'Xảo quyệt',
};

const LABELS = {
  rank: ['Rank', 'Hạng'],
  work: ['Series', 'Bộ phim'],
  school: ['School', 'Trường phái'],
  ulti: ['Ultimate', 'Tuyệt kỹ'],
  teaser: ['Hint', 'Gợi ý'],
} as const;

function text(en: string, vi: string | undefined, mode: FactMode): Text {
  return mode === 'BI' && vi !== undefined ? { en, vi } : { en };
}

function label(kind: keyof typeof LABELS, mode: FactMode): Text {
  return text(LABELS[kind][0], LABELS[kind][1], mode);
}

/**
 * The four facts shown while a bag opens, ordered so each one narrows the guess a little more:
 * which rank (how it fights), what weapon, a named ultimate, and last the series, which almost gives the hero away.
 * Proper names (series, ultimate) are never translated.
 */
export function buildBeats(hero: HeroCatalogEntry, mode: FactMode): Fact[] {
  const rank = RANKS[hero.rank];
  const school = SCHOOLS[hero.school];
  const mates = heroesByWork(hero.work).length;
  const schoolMates = HERO_CATALOG.filter((h) => h.school === hero.school).length;
  return [
    {
      kind: 'rank', label: label('rank', mode), value: text(rank.en, rank.vi, mode), note: text(rank.blurb.en, rank.blurb.vi, mode),
    },
    {
      kind: 'school', label: label('school', mode), value: { en: school.name }, note: text(school.mark, undefined, mode),
      stats: [{ label: text('In this school', 'Cùng trường', mode), value: { en: `${schoolMates} ${schoolMates === 1 ? 'hero' : 'heroes'}` } }],
    },
    {
      kind: 'ulti', label: label('ulti', mode), value: { en: hero.ultiName },
      stats: [{ label: text('Opening move', 'Chiêu mở màn', mode), value: { en: hero.firstTechnique } }],
    },
    {
      kind: 'work', label: label('work', mode), value: { en: hero.work },
      stats: [{ label: text('Same series', 'Cùng bộ phim', mode), value: { en: `${mates} ${mates === 1 ? 'hero' : 'heroes'}` } }],
      clue: nameClue(hero.name),
    },
  ];
}

/** What a locked Collection cell may show: the work's name and one shared adjective. */
export function collectionTeaser(hero: HeroCatalogEntry, mode: FactMode): { work: string; fact: Pick<Fact, 'label' | 'value'> } {
  return {
    work: hero.work,
    fact: { label: label('teaser', mode), value: text(hero.teaser, TEASER_VI[hero.teaser], mode) },
  };
}
