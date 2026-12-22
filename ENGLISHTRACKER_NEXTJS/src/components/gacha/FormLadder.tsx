'use client';

import { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HeroSprite } from './HeroSprite';
import { formOf } from '@/lib/gacha/forms';

interface Props {
  heroId: string;
  star: number;
  /** The form shown on the stage above. */
  selected: number;
  onSelect: (form: number) => void;
}

/** The four forms of a hero: an unlocked one goes up on the stage when tapped, a locked one shows itself for two seconds. */
export function FormLadder({ heroId, star, selected, onSelect }: Props) {
  const [preview, setPreview] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const peek = (form: number) => {
    setPreview(form);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPreview(null), 2000);
  };

  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Bốn hình thái">
      {[1, 2, 3, 4].map((form) => {
        const open = form <= star;
        const on = open && form === selected;
        const look = formOf(form);
        return (
          <li key={form}>
            <button
              type="button"
              aria-pressed={open ? on : undefined}
              onClick={() => (open ? onSelect(form) : peek(form))}
              aria-label={open ? `Xem hình thái ${look.roman}` : `Hình thái ${look.roman}, chưa mở. Chạm để xem trước`}
              style={on ? { borderColor: look.main } : undefined}
              className={cn(
                'flex w-full cursor-pointer flex-col items-center overflow-hidden rounded-lg border-2 pb-1.5 text-white transition-colors',
                open ? 'border-white/10 bg-white/10 hover:bg-white/15' : 'border-dashed border-white/25 bg-transparent hover:border-white/45',
              )}
            >
              <span className="flex h-14 items-center justify-center">
                {open || preview === form
                  ? <HeroSprite heroId={heroId} form={form} scale={1.1} className="max-w-none shrink-0" />
                  : <Lock size={18} className="text-white/60" aria-hidden="true" />}
              </span>
              <span className="text-xs font-bold" style={{ color: open ? look.hi : 'rgba(255,255,255,.7)' }}>{look.roman}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
