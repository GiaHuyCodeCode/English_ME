// Hero ranks: how a hero fights, not how famous the character is. The seven ranks below are equal (same pull
// chance, same card frame); only Huyền Thoại stands above them. BagShop prints the same rates.
import type { SchoolId } from '../../components/exercises/vocabulary-blocks/hero-schools';

export type RankId =
  | 'cong_pha'
  | 'dai_ma_vuong'
  | 'chua_te'
  | 'kiem_thanh'
  | 'linh_vuong'
  | 'hien_gia'
  | 'hiep_si_doan'
  | 'huyen_thoai';

export interface RankInfo {
  id: RankId;
  vi: string;
  en: string;
  /** Accent colour of the rank's badge. */
  hue: string;
  /** One glyph on the badge. */
  icon: string;
  /** One neutral line about how the rank's heroes fight. */
  blurb: { vi: string; en: string };
}

export const RANKS: Readonly<Record<RankId, RankInfo>> = {
  cong_pha: { id: 'cong_pha', vi: 'Công Phá', en: 'Breaker', hue: '#f97316', icon: '✊', blurb: { vi: 'Dồn lực vào một đòn quyết định', en: 'Puts everything into one decisive blow' } },
  dai_ma_vuong: { id: 'dai_ma_vuong', vi: 'Đại Ma Vương', en: 'Dread Lord', hue: '#a855f7', icon: '☾', blurb: { vi: 'Chiến đấu bằng bóng tối và hung khí', en: 'Fights with darkness and menace' } },
  chua_te: { id: 'chua_te', vi: 'Chúa Tể', en: 'Sovereign', hue: '#38bdf8', icon: '♛', blurb: { vi: 'Làm chủ cả chiến trường', en: 'Commands the whole battlefield' } },
  kiem_thanh: { id: 'kiem_thanh', vi: 'Kiếm Thánh', en: 'Sword Saint', hue: '#22d3ee', icon: '⚔', blurb: { vi: 'Kiếm thuật và võ đạo', en: 'Swordcraft and martial ways' } },
  linh_vuong: { id: 'linh_vuong', vi: 'Linh Vương', en: 'Spirit King', hue: '#4ade80', icon: '❂', blurb: { vi: 'Triệu hồi linh thú và điều khiển khí', en: 'Calls spirits and bends energy' } },
  hien_gia: { id: 'hien_gia', vi: 'Hiền Giả', en: 'Sage', hue: '#facc15', icon: '✦', blurb: { vi: 'Trí tuệ, giả kim và cơ giới', en: 'Wit, alchemy and machines' } },
  hiep_si_doan: { id: 'hiep_si_doan', vi: 'Hiệp Sĩ Đoàn', en: 'Order Knight', hue: '#fb7185', icon: '⚑', blurb: { vi: 'Đồng đội, hải trình và sân khấu', en: 'Crews, voyages and the stage' } },
  huyen_thoai: { id: 'huyen_thoai', vi: 'Huyền Thoại', en: 'Legendary', hue: '#ffd24a', icon: '★', blurb: { vi: 'Những cái tên đứng trên mọi hạng', en: 'The names that stand above every rank' } },
};

/** The seven equal ranks, then Huyền Thoại. */
export const RANK_ORDER: readonly RankId[] = [
  'cong_pha', 'dai_ma_vuong', 'chua_te', 'kiem_thanh', 'linh_vuong', 'hien_gia', 'hiep_si_doan', 'huyen_thoai',
];

/** Share of all pulls, in percent, that lands on a Huyền Thoại hero (the other ranks split the rest evenly). */
export const LEGENDARY_RATE_PERCENT = 2;

const RANK_OF_SCHOOL: Record<SchoolId, Exclude<RankId, 'huyen_thoai'>> = {
  onepunch: 'cong_pha', brawler: 'cong_pha', berserker: 'cong_pha', ki: 'cong_pha',
  devil: 'dai_ma_vuong', shadow: 'dai_ma_vuong', exorcist: 'dai_ma_vuong',
  domain: 'chua_te', archmage: 'chua_te', tower: 'chua_te',
  breathing: 'kiem_thanh', bankai: 'kiem_thanh', blades: 'kiem_thanh', murim: 'kiem_thanh',
  clan: 'linh_vuong', chakra: 'linh_vuong', nen: 'linh_vuong',
  alchemy: 'hien_gia', machina: 'hien_gia', academy: 'hien_gia',
  knight: 'hiep_si_doan', pirate: 'hiep_si_doan', stage: 'hiep_si_doan', stars: 'hiep_si_doan',
};

export function rankOfSchool(school: SchoolId): Exclude<RankId, 'huyen_thoai'> {
  return RANK_OF_SCHOOL[school];
}

export function rankOf(hero: { school: SchoolId; legendary: boolean }): RankId {
  return hero.legendary ? 'huyen_thoai' : rankOfSchool(hero.school);
}

/**
 * Card colours for a rank, as CSS custom properties. The seven equal ranks each get their own hue so a card reads
 * as its rank at a glance; Huyền Thoại is gold with a glow. Use with `style={rankCardVars(rank)}` and the
 * `--rank*` variables in the class names below.
 */
export function rankCardVars(rank: RankId): Record<string, string> {
  const hue = RANKS[rank].hue;
  return {
    '--rank': hue,
    '--rank-border': `color-mix(in srgb, ${hue} 75%, transparent)`,
    '--rank-bg': `linear-gradient(160deg, color-mix(in srgb, ${hue} 24%, #fff), color-mix(in srgb, ${hue} 8%, #fff))`,
    '--rank-ink': `color-mix(in srgb, ${hue} 62%, #000)`,
    '--rank-glow': rank === 'huyen_thoai' ? `0 0 14px color-mix(in srgb, ${hue} 70%, transparent)` : `0 1px 0 color-mix(in srgb, ${hue} 35%, transparent)`,
  };
}
