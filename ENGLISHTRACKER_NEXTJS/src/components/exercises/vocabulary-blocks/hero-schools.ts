// Fighting schools: heroes who fight the same way share a grammar — how they come in, what their blows leave on
// the boss, and how unhurried their exchange is. A school's tempo is the quickest its heroes had before the
// regrouping, so no hero's input lock ever grew.
import type { PixelFxId } from './pixel-fx-catalog';

export type SchoolId =
  | 'breathing'
  | 'chakra'
  | 'clan'
  | 'ki'
  | 'stage'
  | 'knight'
  | 'archmage'
  | 'domain'
  | 'exorcist'
  | 'bankai'
  | 'pirate'
  | 'alchemy'
  | 'machina'
  | 'academy'
  | 'onepunch'
  | 'brawler'
  | 'nen'
  | 'devil'
  | 'shadow'
  | 'tower'
  | 'murim'
  | 'blades'
  | 'berserker'
  | 'stars';

export interface SchoolDef {
  /** Vietnamese school name, as shown to players. */
  name: string;
  /** What its heroes do on the arena, in one line. */
  mark: string;
  /** Exchange length multiplier: these heroes fight slower so each blow can be watched. */
  tempo: number;
  /** Contact effect of every ordinary blow. */
  hitFx: PixelFxId;
  /** The blow that lands when a technique only shows an aura, a charge or a change of scene. */
  strikeFx: PixelFxId;
  /** Cut drawn on the first blow of a beat (form 1+); null for bare-handed schools. */
  slash: PixelFxId | null;
  /** Played at the hero as it sets off (smoke of a ninja, a mage's circle); null for none. */
  entry: PixelFxId | null;
}

