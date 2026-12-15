'use client';

import { useEffect, useMemo, useState } from 'react';
import { Gift } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SCHOOLS, type SchoolId } from '@/components/exercises/vocabulary-blocks/hero-schools';
import { gachaApi, type GachaConfig } from '@/lib/gacha/api';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import { SCHOOL_EN } from '@/lib/gacha/facts';

const WORKS = Array.from(new Set(HERO_CATALOG.map((h) => h.work))).sort((a, b) => a.localeCompare(b));
const SCHOOL_IDS = Object.keys(SCHOOLS) as SchoolId[];

type Status = 'idle' | 'saving' | 'saved' | 'error';

function Switch({ on, label, onChange, disabled }: { on: boolean; label: string; onChange: (next: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60 ${on ? 'border-success bg-success' : 'border-border bg-rail'}`}
    >
      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

/** Teacher settings for Túi Mê: which anime bags exist, the fact language, and the weekly school. */
export default function GachaSettingsCard({ refreshKey }: { refreshKey?: unknown }) {
  const [config, setConfig] = useState<GachaConfig | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [animeSwitch, setAnimeSwitch] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    gachaApi.getConfig().then((c) => {
      if (!alive || !c) return;
      setConfig(c);
      setAnimeSwitch(c.animeEnabled.length > 0);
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

  const filtered = useMemo(
    () => WORKS.filter((w) => w.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );

  if (!config) {
    return (
      <Card>
        <CardHeader><CardTitle>Túi Mê (Gacha)</CardTitle></CardHeader>
        <p role="status" className="text-sm text-muted-foreground">{status === 'error' ? 'Không tải được cài đặt Gacha.' : 'Đang tải…'}</p>
      </Card>
    );
  }

  const enabled = new Set(config.animeEnabled);
  const toggleWork = (work: string, on: boolean) => {
    const next = new Set(enabled);
    if (on) next.add(work); else next.delete(work);
    void save({ ...config, animeEnabled: Array.from(next).sort() });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Gift className="h-4 w-4" aria-hidden="true" /> Túi Mê (Gacha)</CardTitle>
        <CardDescription>
          Túi theo trường phái luôn có. Túi theo từng bộ anime/manhwa mặc định ẩn: bạn bật từng bộ khi muốn học viên mở được.
        </CardDescription>
      </CardHeader>

      <div className="space-y-6">
        <section className="space-y-3" aria-label="Túi Anime">
          <label className="inline-flex min-h-[44px] items-center gap-3">
            <Switch
              on={animeSwitch}
              label="Túi Anime"
              onChange={(next) => {
                setAnimeSwitch(next);
                if (!next && config.animeEnabled.length) void save({ ...config, animeEnabled: [] });
              }}
            />
            <span className="text-sm font-semibold">{animeSwitch ? 'Túi Anime: đang mở' : 'Túi Anime: đang tắt'}</span>
          </label>
          {animeSwitch && (
            <div className="space-y-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm bộ…"
                aria-label="Tìm bộ anime"
                className="h-10 w-full max-w-xs rounded-md border border-border bg-surface px-3 text-sm"
              />
              <ul className="grid max-h-64 grid-cols-1 gap-1 overflow-y-auto rounded-md border border-border p-2 sm:grid-cols-2" aria-label="Danh sách bộ">
                {filtered.map((work) => (
                  <li key={work}>
                    <label className="flex min-h-[36px] cursor-pointer items-center gap-2 text-sm">
                      <input type="checkbox" checked={enabled.has(work)} onChange={(e) => toggleWork(work, e.target.checked)} />
                      {work}
                    </label>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">{config.animeEnabled.length} bộ đang bật.</p>
            </div>
          )}
        </section>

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

        <div className="space-y-2">
          <label htmlFor="weekly-school" className="text-sm font-semibold">Trường phái của tuần (giảm 10% giá túi)</label>
          <select
            id="weekly-school"
            value={config.weeklySchool ?? ''}
            onChange={(e) => void save({ ...config, weeklySchool: e.target.value || null })}
            className="block h-10 w-full max-w-sm rounded-md border border-border bg-surface px-2 text-sm"
          >
            <option value="">Tự xoay mỗi tuần</option>
            {SCHOOL_IDS.map((id) => <option key={id} value={id}>{SCHOOL_EN[id]} · {SCHOOLS[id].name}</option>)}
          </select>
        </div>

        <p role="status" className="text-sm">
          {status === 'saving' && <span className="text-muted-foreground">Đang lưu…</span>}
          {status === 'saved' && <span className="text-success">Đã lưu. Học viên thấy thay đổi ở lần tải trang kế tiếp.</span>}
          {status === 'error' && <span className="text-destructive">Chưa lưu được. Kiểm tra kết nối rồi thử lại.</span>}
        </p>
      </div>
    </Card>
  );
}
