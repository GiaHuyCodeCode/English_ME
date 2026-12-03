/**
 * Battle "flavor": boss dialogue, hero hearts / boss rage rules, parry turns, weak-point and class-trap words,
 * the end-of-battle grade, behaviour titles and cosmetic loot. Pure functions only (plus a tiny localStorage
 * wrapper for the loot box), so the battle stays fast: nothing here touches the network or the DOM.
 */
import type { BossArchetypeId } from './boss-stages';

// ---------------------------------------------------------------------------------------------------------------
// Boss dialogue
// ---------------------------------------------------------------------------------------------------------------

export type BossLineKind =
  | 'taunt' // landed a hit on a wrong answer
  | 'repeat' // the player got the very same word wrong again
  | 'rageUlt' // the rage meter was full: the boss's ultimate
  | 'parryCharge' // gathering power for a big hit (parry window)
  | 'parried' // the player answered inside the parry window
  | 'chargeRelease' // the parry window ran out
  | 'frustrated' // the player is on a streak
  | 'lastWords'; // the boss is beaten

export type BossMood = 'taunt' | 'angry' | 'dying';

export interface BossLine {
  laugh?: string;
  line: string;
  mood: BossMood;
}

type Voice = Record<BossLineKind, readonly (readonly [laugh: string, line: string])[]>;

/** Each boss has its own way of talking: the Lich sneers, the Demon shouts, the Juggernaut speaks like a machine. */
const BOSS_VOICES: Record<BossArchetypeId, Voice> = {
  spectral_lich: {
    taunt: [
      ['Hừm hừm hừm…', 'Chính tả của ngươi mục nát như xương khô.'],
      ['Khè khè khè…', 'Đến linh hồn cũng biết đánh vần hơn ngươi.'],
      ['Hô hô hô~', 'Ta đã sống ngàn năm, chưa thấy ai gõ tệ vậy.'],
      ['Hihihi…', 'Sai rồi. Tháp Linh Hồn thêm một nạn nhân.'],
    ],
    repeat: [
      ['Hô hô hô…', '"{word}" lại nữa à? Ta nhớ ngươi mà!'],
      ['Khè khè…', 'Lần trước ngươi cũng gục ở "{word}" đấy.'],
    ],
    rageUlt: [['HỰ… HÔ HÔ HÔ!', 'Lời nguyền ngàn năm, nhận lấy!']],
    parryCharge: [['', 'Linh hồn… tụ lại… cho ta!']],
    parried: [['', 'Cái gì?! Phá được phép của ta sao?!']],
    chargeRelease: [['Hô hô!', 'Chậm quá! Lời nguyền đã thành.']],
    frustrated: [
      ['', 'Không thể nào… ngươi đánh vần được à?'],
      ['', 'Hừ! Chỉ là ăn may thôi!'],
      ['', 'Áo choàng của ta… đang cháy?!'],
    ],
    lastWords: [
      ['', 'Không… chính tả của ngươi… đã giải thoát ta…'],
      ['', 'Ta sẽ… quay lại… vào bài kiểm tra sau…'],
    ],
  },
  magma_demon: {
    taunt: [
      ['HA HA HA!', 'GÕ VẬY MÀ CŨNG ĐÒI THẮNG TA À?!'],
      ['GRAHAHA!', 'CHÍNH TẢ YẾU XÌU! NÓNG CHƯA?!'],
      ['HÔ HÔ HÔ!', 'VỀ HỌC LẠI BẢNG CHỮ CÁI ĐI NHÓC!'],
      ['Ối dồi ôi~', 'GÕ SAI MÀ TỰ TIN GHÊ HA!'],
    ],
    repeat: [
      ['HA! HA!', 'LẠI "{word}" À? TA NHỚ MẶT NGƯƠI RỒI!'],
      ['GRAHAHA!', '"{word}" ĐỐT NGƯƠI LẦN NỮA KÌA!'],
    ],
    rageUlt: [['GRAAAAH!', 'NÚI LỬA PHUN TRÀO! CHÁY HẾT ĐI!']],
    parryCharge: [['', 'LỬA ĐANG DỒN LÊN… CHUẨN BỊ ĐI!']],
    parried: [['', 'CÁI GÌ?! NGƯƠI DÁM DẬP LỬA CỦA TA?!']],
    chargeRelease: [['HA HA!', 'CHẬM QUÁ! NỔ NÈ!']],
    frustrated: [
      ['', 'KH… KHOAN ĐÃ! NGƯƠI GIAN LẬN À?!'],
      ['', 'GRR! SAO NGƯƠI KHÔNG SAI NỮA?!'],
      ['', 'DUNG NHAM CỦA TA… ĐANG NGUỘI?!'],
    ],
    lastWords: [
      ['', 'KHÔNG THỂ NÀO… TA… BỊ DẬP TẮT…'],
      ['', 'LỬA… CỦA TA… HỪ… LẦN SAU NHÉ…'],
    ],
  },
  crimson_juggernaut: {
    taunt: [
      ['HA. HA. HA.', 'Lỗi chính tả. Mục tiêu: yếu.'],
      ['Bíp bíp… HA HA.', 'Phân tích: ngươi cần học lại.'],
      ['KẸT KẸT… HA.', 'Sai số 100%. Đáng thương.'],
      ['HA-HA-HA.', 'Giáp còn nguyên. Ngươi thì không.'],
    ],
    repeat: [
      ['HA. HA.', 'Dữ liệu: "{word}" sai lần nữa. Dự đoán chính xác.'],
      ['Bíp… HA.', 'Lỗi lặp lại phát hiện: "{word}".'],
    ],
    rageUlt: [['CẢNH BÁO… HA HA HA!', 'Kích hoạt chế độ hủy diệt!']],
    parryCharge: [['', 'Nạp năng lượng… 3… 2…']],
    parried: [['', 'LỖI! LỖI! Không thể tính toán?!']],
    chargeRelease: [['HA. HA.', 'Hết giờ. Khai hỏa.']],
    frustrated: [
      ['', 'Cảnh báo: đối thủ… đang mạnh lên?!'],
      ['', 'Không hợp lý. Xác suất sai phải cao hơn!'],
      ['', 'Giáp… nứt 40%… không thể chấp nhận!'],
    ],
    lastWords: [
      ['', 'Hệ thống… sụp đổ… chính tả… quá mạnh…'],
      ['', 'Tắt nguồn… ghi nhớ: ngươi… giỏi…'],
    ],
  },
};