export const SCHOOLS: Record<SchoolId, SchoolDef> = {
  breathing: {
    name: 'Hơi Thở Diệt Quỷ', tempo: 1.25, hitFx: 'hitSpark', strikeFx: 'heavyCleave', slash: 'swordSlash', entry: null,
    mark: 'Kiếm vẽ ra nguyên tố; nền tối đi một nhịp trước nhát cuối',
  },
  chakra: {
    name: 'Nhãn Thuật & Chakra', tempo: 1.2, hitFx: 'hitSpark', strikeFx: 'manaBurst', slash: 'daggerFlurry', entry: 'poof',
    mark: 'Kết ấn, tụ chakra trong lòng bàn tay, phân thân đánh lừa',
  },
  clan: {
    name: 'Bí Thuật Gia Tộc & Linh Thú', tempo: 1.2, hitFx: 'bluntHit', strikeFx: 'clawSwipe', slash: 'clawSwipe', entry: 'poof',
    mark: 'Gọi thú, mực, trùng, mộc; đồng đội trồi lên cùng đánh',
  },
  ki: {
    name: 'Khí Công & Tiểu Vũ Trụ', tempo: 1.35, hitFx: 'bluntHit', strikeFx: 'plasmaExplosion', slash: null, entry: 'spellCharge',
    mark: 'Hào quang bùng quanh người, đất nứt, đá bay ngược lên',
  },
  stage: {
    name: 'Sân Khấu Tinh Tú', tempo: 1.3, hitFx: 'hitSpark', strikeFx: 'fireworkBurst', slash: null, entry: 'runeCircle',
    mark: 'Đèn sân khấu, nốt nhạc và ruy băng; đòn rơi đúng nhịp',
  },
  knight: {
    name: 'Ma Pháp Kỵ Sĩ Đoàn', tempo: 1.35, hitFx: 'hitSpark', strikeFx: 'heavyCleave', slash: 'swordSlash', entry: 'magicCircle',
    mark: 'Sách phép lật trang, vòng ma pháp mở trước đòn',
  },
  archmage: {
    name: 'Đại Pháp Sư Nguyên Tố', tempo: 1.35, hitFx: 'zapHit', strikeFx: 'manaBurst', slash: null, entry: 'runeCircle',
    mark: 'Vòng phép nhiều tầng, thời tiết đổi trước khi đòn rơi',
  },
  domain: {
    name: 'Lãnh Địa & Phá Luật', tempo: 1.3, hitFx: 'zapHit', strikeFx: 'plasmaExplosion', slash: null, entry: 'hexSigil',
    mark: 'Đổi cả phông nền, đóng băng thời gian, đảo nhân quả',
  },
  exorcist: {
    name: 'Trừ Tà & Hỏa Ngục', tempo: 1.3, hitFx: 'hitSpark', strikeFx: 'scytheReap', slash: 'clawSwipe', entry: 'hexSigil',
    mark: 'Bùa, chuỗi hạt, lửa xanh; boss bị hút hoặc thiêu',
  },
  bankai: {
    name: 'Giải Phóng Bankai', tempo: 1.3, hitFx: 'hitSpark', strikeFx: 'heavyCleave', slash: 'doubleSlash', entry: null,
    mark: 'Áp lực linh lực đè xuống, hình dạng đổi, rồi một nhát',
  },
  pirate: {
    name: 'Hải Tặc', tempo: 1.2, hitFx: 'bluntHit', strikeFx: 'fistRush', slash: null, entry: null,
    mark: 'Thân thể co giãn, haki đen tím, đòn to quá khổ',
  },
  alchemy: {
    name: 'Giả Kim Thuật', tempo: 1.3, hitFx: 'bluntHit', strikeFx: 'earthSpike', slash: null, entry: 'magicCircle',
    mark: 'Vỗ tay, vòng biến đổi trên sàn, địa hình mọc lên đánh',
  },
  machina: {
    name: 'Cơ Giới & Khoa Học', tempo: 1.3, hitFx: 'zapHit', strikeFx: 'plasmaExplosion', slash: null, entry: 'spellCharge',
    mark: 'Bản vẽ, đếm ngược, máy lắp ráp ngay trên sân',
  },
  academy: {
    name: 'Học Viện Anh Hùng', tempo: 1.2, hitFx: 'bluntHit', strikeFx: 'fistRush', slash: null, entry: null,
    mark: 'Thân người bật lực, sóng ép khí, tư thế siêu anh hùng',
  },
  onepunch: {
    name: 'Siêu Cấp Một Đòn', tempo: 1.2, hitFx: 'bluntHit', strikeFx: 'giantFist', slash: null, entry: null,
    mark: 'Rất im, rất nhanh, hậu quả rất lớn',
  },
  brawler: {
    name: 'Quyền Vương', tempo: 1.15, hitFx: 'bluntHit', strikeFx: 'fistRush', slash: null, entry: null,
    mark: 'Chỉ tay không: bộ pháp, loạn đả, rung chấn',
  },
  nen: {
    name: 'Niệm', tempo: 1.2, hitFx: 'zapHit', strikeFx: 'manaBurst', slash: null, entry: null,
    mark: 'Aura bọc nắm tay; điều kiện đặt trước thì đòn mạnh hơn',
  },
  devil: {
    name: 'Ác Ma & Sát Thủ', tempo: 1.2, hitFx: 'hitSpark', strikeFx: 'scytheReap', slash: 'clawSwipe', entry: null,
    mark: 'Đòn bẩn, nhanh, nổ và cưa; nền nhuốm đỏ sẫm',
  },
  shadow: {
    name: 'Quân Đoàn Bóng Đêm', tempo: 1.4, hitFx: 'hitSpark', strikeFx: 'heavyCleave', slash: 'daggerFlurry', entry: 'shadowTendrils',
    mark: 'Bóng trồi khỏi sàn, quân đánh thay; màu rút khỏi nền',
  },
  tower: {
    name: 'Tháp Thần & Thương', tempo: 1.25, hitFx: 'hitSpark', strikeFx: 'spearSweep', slash: 'spearSweep', entry: null,
    mark: 'Shinsu và thương: đường thẳng, xuyên, ghim',
  },
  murim: {
    name: 'Võ Lâm Kiếm Khí', tempo: 1.3, hitFx: 'hitSpark', strikeFx: 'heavyCleave', slash: 'swordSlash', entry: null,
    mark: 'Kiếm khí thành hình hoa, tuyết, gió đen, vi mạch',
  },
  blades: {
    name: 'Kiếm Tốc', tempo: 1.25, hitFx: 'hitSpark', strikeFx: 'slashBarrage', slash: 'doubleSlash', entry: null,
    mark: 'Chuỗi đâm chém đếm được từng nhát',
  },
  berserker: {
    name: 'Cuồng Chiến & Người Khổng Lồ', tempo: 1.25, hitFx: 'bluntHit', strikeFx: 'heavyCleave', slash: 'heavyCleave', entry: null,
    mark: 'Nặng nề: khiên, đại kiếm, bước chân rung màn',
  },
  stars: {
    name: 'Chòm Sao & Kịch Bản', tempo: 1.3, hitFx: 'hitSpark', strikeFx: 'starFall', slash: null, entry: 'runeCircle',
    mark: 'Khung hội thoại, trang truyện, chòm sao dõi theo',
  },
};
