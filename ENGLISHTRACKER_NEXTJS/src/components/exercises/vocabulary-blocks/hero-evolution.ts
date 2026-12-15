// Hero evolution (pilot): each hero climbs ★2 → ★3 → ★4 (and later Awakening) as a recognisable "power-up arc" from its
// story, not just a recoloured sprite. A stage names the form, tints its transformation scene and renames the ultimate.
// Heroes without an entry keep the old generic burst.

import { HERO_ARCS } from '../../../lib/hero-arcs';
import { HERO_IDENTITY } from './hero-identity/index';

export type EvoTier = 2 | 3 | 4 | 5;

export interface EvoStage {
  /** Name of the form, shown big when the hero transforms into it. */
  name: string;
  /** One-line flavour under the name. */
  sub: string;
  /** What the hero's ultimate is called while it is in this form. */
  ulti: string;
  /** Main and highlight colour of the transformation scene and the lingering aura. */
  c1: string;
  c2: string;
}

type Arc = Partial<Record<EvoTier, EvoStage>>;

const PILOT_EVOLUTION: Readonly<Record<string, Arc>> = {
  // One Piece — Luffy: Gear Second → Gear Fourth → Gear Fifth → Nika awakened
  rubber_captain: {
    2: { name: 'GEAR SECOND', sub: 'Máu sôi lên, hơi nước bốc ra', ulti: 'GEAR SECOND: JET BAZOOKA', c1: '#fb7185', c2: '#ffe4e6' },
    3: { name: 'GEAR FOURTH: BOUNDMAN', sub: 'Haki bọc kín cơ bắp phồng to', ulti: 'GEAR FOURTH: KONG GUN', c1: '#1f2937', c2: '#ef4444' },
    4: { name: 'GEAR FIFTH: NIKA', sub: 'Thần Mặt Trời đã thức giấc', ulti: 'GEAR FIFTH: BAJRANG GUN', c1: '#e2e8f0', c2: '#fde047' },
    5: { name: 'SUN GOD NIKA', sub: 'Giải phóng cả thế giới', ulti: 'DAWN OF THE NEW ERA', c1: '#fef9c3', c2: '#fb923c' },
  },
  // Solo Leveling — Sung Jinwoo: awakened hunter → shadow sovereign → Monarch of Shadows
  solo_monarch: {
    2: { name: 'THỨC TỈNH: NGƯỜI CHƠI', sub: 'Hệ thống mở khóa. Cấp độ bắt đầu tăng', ulti: 'DAGGER RUSH: KASAKA', c1: '#2563eb', c2: '#7dd3fc' },
    3: { name: 'SHADOW SOVEREIGN', sub: 'Bóng tối nghe theo lệnh', ulti: 'SHADOW EXCHANGE: IGRIS', c1: '#5b21b6', c2: '#a78bfa' },
    4: { name: 'MONARCH OF SHADOWS', sub: 'Quân đoàn bóng đứng dậy sau lưng', ulti: 'ARISE: SHADOW ARMY', c1: '#1e1b4b', c2: '#c084fc' },
    5: { name: 'SHADOW MONARCH ASCENDED', sub: 'Vua của mọi bóng tối', ulti: "MONARCH'S DOMAIN: SOVEREIGN", c1: '#0f0a2a', c2: '#e879f9' },
  },
  // Naruto — Uzumaki Naruto: Kurama chakra → Six Paths Sage → Baryon
  nine_tails: {
    2: { name: 'KYUUBI CHAKRA MODE', sub: 'Chakra Cửu Vĩ bọc lấy cơ thể', ulti: 'TAILED BEAST BOMB: MINI', c1: '#f97316', c2: '#fde68a' },
    3: { name: 'SIX PATHS SAGE MODE', sub: 'Lục Đạo trao sức mạnh', ulti: 'RASENSHURIKEN: SAGE', c1: '#fbbf24', c2: '#ffffff' },
    4: { name: 'BARYON MODE', sub: 'Đốt cháy sinh mệnh cho một đòn', ulti: 'BIJUU MODE: BARYON RASENGAN', c1: '#facc15', c2: '#fb923c' },
    5: { name: 'LỤC ĐẠO THỨC TỈNH', sub: 'Mười đuôi hội tụ', ulti: 'TRUTH-SEEKING SPHERES', c1: '#fef3c7', c2: '#f97316' },
  },
};

/** A canon move that is also the hero's signature ultimate keeps its name; the evolved form's cast adds its own tag. */
const SUFFIX: Readonly<Record<2 | 3 | 4, string>> = { 2: 'UNLEASHED', 3: 'AWAKENED', 4: 'ASCENDED' };
function ultiName(id: string, tier: 2 | 3 | 4, name: string): string {
  return name === HERO_IDENTITY[id]?.ulti.name ? `${name} (${SUFFIX[tier]})` : name;
}

/** Banner data for every hero: pilots by hand, the rest from their canon arc (stars sit in the sub line, never above the name). */
export const HERO_EVOLUTION: Readonly<Record<string, Arc>> = {
  ...Object.fromEntries(Object.entries(HERO_ARCS).map(([id, arc]) => [id, Object.fromEntries(arc.stars.map((st, i) => [i + 2, {
    name: st.name, sub: st.sub, ulti: ultiName(id, (i + 2) as 2 | 3 | 4, st.ulti), c1: st.look.aura ?? '#38bdf8', c2: st.look.weaponPalette?.[2] ?? '#ffffff',
  }]))])),
  ...Object.fromEntries(Object.entries(PILOT_EVOLUTION).map(([id, arc]) => [id, Object.fromEntries(Object.entries(arc).map(([tier, st]) => [
    tier, Number(tier) <= 4 ? { ...st, ulti: ultiName(id, Number(tier) as 2 | 3 | 4, st.ulti) } : st,
]))])),
};

/** How long each tier's transformation scene lasts. ★2 stays short; ★4 and Awakening are the big moments. */
export const EVOLUTION_MS: Readonly<Record<EvoTier, number>> = { 2: 1100, 3: 1500, 4: 2300, 5: 2900 };

export function evolutionStage(heroId: string | undefined, tier: number): EvoStage | undefined {
  if (!heroId || tier < 2 || tier > 5) return undefined;
  const own = HERO_EVOLUTION[heroId]?.[tier as EvoTier];
  if (own || tier !== 5) return own;
  // Awakening (streak 20) for a hero with no hand-written scene: its ★4 form, ablaze in its own colours.
  const top = HERO_EVOLUTION[heroId]?.[4];
  return top ? { name: top.name + ' · THỨC TỈNH', sub: top.sub, ulti: top.ulti, c1: top.c2, c2: top.c1 } : undefined;
}
