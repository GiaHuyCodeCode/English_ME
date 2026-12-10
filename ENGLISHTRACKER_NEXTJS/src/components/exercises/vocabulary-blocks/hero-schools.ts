// Fighting schools: heroes drawn from the same work (or the same way of fighting) share a grammar —
// how they come in, what their blows leave on the boss, and how unhurried their exchange is.
import type { PixelFxId } from './pixel-fx-catalog';

export type SchoolId =
  | 'breathing'
  | 'ninja'
  | 'cosmo'
  | 'pirate'
  | 'reaper'
  | 'jujutsu'
  | 'mage'
  | 'alchemy'
  | 'hero'
  | 'brawler'
  | 'hunter'
  | 'shadow'
  | 'tower'
  | 'murim'
  | 'legend'
  | 'script';

export interface SchoolDef {
  /** Vietnamese school name, as shown to players. */
  name: string;
  /** Exchange length multiplier: these heroes fight slower so each blow can be watched. */
  tempo: number;
  /** Contact effect of every ordinary blow. */
  hitFx: PixelFxId;
  /** Cut drawn on the first blow of a beat (form 1+); null for bare-handed schools. */
  slash: PixelFxId | null;
  /** Played at the hero as it sets off (smoke of a ninja, a mage's circle); null for none. */
  entry: PixelFxId | null;
  /** Sky the school calls behind the fighters on a big move (Domain Surge). */
  weather: PixelFxId;
}

export const SCHOOLS: Record<SchoolId, SchoolDef> = {
  breathing: { name: 'Hơi Thở Diệt Quỷ', tempo: 1.25, hitFx: 'hitSpark', slash: 'swordSlash', entry: null, weather: 'cherryBlossoms' },
  ninja: { name: 'Nhẫn Thuật', tempo: 1.2, hitFx: 'hitSpark', slash: 'daggerFlurry', entry: 'poof', weather: 'rain' },
  cosmo: { name: 'Khí Công & Tiểu Vũ Trụ', tempo: 1.35, hitFx: 'bluntHit', slash: null, entry: 'spellCharge', weather: 'shootingStars' },
  pirate: { name: 'Hải Tặc', tempo: 1.2, hitFx: 'bluntHit', slash: null, entry: null, weather: 'storm' },
  reaper: { name: 'Tử Thần', tempo: 1.3, hitFx: 'hitSpark', slash: 'doubleSlash', entry: null, weather: 'clouds' },
  jujutsu: { name: 'Chú Thuật & Trừ Tà', tempo: 1.35, hitFx: 'zapHit', slash: null, entry: 'hexSigil', weather: 'fog' },
  mage: { name: 'Ma Pháp Sư', tempo: 1.35, hitFx: 'hitSpark', slash: null, entry: 'runeCircle', weather: 'aurora' },
  alchemy: { name: 'Giả Kim & Kỹ Thuật', tempo: 1.3, hitFx: 'bluntHit', slash: null, entry: 'magicCircle', weather: 'fireflies' },
  hero: { name: 'Anh Hùng & Siêu Năng', tempo: 1.2, hitFx: 'bluntHit', slash: null, entry: null, weather: 'godRays' },
  brawler: { name: 'Quyền Vương', tempo: 1.15, hitFx: 'bluntHit', slash: null, entry: null, weather: 'fallingLeaves' },
  hunter: { name: 'Thợ Săn & Ác Ma', tempo: 1.2, hitFx: 'hitSpark', slash: 'clawSwipe', entry: null, weather: 'storm' },
  shadow: { name: 'Bóng Đêm & Thời Không', tempo: 1.4, hitFx: 'hitSpark', slash: 'daggerFlurry', entry: 'shadowTendrils', weather: 'fog' },
  tower: { name: 'Tháp Thần & Thương', tempo: 1.25, hitFx: 'hitSpark', slash: 'spearSweep', entry: null, weather: 'snow' },
  murim: { name: 'Võ Lâm Kiếm Khí', tempo: 1.3, hitFx: 'hitSpark', slash: 'swordSlash', entry: null, weather: 'cherryBlossoms' },
  legend: { name: 'Kiếm Sĩ Huyền Thoại', tempo: 1.25, hitFx: 'hitSpark', slash: 'swordSlash', entry: null, weather: 'godRays' },
  script: { name: 'Kịch Bản & Thần Tượng', tempo: 1.3, hitFx: 'hitSpark', slash: null, entry: 'runeCircle', weather: 'shootingStars' },
};

/** The six families shown as one badge on the battle HUD. */
export const SCHOOL_GROUPS: Record<SchoolId, string> = {
  breathing: 'Kiếm Đạo', reaper: 'Kiếm Đạo', murim: 'Kiếm Đạo', legend: 'Kiếm Đạo',
  cosmo: 'Quyền Cước', pirate: 'Quyền Cước', hero: 'Quyền Cước', brawler: 'Quyền Cước',
  ninja: 'Ẩn Sát', shadow: 'Ẩn Sát',
  jujutsu: 'Chú Thuật', mage: 'Chú Thuật',
  hunter: 'Thợ Săn', tower: 'Thợ Săn',
  alchemy: 'Giả Kim', script: 'Giả Kim',
};

/** How long each family holds the frame on a heavy finishing blow. */
export const GROUP_HIT_STOP_MS: Record<string, number> = {
  'Kiếm Đạo': 60, 'Quyền Cước': 75, 'Ẩn Sát': 40, 'Chú Thuật': 70, 'Thợ Săn': 55, 'Giả Kim': 55,
};
