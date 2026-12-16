'use client';

import { cn } from '@/lib/utils';
import { setPixelStyle, usePixelStyle, type PixelStyle } from '@/lib/pixel-style';

const OPTIONS: { id: PixelStyle; label: string; hint: string }[] = [
  { id: 'new', label: 'Pixel mới', hint: 'Hero chibi, mỗi hình thái một diện mạo' },
  { id: 'old', label: 'Pixel cũ', hint: 'Hero pixel gốc và ảnh minh hoạ' },
];

/** Switches every hero between the new chibi pixel art and the original sprites. Remembered on this device. */
export function PixelStyleSwitch({ className }: { className?: string }) {
  const style = usePixelStyle();
  return (
    <div role="radiogroup" aria-label="Kiểu pixel của hero" className={cn('flex flex-col gap-2 sm:flex-row', className)}>
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={style === o.id}
          onClick={() => setPixelStyle(o.id)}
          className={cn(
            'min-h-[44px] flex-1 cursor-pointer rounded-md border px-3 py-2 text-left',
            style === o.id ? 'border-primary bg-primary/10' : 'border-border hover:bg-rail',
          )}
        >
          <span className="block text-sm font-semibold text-foreground">{o.label}</span>
          <span className="block text-xs text-muted-foreground">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}
