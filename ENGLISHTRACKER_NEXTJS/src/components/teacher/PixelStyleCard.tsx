'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { savePixelStyle } from '@/lib/local-store';
import { usePixelStyle, type PixelStyle } from '@/lib/pixel-style';
import { cn } from '@/lib/utils';

const OPTIONS: { id: PixelStyle; label: string; hint: string }[] = [
  { id: 'new', label: 'Pixel mới', hint: 'Hero chibi, mỗi hình thái một diện mạo và vũ khí riêng' },
  { id: 'old', label: 'Pixel cũ', hint: 'Hero pixel gốc và ảnh minh hoạ trong thẻ' },
];

/** Teacher-only switch: every student's heroes (battle, chest, cards) follow it from their next page load. */
export default function PixelStyleCard() {
  const style = usePixelStyle();
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const choose = async (next: PixelStyle) => {
    if (next === style) return;
    setStatus('saving');
    try { await savePixelStyle(next); setStatus('saved'); } catch { setStatus('error'); }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4" aria-hidden="true" />Kiểu pixel của hero</CardTitle>
        <CardDescription>Chỉ giáo viên đổi được. Học viên thấy kiểu này ở trận đấu, Rương và thẻ hero, từ lần tải trang kế tiếp.</CardDescription>
      </CardHeader>
      <div role="radiogroup" aria-label="Kiểu pixel của hero" className="flex flex-col gap-2 sm:flex-row">
        {OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={style === o.id}
            disabled={status === 'saving'}
            onClick={() => void choose(o.id)}
            className={cn('min-h-[44px] flex-1 cursor-pointer rounded-md border px-3 py-2 text-left disabled:opacity-60', style === o.id ? 'border-primary bg-primary/10' : 'border-border hover:bg-rail')}
          >
            <span className="block text-sm font-semibold">{o.label}</span>
            <span className="block text-xs text-muted-foreground">{o.hint}</span>
          </button>
        ))}
      </div>
      <p role="status" className="mt-3 text-sm">
        {status === 'saved' && <span className="text-success">Đã lưu cho cả lớp.</span>}
        {status === 'error' && <span className="text-destructive">Chưa lưu được. Kiểm tra kết nối rồi thử lại.</span>}
      </p>
    </Card>
  );
}
