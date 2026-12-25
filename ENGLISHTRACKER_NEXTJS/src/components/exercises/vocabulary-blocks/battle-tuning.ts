// The battle settings a teacher can tune from the dashboard (Cài đặt > Trận đấu): how long combos and ultimates play
// in Normal and Cinematic, and how much effect work may run at once. Stored on the server with the other class
// settings; every value is clamped here, on read, so a bad or old value can never break a battle.
import { useSyncExternalStore } from 'react';

export type HeroArtStyle = 'roblox3d';

export interface BattleTuning {
  /** Phong cách hiển thị Hero: Pixel Cổ Điển (64x48), Pixel HD (128x96), hoặc Hero Roblox 3D (100 Hero x 4 Level). */
  heroArtStyle: HeroArtStyle;
  /** Hero chủ lực: one random hero fights the whole lesson and grows with the streak; false = a new hero at each streak milestone. */
  heroMain: boolean;
  /** Show the hero's mark (its logo) on every blow; false leaves only the technique's own effect in view. */
  heroMark: boolean;
  normalComboStretch: number;
  normalUltiStretch: number;
  /** Longest an ultimate may play in Normal, seconds. */
  normalUltiMaxSec: number;
  normalBossGetUp: boolean;
  /** The hero turns its back after an ultimate only on the lesson's last word. */
  normalTurnAwayOnlyLast: boolean;
  /** Most all live effects may cost at once while an ultimate plays, ms on the measuring PC. */
  normalFxBudgetMs: number;

  cinematicComboStretch: number;
  cinematicUltiStretch: number;
  /** Longest an ultimate may play in Cinematic, seconds; 0 = no limit. */
  cinematicUltiMaxSec: number;
  cinematicBossGetUp: boolean;
  cinematicTurnAwayOnlyLast: boolean;
  /** The next word waits for the scene however long the ultimate takes (no fixed deadline). */
  cinematicWaitForScene: boolean;
  cinematicFxBudgetMs: number;
  /** Cinematic: an ultimate's effect that does not fit the budget waits up to this long for room, instead of stacking. */
  cinematicFxStaggerMaxMs: number;
}

export type BattleTuningKey = keyof BattleTuning;

interface NumberField {
  key: BattleTuningKey;
  kind: 'number';
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  /** 0 is allowed and means "no limit" (outside min..max). */
  zeroMeansNone?: boolean;
}
interface SwitchField {
  key: BattleTuningKey;
  kind: 'switch';
  label: string;
  hint: string;
}
interface SelectField {
  key: BattleTuningKey;
  kind: 'select';
  label: string;
  hint: string;
  options: readonly { value: string; label: string; hint: string }[];
}
export type BattleTuningField = NumberField | SwitchField | SelectField;

export const DEFAULT_BATTLE_TUNING: Readonly<BattleTuning> = {
  heroArtStyle: 'roblox3d',
  heroMain: false,
  heroMark: false,
  normalComboStretch: 1,
  normalUltiStretch: 1.25,
  normalUltiMaxSec: 6.5,
  normalBossGetUp: true,
  normalTurnAwayOnlyLast: false,
  normalFxBudgetMs: 10,
  cinematicComboStretch: 1.3,
  cinematicUltiStretch: 1.6,
  cinematicUltiMaxSec: 0,
  cinematicBossGetUp: true,
  cinematicTurnAwayOnlyLast: true,
  cinematicWaitForScene: true,
  cinematicFxBudgetMs: 8,
  cinematicFxStaggerMaxMs: 600,
};

