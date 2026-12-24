'use client';

import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { gachaApi, type GachaConfig } from '@/lib/gacha/api';
import type { CoinRates } from '@/lib/gacha/coins-message';


type Status = 'idle' | 'saving' | 'saved' | 'error';

const RATE_FIELDS: { key: keyof CoinRates; label: string; min: number; max: number }[] = [
  { key: 'base', label: 'Hoàn thành bài (coin)', min: 1, max: 1000 },
  { key: 'perCorrect', label: 'Mỗi từ đúng (coin)', min: 0, max: 100 },
  { key: 'practice1', label: 'Luyện lần 1 (%)', min: 1, max: 100 },
  { key: 'practice2', label: 'Luyện lần 2 (%)', min: 1, max: 100 },
  { key: 'practice3', label: 'Luyện lần 3 (%)', min: 1, max: 100 },
];

/** Typed rates are saved together by the button; the browser's min/max validation blocks bad numbers. */
function CoinRatesForm({ rates, onSave }: { rates: CoinRates; onSave: (rates: CoinRates) => void }) {
  const [draft, setDraft] = useState<Record<string, string>>(() => Object.fromEntries(RATE_FIELDS.map((f) => [f.key, String(rates[f.key])])));
  // A perfect ten-word lesson: base, ten words and the 5 and 10 streak bonuses.
  const sample = Number(draft.base) + 10 * Number(draft.perCorrect) + 15;
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(Object.fromEntries(RATE_FIELDS.map((f) => [f.key, Number(draft[f.key])])) as unknown as CoinRates);
      }}
    >
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Coin nhận được mỗi bài luyện tập</legend>
        <div className="flex flex-wrap items-end gap-3">
          {RATE_FIELDS.map((f) => (
            <label key={f.key} className="space-y-1 text-sm">
              <span className="block">{f.label}</span>
              <input
                type="number"
                required
                step={1}
                min={f.min}
                max={f.max}
                value={draft[f.key]}
                onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                className="h-10 w-28 rounded-md border border-border bg-surface px-3 text-sm"
              />
            </label>
          ))}
          <button type="submit" className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">
            Lưu mức coin
          </button>
        </div>
      </fieldset>
      <p className="text-xs text-muted-foreground">
        Bài 10 từ đúng hết: {sample} coin khi làm bài được giao, {Math.round(sample * Number(draft.practice1) / 100)} coin khi luyện lần 1. Rương rẻ nhất giá 400 coin.
      </p>
    </form>
  );
}

/** Teacher settings for Túi Mê: which anime bags exist, the fact language, and the weekly school. */
export default function GachaSettingsCard({ refreshKey }: { refreshKey?: unknown }) {
  const [config, setConfig] = useState<GachaConfig | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    let alive = true;
    gachaApi.getConfig().then((c) => {
      if (!alive || !c) return;
      setConfig(c);
    }).catch(() => alive && setStatus('error'));
    return () => { alive = false; };
  }, [refreshKey]);

  const save = async (next: GachaConfig) => {
    const previous = config;
    setConfig(next);
    setStatus('saving');
    try {
      setConfig(await gachaApi.putConfig(next));
      setStatus('saved');
    } catch {
      setConfig(previous);
      setStatus('error');
    }
  };

  if (!config) {
    return (
      <Card>
        <CardHeader><CardTitle>Túi Mê (Gacha)</CardTitle></CardHeader>
        <p role="status" className="text-sm text-muted-foreground">{status === 'error' ? 'Không tải được cài đặt Gacha.' : 'Đang tải…'}</p>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><div>
        <CardTitle className="flex items-center gap-2"><Gift className="h-4 w-4" aria-hidden="true" /> Túi Mê (Gacha)</CardTitle>
        <CardDescription>
          Học viên chọn loại túi (thường, Khám phá, Nâng sao), mỗi túi rút từ cả 100 hero.
        </CardDescription>
      </div></CardHeader>

      <div className="space-y-6">
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Ngôn ngữ của fact hero</legend>
          <div className="flex flex-wrap gap-4">
            {([['BI', 'Song ngữ (Anh + Việt)'], ['EN', 'Chỉ tiếng Anh']] as const).map(([value, label]) => (
              <label key={value} className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-sm">
                <input type="radio" name="fact-mode" checked={config.factMode === value} onChange={() => void save({ ...config, factMode: value })} />
                {label}
              </label>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Tên hero, tên anime, chiêu thức luôn giữ tiếng Anh.</p>
        </fieldset>

        {config.coins && <CoinRatesForm rates={config.coins} onSave={(coins) => void save({ ...config, coins })} />}

        <p role="status" className="text-sm">
          {status === 'saving' && <span className="text-muted-foreground">Đang lưu…</span>}
          {status === 'saved' && <span className="text-success">Đã lưu. Học viên thấy thay đổi ở lần tải trang kế tiếp.</span>}
          {status === 'error' && <span className="text-destructive">Chưa lưu được. Kiểm tra kết nối rồi thử lại.</span>}
        </p>
      </div>
    </Card>
  );
}
