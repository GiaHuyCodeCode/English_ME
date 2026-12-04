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
}

export const SCHOOLS: Record<SchoolId, SchoolDef> = {
  breathing: { name: 'Hơi Thở Diệt Quỷ', tempo: 1.25, hitFx: 'hitSpark', slash: 'swordSlash', entry: null },
  ninja: { name: 'Nhẫn Thuật', tempo: 1.2, hitFx: 'hitSpark', slash: 'daggerFlurry', entry: 'poof' },
  cosmo: { name: 'Khí Công & Tiểu Vũ Trụ', tempo: 1.35, hitFx: 'bluntHit', slash: null, entry: 'spellCharge' },
  pirate: { name: 'Hải Tặc', tempo: 1.2, hitFx: 'bluntHit', slash: null, entry: null },
  reaper: { name: 'Tử Thần', tempo: 1.3, hitFx: 'hitSpark', slash: 'doubleSlash', entry: null },
  jujutsu: { name: 'Chú Thuật & Trừ Tà', tempo: 1.35, hitFx: 'zapHit', slash: null, entry: 'hexSigil' },
  mage: { name: 'Ma Pháp Sư', tempo: 1.35, hitFx: 'hitSpark', slash: null, entry: 'runeCircle' },
  alchemy: { name: 'Giả Kim & Kỹ Thuật', tempo: 1.3, hitFx: 'bluntHit', slash: null, entry: 'magicCircle' },
  hero: { name: 'Anh Hùng & Siêu Năng', tempo: 1.2, hitFx: 'bluntHit', slash: null, entry: null },
  brawler: { name: 'Quyền Vương', tempo: 1.15, hitFx: 'bluntHit', slash: null, entry: null },
  hunter: { name: 'Thợ Săn & Ác Ma', tempo: 1.2, hitFx: 'hitSpark', slash: 'clawSwipe', entry: null },
  shadow: { name: 'Bóng Đêm & Thời Không', tempo: 1.4, hitFx: 'hitSpark', slash: 'daggerFlurry', entry: 'shadowTendrils' },
  tower: { name: 'Tháp Thần & Thương', tempo: 1.25, hitFx: 'hitSpark', slash: 'spearSweep', entry: null },
  murim: { name: 'Võ Lâm Kiếm Khí', tempo: 1.3, hitFx: 'hitSpark', slash: 'swordSlash', entry: null },
  legend: { name: 'Kiếm Sĩ Huyền Thoại', tempo: 1.25, hitFx: 'hitSpark', slash: 'swordSlash', entry: null },
  script: { name: 'Kịch Bản & Thần Tượng', tempo: 1.3, hitFx: 'hitSpark', slash: null, entry: 'runeCircle' },
};
