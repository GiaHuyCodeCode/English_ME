'use client';

import { useEffect, useState } from 'react';
import { Dices, UserRound } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import type { GachaCard } from '@/lib/gacha/api';
import type { PlayStyle } from '@/lib/gacha/play-style';
import { HeroSprite } from './HeroSprite';
import { MODES } from '@/components/exercises/vocabulary-blocks/BattleModeSwitch';
import { readBattleMode, type BattleMode } from '@/components/exercises/vocabulary-blocks/battle-mode';
import { FormCrest } from './FormMark';
import { PixelStyleSwitch } from './PixelStyleSwitch';

const NAME_BY_ID = new Map(HERO_CATALOG.map((h) => [h.id, h.name]));

interface Props {
  open: boolean;
  style: PlayStyle;
  chest: readonly GachaCard[];
  onClose: () => void;
  onConfirm: (style: PlayStyle, battleMode: BattleMode) => void;
  confirmLabel?: string;
}

function Choice({ active, onClick, icon, title, hint }: {
  active: boolean; onClick: () => void; icon: React.ReactNode; title: string; hint: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        'flex min-h-[64px] flex-1 cursor-pointer items-start gap-3 rounded-md border p-3 text-left transition-colors',
        active ? 'border-primary bg-primary/10' : 'border-border hover:border-border-strong',
      )}
    >
      <span className="mt-0.5 shrink-0 text-primary" aria-hidden>{icon}</span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
    </button>
  );
}

/** Before a battle: Normal or Cinematic, and Random from the chest or one chosen hero. Remembered afterwards. */
export function BattleSetupSheet({ open, style, chest, onClose, onConfirm, confirmLabel = 'Xong' }: Props) {
  const [mode, setMode] = useState<BattleMode>('normal');
  const [hero, setHero] = useState(style.hero);
  const [fixed, setFixed] = useState<string | undefined>(style.fixedHeroId);

  useEffect(() => {
    if (!open) return;
    setMode(readBattleMode());
    setHero(style.hero);
    setFixed(style.fixedHeroId);
  }, [open, style]);

  const empty = chest.length === 0;
  const chosen = chest.find((c) => c.heroId === fixed)?.heroId ?? chest[0]?.heroId;

  const confirm = () => {
    const styleMode = mode === 'cinematic' ? 'CINEMATIC' : 'NORMAL';
    onConfirm(hero === 'FIXED' && chosen && mode !== 'simple'
      ? { mode: styleMode, hero: 'FIXED', fixedHeroId: chosen }
      : { mode: styleMode, hero: 'RANDOM' }, mode);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Chọn chế độ trước khi vào bài"
      description="Lựa chọn này được nhớ cho các bài sau. Đổi lại bất cứ lúc nào ở Sảnh."
      maxWidthClass="max-w-xl"
      footer={<Button onClick={confirm}>{confirmLabel}</Button>}
    >
      <div className="space-y-5">
        <div role="radiogroup" aria-label="Chế độ khung chiến đấu" className="flex flex-col gap-2 sm:flex-row">
          {MODES.map(({ id, label, hint, Icon }) => (
            <Choice key={id} active={mode === id} onClick={() => setMode(id)} icon={<Icon size={18} />} title={label} hint={hint} />
          ))}
        </div>

        {mode !== 'simple' && (
          <div role="radiogroup" aria-label="Chọn hero" className="flex flex-col gap-2 sm:flex-row">
            <Choice active={hero === 'RANDOM' || empty} onClick={() => setHero('RANDOM')} icon={<Dices size={18} />}
              title="Random từ rương" hint="Đổi hero theo chuỗi đúng, chỉ dùng hero của bạn" />
            <Choice active={hero === 'FIXED' && !empty} onClick={() => !empty && setHero('FIXED')} icon={<UserRound size={18} />}
              title="Hero chỉ định" hint="Một hero duy nhất, sao tăng theo chuỗi đúng" />
          </div>
        )}

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Kiểu pixel hero</p>
          <PixelStyleSwitch />
        </div>

        {empty && mode !== 'simple' && (
          <p className="rounded-md border border-border bg-rail p-3 text-xs text-muted-foreground" role="status">
            Rương chưa có hero. Mở túi ở Túi Mê để có hero chiến đấu.
          </p>
        )}

        {!empty && hero === 'FIXED' && mode !== 'simple' && (
          <ul aria-label="Hero trong rương" className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
            {chest.map((card) => {
              const name = NAME_BY_ID.get(card.heroId as never) ?? card.heroId;
              return (
                <li key={card.heroId}>
                  <button
                    type="button"
                    aria-pressed={card.heroId === chosen}
                    onClick={() => setFixed(card.heroId)}
                    className={cn(
                      'flex w-full cursor-pointer flex-col items-center gap-0.5 rounded-md border px-2 pb-2 pt-1 text-center text-sm transition-colors',
                      card.heroId === chosen ? 'border-primary bg-primary/10' : 'border-border hover:border-border-strong',
                    )}
                  >
                    <HeroSprite heroId={card.heroId} form={card.star} scale={1.75} label={name} />
                    <span className="block w-full truncate text-xs font-semibold text-foreground">{name}</span>
                    <FormCrest star={card.star} size={22} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Dialog>
  );
}
