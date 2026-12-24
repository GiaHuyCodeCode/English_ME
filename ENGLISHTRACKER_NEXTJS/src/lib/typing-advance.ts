// How the word-typing screen moves on after a right answer: the teacher picks one level for the whole class.

export type TypingAdvance = 'manual' | 'slow' | 'normal' | 'fast' | 'custom';

export const TYPING_ADVANCE_OPTIONS: readonly { value: TypingAdvance; label: string; hint: string }[] = [
  { value: 'manual', label: 'Không tự động', hint: 'Học viên tự bấm Enter hoặc “Tiếp tục”.' },
  { value: 'slow', label: 'Chậm', hint: 'Đánh xong, chờ thêm 2,5 giây để đọc lại từ.' },
  { value: 'normal', label: 'Vừa', hint: 'Đánh xong là sang từ mới. Đây là mặc định.' },
  { value: 'fast', label: 'Nhanh', hint: 'Đọc xong từ là sang ngay, bỏ qua hoạt cảnh còn lại.' },
  { value: 'custom', label: 'Tự chỉnh', hint: 'Bạn nhập số giây chờ.' },
];

export const TYPING_ADVANCE_MIN_MS = 1000;
export const TYPING_ADVANCE_MAX_MS = 15_000;
export const TYPING_ADVANCE_DEFAULT_MS = 4000;

const SLOW_READ_MS = 2500;

/** Missing (older backends) or unknown: what students already have. */
export const normalizeTypingAdvance = (raw: unknown): TypingAdvance =>
  TYPING_ADVANCE_OPTIONS.find((option) => option.value === raw)?.value ?? 'normal';

export function clampTypingAdvanceMs(raw: unknown): number {
  const ms = typeof raw === 'number' && Number.isFinite(raw) ? Math.round(raw) : TYPING_ADVANCE_DEFAULT_MS;
  return Math.max(TYPING_ADVANCE_MIN_MS, Math.min(TYPING_ADVANCE_MAX_MS, ms));
}

/**
 * Ms still to wait once the battle is over (null: until the student presses Enter). A student who already pressed it
 * never waits. `elapsedMs` counts from the right answer, `customMs` is the teacher's own time.
 */
export function holdAfterExchange(level: TypingAdvance, skipped: boolean, elapsedMs = 0, customMs = TYPING_ADVANCE_DEFAULT_MS): number | null {
  if (skipped) return 0;
  if (level === 'manual') return null;
  if (level === 'slow') return SLOW_READ_MS;
  if (level === 'custom') return Math.max(0, customMs - elapsedMs);
  return 0;
}
