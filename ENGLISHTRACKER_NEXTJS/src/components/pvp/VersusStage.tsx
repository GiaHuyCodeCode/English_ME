'use client';

import { HeroSprite } from '@/components/gacha/HeroSprite';
import { usePlayerHero } from '@/components/gacha/PlayerHero';

/** The arena gate: the student's own hero on one side, an unknown opponent on the other. */
export function VersusStage({ searching }: { searching: boolean }) {
  const { hero, form, owned } = usePlayerHero();

  return (
    <div className="relative grid grid-cols-[1fr_auto_1fr] items-end overflow-hidden rounded-[13px] border border-[#4b526c] bg-[#151a2e] px-2 pt-5">
      <div className="absolute inset-x-0 bottom-0 h-16 border-t-2 border-[#c9923f] bg-[#1b2a5c]" aria-hidden="true" />
      <figure className="relative grid justify-items-center">
        <span className="flex h-36 w-full items-end justify-center sm:h-44">
          <span className="flex w-full justify-center [zoom:.75] sm:[zoom:1]"><HeroSprite heroId={hero.id} form={form} scale={3.6} className="shrink-0" eager /></span>
        </span>
        <figcaption className="grid h-14 content-center text-center text-sm font-bold">
          {hero.name}
          <span className="text-xs font-medium text-[#b9bdd2]">{owned ? 'Hero của bạn' : 'Hero mẫu'}</span>
        </figcaption>
      </figure>
      <span className="relative mb-20 text-3xl font-bold text-[#f1c583]" aria-hidden="true">VS</span>
      <figure className="relative grid justify-items-center">
        <span className="grid h-36 place-items-center sm:h-44" aria-hidden="true">
          <span className={`grid h-24 w-20 place-items-center rounded-lg border-2 border-dashed border-[#5a6385] bg-[#0d1020] text-4xl font-bold text-[#b9bdd2] ${searching ? 'motion-safe:animate-pulse' : ''}`}>?</span>
        </span>
        <figcaption className="grid h-14 content-center text-center text-sm font-bold">
          {searching ? 'Đang tìm…' : 'Đối thủ'}
          <span className="text-xs font-medium text-[#b9bdd2]">{searching ? 'Giữ màn hình này mở' : 'Bạn cùng lớp'}</span>
        </figcaption>
      </figure>
    </div>
  );
}
