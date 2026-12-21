'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { HeroSprite } from './HeroSprite';
import { formOf } from '@/lib/gacha/forms';
import { heroFormInfo } from '@/lib/gacha/hero-forms';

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
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-1.5" aria-label="Bốn hình thái">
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
              style={open ? { borderColor: formOf(form).main } : undefined}
              className={cn(
                'flex h-16 w-full items-center justify-center overflow-hidden rounded-lg border-2 text-lg font-bold',
                open ? 'bg-[#171c30]' : 'cursor-pointer border-dashed border-foreground/40 bg-foreground/5 text-foreground/70 hover:border-foreground/60',
                preview === form && 'border-primary bg-[#171c30]',
              )}
            >
              {showing ? <HeroSprite heroId={heroId} form={form} scale={1} label={`Form ${form}`} /> : '?'}
            </button>
            <span className="mt-0.5 flex justify-center text-[11px] font-bold text-foreground">{formOf(form).roman}</span>
            {open && heroFormInfo(heroId, form) && (
              <span className="flex flex-col items-center text-center leading-tight" title={heroFormInfo(heroId, form)!.move}>
                <span className="text-[9px] font-semibold text-foreground/80">{heroFormInfo(heroId, form)!.name}</span>
                <span className="text-[8px] text-foreground/60">{heroFormInfo(heroId, form)!.move}</span>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