const MOOD: Record<BossLineKind, BossMood> = {
  taunt: 'taunt',
  repeat: 'taunt',
  rageUlt: 'taunt',
  parryCharge: 'angry',
  parried: 'angry',
  chargeRelease: 'taunt',
  frustrated: 'angry',
  lastWords: 'dying',
};

export function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash;
}

export function pickBossLine(kind: BossLineKind, bossId: BossArchetypeId, seed: string, word?: string): BossLine {
  const voice = BOSS_VOICES[bossId] ?? BOSS_VOICES.spectral_lich;
  const options = voice[kind];
  const [laugh, line] = options[hashSeed(seed + kind) % options.length];
  return { laugh: laugh || undefined, line: line.replace('{word}', word ?? ''), mood: MOOD[kind] };
}

// ---------------------------------------------------------------------------------------------------------------
// Hero hearts, boss rage, parry turns
// ---------------------------------------------------------------------------------------------------------------

export const HERO_MAX_HEARTS = 5;
export const REVIVE_HEARTS = 3;
export const RAGE_MAX = 3;

/** Hearts lost on a hit: the rage ultimate hits twice as hard. Never below zero. */
export function heartsAfterHit(hearts: number, rageUltimate: boolean): number {
  return Math.max(0, hearts - (rageUltimate ? 2 : 1));
}

/** A wrong answer feeds the boss's rage; once full it fires its ultimate and the meter resets. */
export function rageAfterWrong(rage: number): { rage: number; ultimate: boolean } {
  if (rage >= RAGE_MAX - 1) return { rage: 0, ultimate: true };
  return { rage: rage + 1, ultimate: false };
}

export function rageAfterCorrect(rage: number): number {
  return Math.max(0, rage - 1);
}

/** Every 4th word (from the 4th on) the boss charges a big hit the player can parry. */
export function isParryTurn(turn: number): boolean {
  return turn >= 3 && turn % 4 === 3;
}

/** Time to answer inside the parry window: generous, scaled to the word's length. */
export function parryWindowMs(word: string, audioFirst: boolean): number {
  return Math.round(6000 + word.trim().length * 380 + (audioFirst ? 1500 : 0));
}

