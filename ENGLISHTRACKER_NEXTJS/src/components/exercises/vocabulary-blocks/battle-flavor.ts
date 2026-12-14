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
  | 'lastWords' // the boss is beaten
  | 'hurt' // a heavy blow or an ultimate landed on it
  | 'echo' // mocks the misspelling the player just typed ({word} is the typed answer)
  | 'pressure' // third wrong answer in a row: the voice turns menacing
  | 'greetWeakness' // steps in naming a word the player keeps missing
  | 'greetRival' // steps in remembering being beaten by this player
  | 'greetReturn' // steps in recognising a returning challenger
  | 'phaseTwo'; // half its armor is gone: second phase

type BaseLineKind = Exclude<BossLineKind, 'greetWeakness' | 'greetRival' | 'greetReturn' | 'phaseTwo'>;
type MemoryLineKind = Exclude<BossLineKind, BaseLineKind>;

export type BossMood = 'taunt' | 'angry' | 'dying' | 'menace';

export interface BossLine {
  laugh?: string;
  line: string;
  mood: BossMood;
}

type Voice = Record<BaseLineKind, readonly (readonly [laugh: string, line: string])[]>;
type MemoryVoice = Record<MemoryLineKind, readonly (readonly [laugh: string, line: string])[]>;

/** Each boss has its own way of talking, in short lines (fit a 2-line bubble) that no other boss repeats. */
export const BOSS_VOICES: Record<BossArchetypeId, Voice> = {
  spectral_lich: {
    taunt: [
      ['Hừm hừm…', 'Chữ của ngươi mục như xương.'],
      ['Khè khè…', 'Hồn ma còn đánh vần giỏi hơn.'],
      ['Hô hô~', 'Thêm một hồn cho tháp ta.'],
    ],
    repeat: [
      ['Hô hô…', '"{word}" nữa à? Ta nhớ mà.'],
      ['Khè khè…', 'Vẫn gục ở "{word}" sao?'],
    ],
    rageUlt: [['HÔ HÔ HÔ!', 'Lời nguyền ngàn năm!']],
    parryCharge: [['', 'Hồn ma… tụ lại!']],
    parried: [['', 'Phép của ta… vỡ rồi?!']],
    chargeRelease: [['Hô hô!', 'Chậm rồi. Nguyền đã thành.']],
    frustrated: [
      ['', 'Áo choàng ta… bốc khói?!'],
      ['', 'Chỉ là ăn may thôi!'],
    ],
    lastWords: [['', 'Ta… được giải thoát…']],
    hurt: [
      ['', 'Hự… xương ta!'],
      ['', 'Lạnh… lạnh quá…'],
      ['', 'Dám chạm vào ta?!'],
    ],
    echo: [
      ['Khè khè…', '"{word}"? Chữ gì vậy?'],
      ['Hô hô…', 'Ngươi viết "{word}" à? Ha.'],
    ],
    pressure: [
      ['', 'Hồn ngươi… sắp là của ta.'],
      ['', 'Ta nghe tim ngươi run rồi.'],
    ],
  },
  magma_demon: {
    taunt: [
      ['HA HA HA!', 'GÕ VẬY MÀ ĐÒI THẮNG?!'],
      ['GRAHAHA!', 'NÓNG MẶT CHƯA NHÓC?!'],
      ['HÔ HÔ!', 'VỀ HỌC LẠI ABC ĐI!'],
    ],
    repeat: [
      ['HA! HA!', 'LẠI "{word}" À?!'],
      ['GRAHAHA!', '"{word}" ĐỐT NGƯƠI NỮA KÌA!'],
    ],
    rageUlt: [['GRAAAH!', 'NÚI LỬA PHUN TRÀO!']],
    parryCharge: [['', 'LỬA ĐANG DỒN LÊN!']],
    parried: [['', 'DÁM DẬP LỬA TA À?!']],
    chargeRelease: [['HA HA!', 'TRỄ RỒI! NỔ NÈ!']],
    frustrated: [
      ['', 'GRR! SAO KHÔNG SAI NỮA?!'],
      ['', 'DUNG NHAM ĐANG NGUỘI?!'],
    ],
    lastWords: [['', 'LỬA… CỦA TA… TẮT RỒI…']],
    hurt: [
      ['', 'GRỪ! ĐAU ĐẤY!'],
      ['', 'SỪNG TA MẺ RỒI!'],
      ['', 'XÌ XÌ… TA BỐC HƠI!'],
    ],
    echo: [
      ['HA HA!', '"{word}"?! CHỮ GÌ ĐÂY?!'],
      ['GRAHA!', 'AI DẠY NGƯƠI "{word}"?!'],
    ],
    pressure: [
      ['', 'NGƯƠI SẮP THÀNH TRO RỒI!'],
      ['', 'LỬA ĐÃ LIẾM TỚI CHÂN!'],
    ],
  },
  crimson_juggernaut: {
    taunt: [
      ['HA. HA.', 'Lỗi chính tả. Mục tiêu yếu.'],
      ['Bíp bíp…', 'Đề xuất: học lại.'],
      ['KẸT KẸT…', 'Sai số: 100%.'],
    ],
    repeat: [
      ['HA. HA.', '"{word}": lỗi lặp lại.'],
      ['Bíp…', 'Dự đoán đúng: sai "{word}".'],
    ],
    rageUlt: [['CẢNH BÁO!', 'Chế độ hủy diệt: BẬT.']],
    parryCharge: [['', 'Nạp năng lượng… 3… 2…']],
    parried: [['', 'LỖI! Không thể tính toán!']],
    chargeRelease: [['HA. HA.', 'Hết giờ. Khai hỏa.']],
    frustrated: [
      ['', 'Đối thủ… đang nâng cấp?!'],
      ['', 'Xác suất sai: quá thấp!'],
    ],
    lastWords: [['', 'Hệ thống… tắt… nguồn…']],
    hurt: [
      ['', 'Giáp hư hại. Bíp!'],
      ['', 'Va chạm! Khởi động lại…'],
      ['', 'Rè rè… lỗi cảm biến!'],
    ],
    echo: [
      ['Bíp.', 'Nhập: "{word}". Không tồn tại.'],
      ['HA. HA.', '"{word}": từ điển báo lỗi.'],
    ],
    pressure: [
      ['', 'Đối tượng: sắp bị loại.'],
      ['', 'Xác suất thắng của ngươi: 3%.'],
    ],
  },
  shadow_monarch: {
    taunt: [
      ['Hừ hừ…', 'Quỳ xuống, kẻ viết sai.'],
      ['Ha… ha…', 'Thêm một bóng cho đạo quân.'],
      ['Hừm~', 'Ngươi gõ trong bóng tối à?'],
    ],
    repeat: [
      ['Hừ hừ…', 'Bóng tối nhớ "{word}".'],
      ['Ha… ha…', '"{word}" lần hai rồi đấy.'],
    ],
    rageUlt: [['HA HA HA!', 'Đạo quân bóng, trỗi dậy!']],
    parryCharge: [['', 'Bóng đêm… tụ quanh ta…']],
    parried: [['', 'Ánh sáng xuyên qua bóng ta?!']],
    chargeRelease: [['Hừ hừ.', 'Quá muộn. Bóng nuốt ngươi.']],
    frustrated: [
      ['', 'Bóng của ta… đang tan?!'],
      ['', 'Đừng tưởng đã thắng!'],
    ],
    lastWords: [['', 'Bóng tối… tạm lui…']],
    hurt: [
      ['', 'Vương miện ta… lung lay!'],
      ['', 'Dám chém nhà vua?!'],
      ['', 'Hự… bóng ta rách!'],
    ],
    echo: [
      ['Hừ hừ…', '"{word}"… thật đáng thương.'],
      ['Ha…', 'Bóng tối không biết "{word}".'],
    ],
    pressure: [
      ['', 'Bóng ngươi… đã thuộc về ta.'],
      ['', 'Quỳ đi. Còn kịp đấy.'],
    ],
  },
  curse_king: {
    taunt: [
      ['Khặc khặc!', 'Yếu ớt! Chán thật!'],
      ['Khà khà~', 'Gõ như sâu bò vậy!'],
      ['KHẶC!', 'Bùa ta còn đúng chính tả.'],
    ],
    repeat: [
      ['Khặc khặc!', '"{word}" nữa? Dính bùa à?'],
      ['Khà khà!', 'Lại "{word}", sâu bọ!'],
    ],
    rageUlt: [['KHẶC KHẶC!', 'Vạn ấn nguyền, giáng!']],
    parryCharge: [['', 'Ấn chú… sắp xong…']],
    parried: [['', 'Tch! Phá được ấn ta?!']],
    chargeRelease: [['Khà khà!', 'Chậm như rùa! Trúng bùa!']],
    frustrated: [
      ['', 'Ngươi bắt đầu làm ta bực!'],
      ['', 'Được lắm… thú vị đấy.'],
    ],
    lastWords: [['', 'Khặc… ngươi… khá lắm…']],
    hurt: [
      ['', 'Tch! Trầy mất bộ móng!'],
      ['', 'Khặc?! Đau thật à?!'],
      ['', 'Dám làm bẩn áo ta!'],
    ],
    echo: [
      ['Khặc khặc!', '"{word}"?! Bịa chữ à?'],
      ['Khà khà!', 'Viết "{word}" mà không ngượng!'],
    ],
    pressure: [
      ['', 'Cứ sai tiếp đi. Ta chờ.'],
      ['', 'Hết đường lui rồi, sâu bọ.'],
    ],
  },
  six_eyed_swordsman: {
    taunt: [
      ['Hừm.', 'Non nớt. Như kiếm của ngươi.'],
      ['Hừ…', 'Sáu mắt thấy hết lỗi.'],
      ['Hừm hừm.', 'Luyện thêm ngàn năm đi.'],
    ],
    repeat: [
      ['Hừm.', '"{word}". Ta đã thấy trước.'],
      ['Hừ.', 'Vẫn vấp "{word}" à.'],
    ],
    rageUlt: [['HỪ HỪ!', 'Trăng huyết, một nhát chém!']],
    parryCharge: [['', 'Kiếm khí… dưới trăng…']],
    parried: [['', 'Đỡ được… kiếm của ta?']],
    chargeRelease: [['Hừm.', 'Chậm. Kiếm đã rời vỏ.']],
    frustrated: [
      ['', 'Kiếm pháp… khá đấy.'],
      ['', 'Sáu mắt… không đoán nổi?'],
    ],
    lastWords: [['', 'Thanh kiếm này… gãy rồi…']],
    hurt: [
      ['', 'Một vết xước. Được.'],
      ['', 'Hừ… nhát đó nhanh.'],
      ['', 'Mắt thứ sáu… hoa rồi.'],
    ],
    echo: [
      ['Hừm.', '"{word}". Một nét lệch.'],
      ['Hừ.', '"{word}"? Kiếm lệch, chữ lệch.'],
    ],
    pressure: [
      ['', 'Nhát kế tiếp… là cuối.'],
      ['', 'Thế trận của ngươi vỡ rồi.'],
    ],
  },
  ant_emperor: {
    taunt: [
      ['KRRR!', 'Con mồi gõ sai rồi!'],
      ['Kẹt kẹt kẹt!', 'Cả tổ cười ngươi kìa!'],
      ['KRRAH!', 'Kiến còn đánh vần giỏi hơn!'],
    ],
    repeat: [
      ['KRRR…', '"{word}" lại sai! Ngon!'],
      ['Kẹt kẹt!', 'Tổ kiến nhớ "{word}" đấy!'],
    ],
    rageUlt: [['KRRRAAAH!', 'Cả tổ, xung phong!']],
    parryCharge: [['', 'Đàn kiến… đang bao vây…']],
    parried: [['', 'KRR?! Phá đội hình ta?!']],
    chargeRelease: [['KRRAH!', 'Bao vây xong! Cắn!']],
    frustrated: [
      ['', 'Con mồi này… cứng quá!'],
      ['', 'Tổ kiến… đang rút lui?!'],
    ],
    lastWords: [['', 'Tổ kiến… sụp rồi…']],
    hurt: [
      ['', 'KRR! Gãy một chân!'],
      ['', 'Vỏ giáp ta… nứt!'],
      ['', 'Râu ta! Râu ta!'],
    ],
    echo: [
      ['KRRR!', '"{word}"? Kiến cũng cười!'],
      ['Kẹt kẹt!', 'Tổ ta chưa nghe "{word}"!'],
    ],
    pressure: [
      ['', 'Cả tổ đã bao vây ngươi.'],
      ['', 'Không còn lối ra đâu!'],
    ],
  },
  storm_dragon: {
    taunt: [
      ['GUAHAHA!', 'Yếu quá! Bão chưa tới!'],
      ['UOROROR~', 'Đấu Long Vương mà vậy à?'],
      ['Hức… HA!', 'Ta say vẫn gõ đúng hơn!'],
    ],
    repeat: [
      ['GUAHAHA!', 'Sét đánh "{word}" lần hai!'],
      ['UOROROR!', 'Vấp "{word}" nữa kìa!'],
    ],
    rageUlt: [['UOROROROR!!', 'Lôi long giáng thế!']],
    parryCharge: [['', 'Mây đen… sấm đang gầm…']],
    parried: [['', 'Chặn được sét ta?! Hức!']],
    chargeRelease: [['GUAHAHA!', 'Hết giờ! Sấm rền!']],
    frustrated: [
      ['', 'Hức… ngươi ra gì đấy!'],
      ['', 'Vảy rồng… nứt rồi?!'],
    ],
    lastWords: [['', 'Bão… tan rồi… hức…']],
    hurt: [
      ['', 'Ui da! Đổ rượu ta!'],
      ['', 'GUA?! Râu rồng cháy!'],
      ['', 'Hức! Đánh đau thế!'],
    ],
    echo: [
      ['Hức… HA!', '"{word}"? Ngươi say à?'],
      ['GUAHAHA!', '"{word}" nghe như tiếng nấc!'],
    ],
    pressure: [
      ['', 'Sấm đã khóa ngươi rồi.'],
      ['', 'Mây đen đè lên đầu ngươi!'],
    ],
  },
};

