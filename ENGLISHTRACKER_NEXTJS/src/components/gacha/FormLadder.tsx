'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { HeroSprite } from './HeroSprite';
import { formOf } from '@/lib/gacha/forms';

/** The four forms of a hero: unlocked ones show the sprite, locked ones are "?" that preview for two seconds on tap. */
export function FormLadder({ heroId, star }: { heroId: string; star: number }) {
  const [preview, setPreview] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const show = (form: number) => {
    setPreview(form);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPreview(null), 2000);
  };

  return (
    <ol className="grid grid-cols-4 gap-1.5" aria-label="Bốn hình thái">
      {[1, 2, 3, 4].map((form) => {
        const open = form <= star;
        const showing = open || preview === form;
        return (
          <li key={form}>
            <button
              type="button"
              disabled={open}
              onClick={() => show(form)}
              aria-label={open ? `Hình thái ${form}` : `Hình thái ${form}, chưa mở. Chạm để xem trước`}
              className={cn(
                'flex h-16 w-full items-center justify-center overflow-hidden rounded-md border text-lg font-bold',
                open ? 'border-amber-400/60 bg-amber-50' : 'cursor-pointer border-dashed border-border text-muted-foreground',
                preview === form && 'border-primary',
              )}
            >
              {showing ? <HeroSprite heroId={heroId} form={form} scale={1} label={`Form ${form}`} /> : '?'}
            </button>
            <span className="mt-0.5 flex justify-center text-[10px] font-bold">{formOf(form).roman}</span>
          </li>
        );
      })}
    </ol>
  );
}