/** The dashboard's form, grouped as it is shown. Labels are for the teacher. */
export const BATTLE_TUNING_GROUPS: readonly { title: string; description: string; fields: readonly BattleTuningField[] }[] = [
  {
    title: 'Hero',
    description: 'Hình tượng hero, logo khi ra đòn và cách hero thay đổi khi đạt chuỗi đúng 5, 10, 15, 20.',
    fields: [
      {
        key: 'heroArtStyle',
        kind: 'select',
        label: 'Hình tượng Hero',
        hint: 'Sử dụng duy nhất hệ thống Hero Roblox 3D (100 Hero × 4 Level tiến hóa, Pre-bake 60 FPS).',
        options: [
          { value: 'roblox3d', label: 'Hero Roblox 3D', hint: 'Khung xương 3D chung, 4 cấp tiến hóa & Ulti độc bản 60 FPS.' },
        ],
      },
      { key: 'heroMain', kind: 'switch', label: 'Hero chủ lực (tắt = Đổi hero)', hint: 'Bật: vào bài random 1 hero, hero mạnh dần theo chuỗi; mỗi mốc chuỗi học sinh chọn Nâng cấp hoặc Đổi hero. Tắt: mỗi mốc chuỗi tự đổi sang hero khác như trước.' },
      { key: 'heroMark', kind: 'switch', label: 'Hiện logo hero khi ra đòn', hint: 'Tắt: bỏ logo nằm giữa đòn đánh của cả 150 hero để thấy trọn hiệu ứng chiêu. Đòn đánh và ulti giữ nguyên.' },
    ],
  },
  {
    title: 'Chế độ Normal',
    description: 'Nhịp chiêu ở chế độ chiến đấu mặc định.',
    fields: [
      { key: 'normalComboStretch', kind: 'number', label: 'Độ chậm chiêu thường', hint: '1 = tốc độ gốc; 1.3 = chậm hơn 30%.', min: 0.8, max: 2, step: 0.05, unit: '×' },
      { key: 'normalUltiStretch', kind: 'number', label: 'Độ chậm ulti', hint: '1 = tốc độ gốc; 1.25 = chậm hơn 25%.', min: 1, max: 2.5, step: 0.05, unit: '×' },
      { key: 'normalUltiMaxSec', kind: 'number', label: 'Ulti dài tối đa', hint: 'Ulti không bao giờ dài hơn mức này.', min: 3.5, max: 15, step: 0.5, unit: 'giây' },
      { key: 'normalBossGetUp', kind: 'switch', label: 'Chờ boss đứng dậy sau ulti', hint: 'Câu mới hiện sau khi boss bị hạ đã nằm xuống và đứng dậy hẳn.' },
      { key: 'normalTurnAwayOnlyLast', kind: 'switch', label: 'Chỉ quay lưng ở ulti của từ cuối', hint: 'Các ulti khác bỏ pha hero quay lưng, nên ngắn hơn.' },
      { key: 'normalFxBudgetMs', kind: 'number', label: 'Ngân sách effect khi ulti', hint: 'Tổng chi phí effect cùng lúc. Thấp hơn = mượt hơn trên máy yếu, ít effect hơn.', min: 4, max: 30, step: 1, unit: 'ms' },
    ],
  },
  {
    title: 'Chế độ Cinematic',
    description: 'Chiêu được phép dài hơn; effect được giãn ra theo thời gian thay vì chồng lên nhau.',
    fields: [
      { key: 'cinematicComboStretch', kind: 'number', label: 'Độ chậm chiêu thường', hint: '1.3 = chậm hơn 30%, từng đòn rõ hơn.', min: 0.8, max: 2.5, step: 0.05, unit: '×' },
      { key: 'cinematicUltiStretch', kind: 'number', label: 'Độ chậm ulti', hint: '1.6 = chậm hơn 60%.', min: 1, max: 3, step: 0.05, unit: '×' },
      { key: 'cinematicUltiMaxSec', kind: 'number', label: 'Ulti dài tối đa', hint: '0 = không giới hạn.', min: 3.5, max: 30, step: 0.5, unit: 'giây', zeroMeansNone: true },
      { key: 'cinematicBossGetUp', kind: 'switch', label: 'Chờ boss đứng dậy sau ulti', hint: 'Câu mới hiện sau khi boss bị hạ đã đứng dậy hẳn.' },
      { key: 'cinematicTurnAwayOnlyLast', kind: 'switch', label: 'Chỉ quay lưng ở ulti của từ cuối', hint: 'Các ulti khác bỏ pha hero quay lưng, nên ngắn hơn đáng kể.' },
      { key: 'cinematicWaitForScene', kind: 'switch', label: 'Không cắt chiêu theo giờ', hint: 'Câu mới chờ chiêu diễn xong, dù chiêu dài bao lâu (Enter vẫn bỏ qua được).' },
      { key: 'cinematicFxBudgetMs', kind: 'number', label: 'Ngân sách effect khi ulti', hint: 'Tổng chi phí effect cùng lúc. Thấp hơn = mượt hơn, effect được giãn ra nhiều hơn.', min: 4, max: 30, step: 1, unit: 'ms' },
      { key: 'cinematicFxStaggerMaxMs', kind: 'number', label: 'Giãn effect tối đa', hint: 'Effect của ulti chưa có chỗ sẽ chờ tối đa chừng này rồi mới phát, thay vì chồng lên nhau. 0 = không chờ.', min: 0, max: 2000, step: 50, unit: 'ms' },
    ],
  },
];

const FIELDS: readonly BattleTuningField[] = BATTLE_TUNING_GROUPS.flatMap((g) => g.fields);

/** Any stored value (partial, old, wrong types) to a complete, in-range tuning. */
export function normalizeBattleTuning(raw: unknown): BattleTuning {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const out = { ...DEFAULT_BATTLE_TUNING } as Record<BattleTuningKey, number | boolean | string>;
  for (const field of FIELDS) {
    const key = field.key;
    const v = src[key];
    if (field.kind === 'switch') {
      if (typeof v === 'boolean') out[key] = v;
      continue;
    }
    if (field.kind === 'select') {
      if (typeof v === 'string' && field.options.some((o) => o.value === v)) {
        out[key] = v;
      }
      continue;
    }
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
    if (!Number.isFinite(n)) continue;
    out[key] = field.zeroMeansNone && n <= 0 ? 0 : Math.min(field.max, Math.max(field.min, n));
  }
  return out as unknown as BattleTuning;
}

// One shared tuning for the page: set from the server's settings, read by the battle.
let current: BattleTuning = { ...DEFAULT_BATTLE_TUNING };
const listeners = new Set<() => void>();

export function getBattleTuning(): BattleTuning {
  return current;
}

export function setBattleTuning(raw: unknown): BattleTuning {
  const next = normalizeBattleTuning(raw);
  if (JSON.stringify(next) !== JSON.stringify(current)) {
    current = next;
    listeners.forEach((l) => l());
  }
  return current;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

const SERVER_TUNING = { ...DEFAULT_BATTLE_TUNING };
export function useBattleTuning(): BattleTuning {
  return useSyncExternalStore(subscribe, getBattleTuning, () => SERVER_TUNING);
}