/** What each boss says when it remembers the player, and when its second phase begins. */
export const MEMORY_VOICES: Record<BossArchetypeId, MemoryVoice> = {
  spectral_lich: {
    greetWeakness: [['Hô hô hô…', 'Ta mang theo "{word}" đây.']],
    greetRival: [['', 'Kẻ từng phong ấn ta… lại đến.']],
    greetReturn: [['Khè khè…', 'Xương ta nhớ mặt ngươi.']],
    phaseTwo: [['HÔ HÔ HÔ!', 'Giờ mới là phép thật!']],
  },
  magma_demon: {
    greetWeakness: [['GRAH!', 'NHỚ "{word}" CHỨ? NÓNG LẮM!']],
    greetRival: [['', 'KẺ DẬP LỬA TA! TRẢ THÙ!']],
    greetReturn: [['GRAHAHA!', 'LÒ LỬA ĐANG CHỜ NGƯƠI!']],
    phaseTwo: [['GRAAAH!', 'DUNG NHAM SÔI RỒI!']],
  },
  crimson_juggernaut: {
    greetWeakness: [['…', 'Điểm yếu: "{word}". Khai thác.']],
    greetRival: [['…', 'Ghi nhận thua. Nâng cấp giáp.']],
    greetReturn: [['…', 'Nhận diện đối tượng quen.']],
    phaseTwo: [['CẢNH BÁO!', 'Giáp 50%. Titan hóa!']],
  },
  shadow_monarch: {
    greetWeakness: [['Hừ hừ…', 'Nỗi sợ của ngươi: "{word}".']],
    greetRival: [['', 'Kẻ từng khiến ta quỳ…']],
    greetReturn: [['', 'Lại bước qua Cổng Đêm à?']],
    phaseTwo: [['HA HA HA!', 'Bóng tối, toàn lực!']],
  },
  curse_king: {
    greetWeakness: [['Khặc khặc…', 'Ta sẽ cắt ngươi bằng "{word}".']],
    greetRival: [['', 'Thằng nhóc làm ta bẽ mặt!']],
    greetReturn: [['Khặc khặc khặc!', 'Lại đến chịu chết à?']],
    phaseTwo: [['KHẶC KHẶC KHẶC!', 'Giờ ta nghiêm túc đây!']],
  },
  six_eyed_swordsman: {
    greetWeakness: [['Hừm…', 'Ngươi run trước "{word}".']],
    greetRival: [['', 'Lần trước ngươi chạm được ta.']],
    greetReturn: [['', 'Gặp lại dưới trăng. Rút kiếm.']],
    phaseTwo: [['Hừ hừ hừ…', 'Trăng máu đã lên.']],
  },
  ant_emperor: {
    greetWeakness: [['KRRR…', 'Tổ ngửi thấy "{word}"!']],
    greetRival: [['', 'Kẻ hạ Vua kiến! Báo thù!']],
    greetReturn: [['KRRRAH!', 'Con mồi cũ quay lại!']],
    phaseTwo: [['GRAAAH!', 'Vỏ vỡ… ta nhanh hơn!']],
  },
  storm_dragon: {
    greetWeakness: [['UOROROR!', '"{word}" từng bị sét đánh!']],
    greetRival: [['', 'Cơn bão từng hạ ta… hức.']],
    greetReturn: [['GUAHAHA!', 'Lại ngươi! Cạn chén rồi đánh!']],
    phaseTwo: [['UOROROROR!!', 'Hóa rồng! Trời nổ tung!']],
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
  hurt: 'angry',
  echo: 'taunt',
  pressure: 'menace',
  greetWeakness: 'taunt',
  greetRival: 'angry',
  greetReturn: 'taunt',
  phaseTwo: 'angry',
};

export function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash;
}

