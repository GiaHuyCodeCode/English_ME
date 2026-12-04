import type { BonusTag } from './battle-flavor';

export const ANSWER_FEEDBACK_MS = 460;
export const OVERTAKE_COOLDOWN_MS = 3000;

export function answerRating(phase: string): 'perfect' | 'miss' | null {
  if (phase === 'first-correct' || phase === 'corrected') return 'perfect';
  return phase === 'wrong' ? 'miss' : null;
}

/** One accent per exchange; the answer rating stays independent and immediate. */
export function battleAccent(clear: boolean, promotion: boolean, tags: readonly BonusTag[] = [], corrected = false) {
  if (clear) return 'finish';
  if (promotion) return 'transform';
  if (tags.includes('revive')) return 'revive';
  if (tags.includes('parry')) return 'parry';
  if (corrected) return 'mastered';
  return null;
}

export function shouldCelebrateOvertake(previous: number | null, lead: number, now: number, lastAt: number) {
  return previous !== null && previous <= 0 && lead > 0 && now - lastAt >= OVERTAKE_COOLDOWN_MS;
}

export function battleHighlight(clear: boolean, promotion: boolean, tags: readonly BonusTag[], corrected: boolean) {
  if (clear) return 'Khoảnh khắc kết liễu boss';
  if (promotion) return 'Tuyệt kỹ mở khóa chiến binh mới';
  if (tags.includes('revive')) return 'Đứng dậy và trở lại trận đấu';
  if (tags.includes('parry')) return 'Phản đòn phá chiêu của boss';
  if (corrected) return 'Chinh phục từ từng trả lời sai';
  if (tags.includes('weakPoint')) return 'Đánh trúng điểm yếu của boss';
  if (tags.includes('rhythm')) return 'Giữ nhịp gõ hoàn hảo';
  return 'Combo nổi bật của trận đấu';
}

export const DAMAGE_MIN_PX = 18;
export const DAMAGE_MAX_PX = 40;
const DAMAGE_FULL = 900;

/** Cosmetic damage for one landed hit. It never feeds the score or the boss HP. */
export function hitDamage(hit: number, totalHits: number, streak: number, ulti: boolean) {
  const base = 100 + Math.min(Math.max(streak, 0), 20) * 10;
  const power = (ulti ? 1.6 : 1) * (hit >= totalHits ? 1.8 : 1);
  return Math.round(base * power) + (hit % 3) * 7;
}

/** Bigger damage, bigger number, within fixed bounds. */
export function damageFontPx(damage: number) {
  return Math.round(DAMAGE_MIN_PX + (DAMAGE_MAX_PX - DAMAGE_MIN_PX) * Math.min(Math.max(damage / DAMAGE_FULL, 0), 1));
}

/** Streak milestone that styles the answer box; 0 below the first one. */
export function inputStreakTier(streak: number) {
  return streak >= 20 ? 20 : streak >= 10 ? 10 : streak >= 5 ? 5 : streak >= 3 ? 3 : 0;
}
