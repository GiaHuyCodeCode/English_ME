import type { WeaponKind } from '../warrior-weapons';
import type { HeroCatalogEntry } from './catalog';
import type { TeaserWord } from './teasers';
import { TIERS } from './rarity';

/** EN: English only. BI: English first, Vietnamese gloss for descriptive text (never for proper names). */
export type FactMode = 'EN' | 'BI';

export interface Text {
  en: string;
  vi?: string;
}

export interface Fact {
  kind: 'rank' | 'weapon' | 'ulti' | 'work';
  label: Text;
  value: Text;
  /** One short line under the value that explains it (bilingual in BI mode). */
  note?: Text;
}

const WEAPON_TEXT: Readonly<Record<WeaponKind, readonly [string, string]>> = {
  sword: ['Sword', 'Kiếm'], twin: ['Twin Blades', 'Song kiếm'], cleaver: ['Cleaver', 'Đao chặt'],
  fist: ['Fists', 'Nắm đấm'], greatsword: ['Greatsword', 'Trọng kiếm'], katana: ['Katana', 'Katana'],
  buster: ['Buster Cannon', 'Pháo tay'], zsaber: ['Energy Saber', 'Kiếm năng lượng'], nodachi: ['Nodachi', 'Đại đao'],
  scythe: ['Scythe', 'Lưỡi hái'], lance: ['Lance', 'Thương kỵ sĩ'], kunai: ['Kunai', 'Phi tiêu kunai'],
  ki: ['Ki Blasts', 'Khí công'], nichirin: ['Nichirin Blade', 'Kiếm Nichirin'], triple: ['Three Swords', 'Tam kiếm'],
  odm: ['ODM Blades', 'Kiếm cơ động'], seal: ['Hand Seals', 'Ấn thuật'], automail: ['Automail Arm', 'Cánh tay cơ giới'],
  wand: ['Wand', 'Đũa phép'], flamekatana: ['Flame Katana', 'Kiếm lửa'], claw: ['Claws', 'Vuốt'],
  chokuto: ['Chokuto', 'Kiếm thẳng'], glove: ['Gloves', 'Găng tay'], frostfire: ['Frost and Fire', 'Băng và lửa'],
  starfist: ['Star Fists', 'Quyền sao'], dagger: ['Daggers', 'Dao găm'], spear: ['Spear', 'Giáo'],
  staff: ['Staff', 'Trượng'], jian: ['Jian', 'Kiếm Trung Hoa'], cards: ['Playing Cards', 'Lá bài'],
  chainblade: ['Chain Blade', 'Kiếm xích'], beastclaw: ['Beast Claws', 'Vuốt thú'], gauntlet: ['Gauntlets', 'Găng sắt'],
  mic: ['Microphone', 'Micro'], brush: ['Ink Brush', 'Bút lông'], dragonblade: ['Dragon Blade', 'Kiếm rồng'],
  rapier: ['Rapier', 'Kiếm nhọn'], fan: ['War Fan', 'Quạt chiến'], demonblade: ['Demon Blade', 'Kiếm quỷ'],
  vine: ['Vines', 'Dây leo'], ladle: ['Ladle', 'Muôi'], book: ['Spellbook', 'Sách phép'],
  talisman: ['Talismans', 'Bùa chú'], paw: ['Paws', 'Móng thú'], blueprint: ['Blueprints', 'Bản vẽ'],
  pincer: ['Pincers', 'Gọng kìm'], dreamblade: ['Dream Blade', 'Kiếm mộng'], chainsaw: ['Chainsaws', 'Cưa xích'],
  wraps: ['Hand Wraps', 'Băng tay'], battleaxe: ['Battle Axe', 'Rìu chiến'], nanoblade: ['Nano Blade', 'Kiếm nano'],
  throwingstar: ['Throwing Stars', 'Phi tiêu sao'], hoe: ['Hoe', 'Cuốc'],
};

const TEASER_VI: Readonly<Record<TeaserWord, string>> = {
  Fierce: 'Dữ dội', Swift: 'Nhanh nhẹn', Mighty: 'Mạnh mẽ', Arcane: 'Huyền bí', Tricky: 'Xảo quyệt',
};

const LABELS = {
  rank: ['Rank', 'Hạng'],
  work: ['Series', 'Bộ phim'],
  weapon: ['Weapon', 'Vũ khí'],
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
 * how famous (anyone could be), what weapon, a named ultimate, and last the series, which almost gives the hero away.
 * Proper names (series, ultimate) are never translated.
 */
export function buildBeats(hero: HeroCatalogEntry, mode: FactMode): Fact[] {
  const [weaponEn, weaponVi] = hero.unarmed ? ['Martial Arts', 'Nhu thuật'] : WEAPON_TEXT[hero.weapon];
  const tier = TIERS[hero.tier];
  return [
    { kind: 'rank', label: label('rank', mode), value: text(tier.en, tier.vi, mode), note: text(tier.fame.en, tier.fame.vi, mode) },
    { kind: 'weapon', label: label('weapon', mode), value: text(weaponEn, weaponVi, mode) },
    { kind: 'ulti', label: label('ulti', mode), value: { en: hero.ultiName } },
    { kind: 'work', label: label('work', mode), value: { en: hero.work } },
  ];
}

/** What a locked Collection cell may show: the work's name and one shared adjective. */
export function collectionTeaser(hero: HeroCatalogEntry, mode: FactMode): { work: string; fact: Pick<Fact, 'label' | 'value'> } {
  return {
    work: hero.work,
    fact: { label: label('teaser', mode), value: text(hero.teaser, TEASER_VI[hero.teaser], mode) },
  };
}
