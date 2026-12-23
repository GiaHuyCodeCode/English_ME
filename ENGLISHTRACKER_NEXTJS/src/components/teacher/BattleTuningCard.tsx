'use client';

import { useEffect, useState } from 'react';
import { Swords } from 'lucide-react';
import { getBattleTuningConfig, saveBattleTuning } from '@/lib/local-store';
import {
  BATTLE_TUNING_GROUPS,
  DEFAULT_BATTLE_TUNING,
  normalizeBattleTuning,
  type BattleTuning,
  type BattleTuningField,
} from '@/components/exercises/vocabulary-blocks/battle-tuning';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';

type Draft = Record<string, string | boolean>;

const toDraft = (t: BattleTuning): Draft => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, typeof v === 'boolean' ? v : String(v)]));

function fieldError(field: BattleTuningField, value: string | boolean): string | undefined {
  if (field.kind !== 'number') return undefined;
  const n = Number(value);
  if (String(value).trim() === '' || !Number.isFinite(n)) return 'Nhập một số.';
  if (field.zeroMeansNone && n === 0) return undefined;
  if (n < field.min || n > field.max) return `Nhập từ ${field.min} đến ${field.max}${field.zeroMeansNone ? ' (hoặc 0 = không giới hạn)' : ''}.`;
  return undefined;
}

/** Teacher dashboard: every battle pacing and effect setting, saved for the whole class. */
export default function BattleTuningCard({ refreshKey }: { refreshKey?: unknown }) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(getBattleTuningConfig()));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Show the server values once the data has loaded.
  useEffect(() => {
    setDraft(toDraft(getBattleTuningConfig()));
  }, [refreshKey]);

  const fields = BATTLE_TUNING_GROUPS.flatMap((g) => g.fields);
  const invalid = fields.some((f) => fieldError(f, draft[f.key]) !== undefined);

  const persist = async (value: BattleTuning | null) => {
    setStatus('saving');
    try {
      const saved = await saveBattleTuning(value);
      setDraft(toDraft(saved));
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  const set = (key: string, value: string | boolean) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setStatus('idle');
  };

  return (
    <Card>
      <CardHeader><div>
        <CardTitle className="flex items-center gap-2">
          <Swords className="h-4 w-4" aria-hidden="true" />
          Trận đấu
        </CardTitle>
        <CardDescription>
          Nhịp chiêu thức và giới hạn effect của chế độ Normal và Cinematic. Ngân sách effect thấp hơn giúp máy yếu
          (iPhone, Safari) mượt hơn; ở Cinematic, effect chưa có chỗ sẽ được giãn ra theo thời gian thay vì chồng lên nhau.
        </CardDescription>
      </div></CardHeader>

      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!invalid) void persist(normalizeBattleTuning(Object.fromEntries(fields.map((f) => [f.key, f.kind === 'number' ? Number(draft[f.key]) : draft[f.key]]))));
        }}
      >
        {BATTLE_TUNING_GROUPS.map((group) => (
          <fieldset key={group.title} className="space-y-3">
            <legend className="text-sm font-semibold">{group.title}</legend>
            <p className="text-xs text-muted-foreground">{group.description}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {group.fields.map((field) => {
                const id = `battle-${field.key}`;
                if (field.kind === 'select') {
                  const selected = String(draft[field.key] ?? DEFAULT_BATTLE_TUNING[field.key]);
                  return (
                    <div key={field.key} className="space-y-2 sm:col-span-2">
                      <span className="block text-sm font-semibold">{field.label}</span>
                      <div
                        role="radiogroup"
                        aria-label={field.label}
                        className="grid gap-2 sm:grid-cols-3"
                      >
                        {field.options.map((opt) => {
                          const active = selected === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => set(field.key, opt.value)}
                              className={`flex min-h-[44px] cursor-pointer flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors ${
                                active
                                  ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary'
                                  : 'border-border bg-surface text-muted-foreground hover:bg-rail hover:text-foreground'
                              }`}
                            >
                              <span className="text-sm font-semibold">{opt.label}</span>
                              <span className="mt-0.5 text-xs opacity-80">{opt.hint}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-xs text-muted-foreground">{field.hint}</p>
                    </div>
                  );
                }
                if (field.kind === 'switch') {
                  const on = Boolean(draft[field.key]);
                  return (
                    <div key={field.key} className="space-y-1">
                      <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-3">
                        <button
                          id={id}
                          type="button"
                          role="switch"
                          aria-checked={on}
                          aria-label={field.label}
                          onClick={() => set(field.key, !on)}
                          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${on ? 'border-success bg-success' : 'border-border bg-rail'}`}
                        >
                          <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                        <span className="text-sm font-semibold">{field.label}</span>
                      </label>
                      <p className="text-xs text-muted-foreground">{field.hint}</p>
                    </div>
                  );
                }
                const error = fieldError(field, draft[field.key]);
                const fallback = DEFAULT_BATTLE_TUNING[field.key];
                return (
                  <Field
                    key={field.key}
                    label={`${field.label} (${field.unit})`}
                    htmlFor={id}
                    hint={`${field.hint} Mặc định: ${fallback === 0 && field.zeroMeansNone ? 'không giới hạn' : String(fallback)}.`}
                    error={error}
                  >
                    <Input
                      id={id}
                      type="number"
                      inputMode="decimal"
                      min={field.zeroMeansNone ? 0 : field.min}
                      max={field.max}
                      step={field.step}
                      value={String(draft[field.key])}
                      error={Boolean(error)}
                      onChange={(event) => set(field.key, event.target.value)}
                    />
                  </Field>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" className="min-h-[44px]" disabled={status === 'saving' || invalid}>
            {status === 'saving' ? 'Đang lưu…' : 'Lưu cài đặt trận đấu'}
          </Button>
          <Button type="button" variant="outline" className="min-h-[44px]" disabled={status === 'saving'} onClick={() => void persist(null)}>
            Khôi phục mặc định
          </Button>
          <p role="status" className="text-sm">
            {status === 'saved' && <span className="text-success">Đã lưu. Học viên nhận cài đặt mới ở lần tải trang kế tiếp.</span>}
            {status === 'error' && <span className="text-destructive">Chưa lưu được. Kiểm tra kết nối rồi thử lại.</span>}
          </p>
        </div>
      </form>
    </Card>
  );
}