export function pickBossLine(kind: BossLineKind, bossId: BossArchetypeId, seed: string, word?: string): BossLine {
  const options = kind === 'greetWeakness' || kind === 'greetRival' || kind === 'greetReturn' || kind === 'phaseTwo'
    ? (MEMORY_VOICES[bossId] ?? MEMORY_VOICES.spectral_lich)[kind]
    : (BOSS_VOICES[bossId] ?? BOSS_VOICES.spectral_lich)[kind];
  const [laugh, line] = options[hashSeed(seed + kind) % options.length];
  return { laugh: laugh || undefined, line: line.replace('{word}', word ?? ''), mood: MOOD[kind] };
}

/** The typed answer as the boss quotes it back: short enough for the bubble. */
export function echoOf(typed: string): string {
  const t = typed.trim();
  return t.length > 12 ? t.slice(0, 11) + '…' : t;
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

export type BonusTag = 'parry' | 'weakPoint' | 'trapBreak' | 'revive' | 'rhythm' | 'dodge' | 'blind';

export const BONUS_LABEL: Record<BonusTag, string> = {
  parry: 'PHẢN ĐÒN x2',
  weakPoint: 'CHÍ MẠNG · ĐIỂM YẾU',
  trapBreak: 'PHÁ BẪY CỦA LỚP',
  revive: 'HỒI SINH!',
  rhythm: 'NHỊP HOÀN HẢO',
  dodge: 'NÉ HOÀN HẢO · PHẢN CÔNG',
  blind: 'NGHE MÙ',
};

/** Damage numbers on screen are multiplied by the strongest bonus (cosmetic: the score is unaffected). */
export function bonusMultiplier(tags: readonly BonusTag[]): number {
  if (tags.includes('weakPoint')) return 3;
  if (tags.includes('parry')) return 2;
  if (tags.includes('trapBreak') || tags.includes('rhythm') || tags.includes('dodge') || tags.includes('blind')) return 1.5;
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
  /** Words typed right first time with only the audio (meaning and hints never opened). */
  blindHits?: number;
}

export type BattleGrade = 'S' | 'A' | 'B' | 'C';

export function computeBattleGrade(stats: BattleStats): { grade: BattleGrade; points: number } {
  const total = Math.max(1, stats.totalWords);
  const accuracy = stats.firstCorrect / total; // 0..1
  const streak = Math.min(1, stats.maxStreak / Math.min(total, 10));
  // Accuracy carries the grade; the bonus is small so skill moves are a tiebreak, not a way around mistakes.
  // Hints cost points like replays do (the battle simulator showed hints were free, which made S too easy).
  let points = accuracy * 75 + streak * 15 + Math.min(6, stats.parries * 3 + stats.weakPointHits * 2 + (stats.blindHits ?? 0));
  points -= Math.min(15, stats.knockdowns * 8);
  points -= Math.min(8, (stats.replays / total) * 4);
  points -= Math.min(8, (stats.hintsUsed / total) * 5);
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
  if ((stats.blindHits ?? 0) >= 3) titles.push({ id: 'blind-ear', name: 'Thính Giả Mù', why: `${stats.blindHits} từ gõ đúng chỉ bằng đôi tai` });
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
