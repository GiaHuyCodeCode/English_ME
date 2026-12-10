// Names and colours of the boss moves; what they look like is in boss-cues.ts.
import type { BossSkillId, BossUltimateId } from './combat-engine';

type Colors = readonly [string, string, string];

interface MoveInfo {
  name: string;
  /** Main, accent, white-hot core. */
  colors: Colors;
}

export const BOSS_MOVES: Record<BossSkillId, MoveInfo> = {
  soulReap: { name: 'TỬ THẦN LƯỠI HÁI!', colors: ['#0284c7', '#22d3ee', '#e0f2fe'] },
  azurePhantomBolt: { name: 'SONG LONG LÔI ĐIỆN!', colors: ['#0284c7', '#38bdf8', '#ffffff'] },
  necroticNova: { name: 'HẮC TINH TỬ VONG!', colors: ['#0e7490', '#22d3ee', '#ecfeff'] },
  magmaClaw: { name: 'ĐẠI PHÚN HỎA!', colors: ['#b91c1c', '#f97316', '#fde047'] },
  infernoManeRoar: { name: 'HỐNG HỎA SƯ VƯƠNG!', colors: ['#dc2626', '#fb923c', '#fef08a'] },
  volcanicEruption: { name: 'HỎA SƠN BẠO PHÁT!', colors: ['#991b1b', '#f97316', '#fde047'] },
  shieldRam: { name: 'THIẾT GIÁP XUNG PHONG!', colors: ['#7f1d1d', '#ef4444', '#fecaca'] },
  runeGauntletSmash: { name: 'THIẾT QUYỀN ĐỊA CHẤN!', colors: ['#991b1b', '#f87171', '#fde047'] },
  crimsonOverdrive: { name: 'HUYẾT RUNE PHÁO!', colors: ['#b91c1c', '#ef4444', '#fff1f2'] },
  shadowLegion: { name: 'ĐẠO QUÂN BÓNG TỐI!', colors: ['#3b0764', '#a855f7', '#f5f3ff'] },
  shadowExchange: { name: 'HOÁN ĐỔI BÓNG!', colors: ['#4c1d95', '#c084fc', '#ffffff'] },
  rulerAuthority: { name: 'QUYỀN NĂNG THỐNG TRỊ!', colors: ['#581c87', '#a78bfa', '#f5f3ff'] },
  curseCleave: { name: 'GIẢI!', colors: ['#9f1239', '#f43f5e', '#ffffff'] },
  dismantleGrid: { name: 'PHÂN TÁCH!', colors: ['#881337', '#fb7185', '#ffffff'] },
  flameArrow: { name: 'KHAI · HỎA TIỄN!', colors: ['#c2410c', '#f97316', '#fef9c3'] },
  moonCrescent: { name: 'NGUYỆT THỨC · ÁM NGUYỆT!', colors: ['#6b21a8', '#c084fc', '#fdf4ff'] },
  moonDragonTail: { name: 'NGUYỆT THỨC · LONG VĨ!', colors: ['#581c87', '#e879f9', '#ffffff'] },
  crescentFlurry: { name: 'NGUYỆT THỨC · CÔ NGUYỆT!', colors: ['#7e22ce', '#f0abfc', '#ffffff'] },
  antRush: { name: 'HẮC KIẾN XUNG KÍCH!', colors: ['#365314', '#84cc16', '#ecfccb'] },
  clawFrenzy: { name: 'LOẠN TRẢO VƯƠNG!', colors: ['#3f6212', '#a3e635', '#f7fee7'] },
  royalRoar: { name: 'VƯƠNG HỐNG!', colors: ['#365314', '#bef264', '#ffffff'] },
  dragonThunder: { name: 'THIÊN LÔI LONG TRẢO!', colors: ['#0369a1', '#38bdf8', '#fef08a'] },
  thunderBagua: { name: 'LÔI MINH BÁT QUÁI!', colors: ['#075985', '#fde047', '#ffffff'] },
  dragonTwister: { name: 'LONG QUYỂN PHONG!', colors: ['#0c4a6e', '#7dd3fc', '#fef08a'] },
};

export const BOSS_ULTIMATES: Record<BossUltimateId, MoveInfo> = {
  deathKnell: { name: 'CHUÔNG TỬ THẦN', colors: ['#0e7490', '#22d3ee', '#ecfeff'] },
  meteorVolcano: { name: 'LƯU TINH HỎA SƠN', colors: ['#991b1b', '#f97316', '#fde047'] },
  titanFall: { name: 'TITAN HÓA · THIẾT GIÁP', colors: ['#7f1d1d', '#fbbf24', '#ffffff'] },
  ariseLegion: { name: 'TRỖI DẬY!', colors: ['#3b0764', '#a855f7', '#f5f3ff'] },
  malevolentShrine: { name: 'PHỤC MA NGỰ TRÙ TỬ', colors: ['#7f1d1d', '#f43f5e', '#ffffff'] },
  moonbowCascade: { name: 'NGUYỆT THỨC THẬP LỤC', colors: ['#6b21a8', '#f0abfc', '#ffffff'] },
  swarmApocalypse: { name: 'VẠN KIẾN TRIỀU VƯƠNG', colors: ['#365314', '#a3e635', '#f7fee7'] },
  boroBreath: { name: 'LONG TỨC LÔI VIÊM', colors: ['#c2410c', '#fde047', '#ffffff'] },
};

/** Second-phase ultimates: same choreography, a new name, hotter colours and bigger blows. */
export const BOSS_ULTIMATES_P2: Record<BossUltimateId, MoveInfo> = {
  deathKnell: { name: 'TANG LỄ VẠN HỒN', colors: ['#4c1d95', '#a5f3fc', '#ffffff'] },
  meteorVolcano: { name: 'HỎA NGỤC THIÊN THẠCH', colors: ['#450a0a', '#fde047', '#ffffff'] },
  titanFall: { name: 'THIẾT GIÁP · QUÁ TẢI', colors: ['#1e293b', '#ef4444', '#fef08a'] },
  ariseLegion: { name: 'VƯƠNG QUỐC BÓNG ĐÊM', colors: ['#020617', '#c084fc', '#f0abfc'] },
  malevolentShrine: { name: 'VẠN ẤN HUYẾT NGỤC', colors: ['#450a0a', '#fb7185', '#fde047'] },
  moonbowCascade: { name: 'HUYẾT NGUYỆT TRẢM', colors: ['#4a044e', '#f43f5e', '#ffffff'] },
  swarmApocalypse: { name: 'TỔ MẪU THỨC TỈNH', colors: ['#1a2e05', '#facc15', '#ffffff'] },
  boroBreath: { name: 'CỬU THIÊN LÔI LONG', colors: ['#1e1b4b', '#a78bfa', '#fef08a'] },
};