/** The boss's weak point: the longest word of each boss stage (first one on ties). */
export function pickWeakPointWords(words: readonly string[], sizes: readonly number[]): Set<string> {
  const weak = new Set<string>();
  let start = 0;
  for (const size of sizes) {
    let best = '';
    for (const word of words.slice(start, start + size)) {
      const norm = word.trim().toLowerCase();
      if (norm.replace(/[^a-z]/g, '').length > best.replace(/[^a-z]/g, '').length) best = norm;
    }
    if (best.replace(/[^a-z]/g, '').length >= 5) weak.add(best);
    start += size;
  }
  return weak;
}

/** "Class trap": words that at least two classmates got wrong (the top 3 at most). */
export function pickClassTrapWords(errorCounts: Record<string, number>): Set<string> {
  return new Set(
    Object.entries(errorCounts)
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([word]) => word.trim().toLowerCase()),
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Bonus hits
// ---------------------------------------------------------------------------------------------------------------

export type BonusTag = 'parry' | 'weakPoint' | 'trapBreak' | 'sharpEar' | 'revive';

export const BONUS_LABEL: Record<BonusTag, string> = {
  parry: 'PHẢN ĐÒN x2',
  weakPoint: 'CHÍ MẠNG · ĐIỂM YẾU',
  trapBreak: 'PHÁ BẪY CỦA LỚP',
  sharpEar: 'TAI THÍNH · KHÔNG NGHE LẠI',
  revive: 'HỒI SINH!',
};

/** Damage numbers on screen are multiplied by the strongest bonus (cosmetic: the score is unaffected). */
export function bonusMultiplier(tags: readonly BonusTag[]): number {
  if (tags.includes('weakPoint')) return 3;
  if (tags.includes('parry')) return 2;
  if (tags.includes('trapBreak') || tags.includes('sharpEar')) return 1.5;
  return 1;
}

// ---------------------------------------------------------------------------------------------------------------
// End of battle: grade, titles, loot
// ---------------------------------------------------------------------------------------------------------------

export interface BattleStats {
  totalWords: number;
  firstCorrect: number;
  maxStreak: number;
  replays: number;
  hintsUsed: number;
  knockdowns: number;
  totalWrong: number;
  parries: number;
  weakPointHits: number;
  trapBreaks: number;
  fastestMs: number | null;
}

export type BattleGrade = 'S' | 'A' | 'B' | 'C';

export function computeBattleGrade(stats: BattleStats): { grade: BattleGrade; points: number } {
  const total = Math.max(1, stats.totalWords);
  const accuracy = stats.firstCorrect / total; // 0..1
  const streak = Math.min(1, stats.maxStreak / Math.min(total, 10));
  let points = accuracy * 70 + streak * 20 + Math.min(10, stats.parries * 4 + stats.weakPointHits * 3);
  points -= Math.min(15, stats.knockdowns * 8);
  points -= Math.min(8, (stats.replays / total) * 4);
  points = Math.max(0, Math.min(100, Math.round(points)));
  const grade: BattleGrade = points >= 90 ? 'S' : points >= 75 ? 'A' : points >= 55 ? 'B' : 'C';
  return { grade, points };
}

export const GRADE_VERDICT: Record<BattleGrade, string> = {
  S: 'Huyền thoại! Boss không chạm được vào bạn.',
  A: 'Rất mạnh! Chỉ vài vết xước nhỏ.',
  B: 'Thắng rồi! Ôn thêm vài từ là lên hạng.',
  C: 'Thắng chật vật. Ôn lại danh sách từ bên dưới nhé.',
};

export interface BattleTitle {
  id: string;
  name: string;
  why: string;
}

export function earnBattleTitles(stats: BattleStats): BattleTitle[] {
  const titles: BattleTitle[] = [];
  const total = Math.max(1, stats.totalWords);
  if (stats.firstCorrect === total && total >= 3) titles.push({ id: 'flawless', name: 'Bất Khả Xâm Phạm', why: 'Đúng ngay lần đầu mọi từ' });
  if (stats.hintsUsed === 0 && total >= 3) titles.push({ id: 'no-hint', name: 'Kẻ Không Cần Gợi Ý', why: 'Không bật gợi ý lần nào' });
  if (stats.replays === 0 && total >= 3) titles.push({ id: 'sharp-ear', name: 'Đôi Tai Vàng', why: 'Không bấm nghe lại lần nào' });
  if (stats.maxStreak >= 10) titles.push({ id: 'combo-king', name: 'Vua Combo', why: `Chuỗi ${stats.maxStreak} từ đúng liên tiếp` });
  if (stats.parries >= 2) titles.push({ id: 'parry-master', name: 'Bậc Thầy Phản Đòn', why: `Phản đòn ${stats.parries} lần` });
  if (stats.trapBreaks >= 1) titles.push({ id: 'trap-breaker', name: 'Kẻ Phá Bẫy', why: 'Gõ đúng từ cả lớp hay sai' });
  if (stats.fastestMs !== null && stats.fastestMs <= 2500) titles.push({ id: 'speed', name: 'Tay Gõ Thần Tốc', why: `Một từ chỉ mất ${(stats.fastestMs / 1000).toFixed(1)} giây` });
  if (stats.knockdowns >= 1 || stats.totalWrong >= Math.max(4, Math.ceil(total / 2))) {
    titles.push({ id: 'unyielding', name: 'Bất Khuất', why: 'Bị đánh gục mà vẫn đứng dậy thắng' });
  }
  return titles;
}

export type LootRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface AuraItem {
  id: string;
  name: string;
  rarity: LootRarity;
  color: string;
}

export const AURA_ITEMS: readonly AuraItem[] = [
  { id: 'ember', name: 'Hào quang Than Hồng', rarity: 'common', color: '#fb923c' },
  { id: 'leaf', name: 'Hào quang Lá Non', rarity: 'common', color: '#4ade80' },
  { id: 'tide', name: 'Hào quang Thủy Triều', rarity: 'common', color: '#38bdf8' },
  { id: 'violet', name: 'Hào quang Tử Lôi', rarity: 'rare', color: '#a78bfa' },
  { id: 'rose', name: 'Hào quang Hoa Anh Đào', rarity: 'rare', color: '#f472b6' },
  { id: 'frost', name: 'Hào quang Băng Tinh', rarity: 'epic', color: '#a5f3fc' },
  { id: 'eclipse', name: 'Hào quang Nhật Thực', rarity: 'epic', color: '#f43f5e' },
  { id: 'sun', name: 'Hào quang Thái Dương', rarity: 'legendary', color: '#fde047' },
];

export const RARITY_LABEL: Record<LootRarity, string> = {
  common: 'Thường',
  rare: 'Hiếm',
  epic: 'Sử thi',
  legendary: 'Huyền thoại',
};

/** The chest dropped by the last boss: a better grade rolls a rarer aura. `roll` is a number in [0, 1). */
export function rollLoot(grade: BattleGrade, roll: number): AuraItem {
  const odds: Record<BattleGrade, [number, number, number]> = {
    // chance of legendary, epic, rare; the rest is common
    S: [0.15, 0.35, 0.35],
    A: [0.05, 0.2, 0.4],
    B: [0.01, 0.09, 0.35],
    C: [0, 0.04, 0.26],
  };
  const [legendary, epic, rare] = odds[grade];
  const rarity: LootRarity = roll < legendary ? 'legendary' : roll < legendary + epic ? 'epic' : roll < legendary + epic + rare ? 'rare' : 'common';
  const pool = AURA_ITEMS.filter((item) => item.rarity === rarity);
  const within = (roll * 9973) % 1;
  return pool[Math.floor(within * pool.length)] ?? AURA_ITEMS[0];
}

export interface LootState {
  owned: string[];
  equipped: string | null;
  titles: string[];
}

const LOOT_KEY = 'et_battle_loot_v1';

export function loadLootState(): LootState {
  const empty: LootState = { owned: [], equipped: null, titles: [] };
  if (typeof window === 'undefined') return empty;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(LOOT_KEY) ?? 'null') as Partial<LootState> | null;
    if (!parsed || typeof parsed !== 'object') return empty;
    return {
      owned: Array.isArray(parsed.owned) ? parsed.owned.filter((id) => typeof id === 'string') : [],
      equipped: typeof parsed.equipped === 'string' ? parsed.equipped : null,
      titles: Array.isArray(parsed.titles) ? parsed.titles.filter((id) => typeof id === 'string') : [],
    };
  } catch {
    return empty;
  }
}

export function saveLootState(state: LootState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOOT_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode): the loot simply is not kept.
  }
}

export function getAura(id: string | null | undefined): AuraItem | undefined {
  return id ? AURA_ITEMS.find((item) => item.id === id) : undefined;
}
