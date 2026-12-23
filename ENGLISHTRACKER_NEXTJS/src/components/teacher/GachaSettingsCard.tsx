'use client';

import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { gachaApi, type GachaConfig } from '@/lib/gacha/api';


type Status = 'idle' | 'saving' | 'saved' | 'error';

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

        <p role="status" className="text-sm">
          {status === 'saving' && <span className="text-muted-foreground">Đang lưu…</span>}
          {status === 'saved' && <span className="text-success">Đã lưu. Học viên thấy thay đổi ở lần tải trang kế tiếp.</span>}
          {status === 'error' && <span className="text-destructive">Chưa lưu được. Kiểm tra kết nối rồi thử lại.</span>}
        </p>
      </div>
    </Card>
  );
}
