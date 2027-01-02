'use client';

import { useEffect, useState } from 'react';
import { ChevronsUp, Crosshair, UserCheck, Flame, Gift, Laugh, Orbit, Play, Smile, Sparkles, Square, Star, Zap, ZapOff } from 'lucide-react';
import type { FaceEmotion } from '@/lib/hero-3d/accessories/face';
import { heroUltiAt } from '@/components/exercises/vocabulary-blocks/hero-identity/ulti-evolution';
import { HERO_CATALOG, type HeroCatalogEntry } from '@/lib/gacha/catalog';
import { nextStarTarget, readyToUpgrade } from '@/lib/gacha/mastery';
import { getPlayStyle, savePlayStyle, upgradeCard } from '@/lib/gacha/store';
import { UpgradeCeremony } from './UpgradeCeremony';
import type { GachaCard } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { HeroArt } from './HeroArtCard';
import { FormLadder } from './FormLadder';
import { HeroStage3D } from './HeroStage3D';
import { onAccent } from './opening/fact-stage';
import { FactionTag } from './FactionCrest';
import { FACTION_COLORS, frameColors } from '@/lib/gacha/factions';
import { FormCrest } from './FormMark';
import { formOf } from '@/lib/gacha/forms';

const BY_ID = new Map(HERO_CATALOG.map((h) => [h.id as string, h]));

const EMOTION_OPTIONS: ReadonlyArray<{ id: FaceEmotion; label: string; Icon: typeof Smile }> = [
  { id: 'idle', label: 'Tự nhiên', Icon: Smile },
  { id: 'focus', label: 'Tập trung', Icon: Crosshair },
  { id: 'battle', label: 'Tung chiêu', Icon: Flame },
  { id: 'pain', label: 'Bị đánh', Icon: ZapOff },
  { id: 'dazed', label: 'Choáng', Icon: Orbit },
  { id: 'joy', label: 'Cười', Icon: Laugh },
  { id: 'hype', label: 'Hào hứng', Icon: Sparkles },
];

export function heroEntry(id: string): HeroCatalogEntry | undefined {
  return BY_ID.get(id);
}

interface Props {
  card: GachaCard;
  onGift?: (card: GachaCard) => void;
  className?: string;
}

/**
 * One owned hero. The hero dances on a stage in front of its artwork; the same stage plays the ultimate on request, for
 * whichever unlocked form is picked below it.
 */
export function HeroCard({ card, onGift, className }: Props) {
  const [upgrading, setUpgrading] = useState(false);
  const [avatarId, setAvatarId] = useState(() => getPlayStyle().avatarId);
  const [avatarError, setAvatarError] = useState('');
  const [upgradeError, setUpgradeError] = useState('');
  const [ceremony, setCeremony] = useState<{ from: number; to: number } | null>(null);
  const [mode, setMode] = useState<'dance' | 'ulti' | 'cheer'>('dance');
  const [emotion, setEmotion] = useState<FaceEmotion>('idle');
  const playing = mode === 'ulti';
  const posing = mode === 'cheer';
  const top = formOf(card.star).n;
  const [shown, setShown] = useState<number>(top);
  // After an upgrade the new form takes the stage.
  useEffect(() => { setShown(top); }, [card.heroId, top]);
  const hero = heroEntry(card.heroId);
  if (!hero) return null;
  const next = nextStarTarget(card.star, card.mp);
  const form = formOf(shown);
  const [main, sub] = FACTION_COLORS[hero.school];
  const [edgeMain, edgeSub] = frameColors(hero.school, hero.legendary);
  // Avoid dark-on-dark active pills (e.g. bankai #111111 on #12162a card surface).
  const activeAccent = main.toLowerCase() === '#111111' ? sub : main;
  const ultiName = heroUltiAt(hero.id, shown)?.name ?? hero.name;

  const progressLabel = next
    ? `Tiến độ ${hero.name}: ${card.mp} trên ${next.target} MP để lên Hình thái ${formOf(card.star + 1).roman}`
    : `${hero.name} đã đạt Hình thái IV và mở khóa Thẻ Quà`;

  return (
    <article
      className={cn('overflow-hidden rounded-xl border-[3px] border-transparent text-white shadow-sm', className)}
      style={{
        background: `linear-gradient(#12162a, #12162a) padding-box, linear-gradient(150deg, ${edgeMain}, ${edgeSub} 50%, ${edgeMain}) border-box`,
      }}
      aria-label={hero.name}
    >
      <div className="relative aspect-[10/7] w-full overflow-hidden" style={{ background: `color-mix(in oklab, ${main} 45%, #0b0e1c)` }}>
        <span className={cn('absolute inset-0 transition-opacity duration-300', playing ? 'opacity-20' : 'opacity-60')}>
          <HeroArt hero={hero} star={shown} />
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: `linear-gradient(to bottom, rgba(8,10,20,.72), transparent 28%, color-mix(in srgb, ${main} 30%, transparent) 60%, #12162a 100%)` }}
        />
        <HeroStage3D
          heroId={hero.id}
          form={shown}
          mode={mode}
          emotion={emotion}
          floor={sub}
          label={playing ? `${hero.name} tung ${ultiName}` : posing ? `${hero.name} xoay vũ khí, tạo dáng và cười` : `${hero.name} đang nhảy`}
          className="absolute inset-0 h-full w-full"
        />
        <FactionTag school={hero.school} className="absolute left-3 top-3 max-w-[60%]" />
        {playing && (
          <p className="absolute inset-x-0 bottom-2 px-3 text-center text-[clamp(15px,4.6vw,22px)] font-black uppercase italic leading-[1.05] text-white [text-wrap:balance] [text-shadow:0_2px_0_#000,0_0_6px_#000]">
            {ultiName}
          </p>
        )}
      </div>

      <div className="space-y-3.5 p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xl font-extrabold leading-tight [text-wrap:balance]">{hero.name}</h3>
            <p className="mt-0.5 text-sm text-white/75">{hero.work}</p>
          </div>
          <span className="flex shrink-0 items-center gap-2 pt-0.5">
            <span className="text-right text-xs font-bold leading-tight" style={{ color: form.hi }}>Hình thái {form.roman}<br />{form.name}</span>
            <FormCrest star={shown} size={34} />
          </span>
        </div>

        <button
          type="button"
          disabled={avatarId === card.heroId}
          onClick={() => {
            setAvatarId(card.heroId);
            setAvatarError('');
            void savePlayStyle({ ...getPlayStyle(), avatarId: card.heroId })
              .catch(() => setAvatarError('Đã đổi trên máy này nhưng chưa lưu được lên máy chủ. Thử lại khi có mạng.'));
          }}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-extrabold text-primary-foreground hover:bg-primary/90 disabled:cursor-default disabled:bg-white/10 disabled:text-white"
        >
          <UserCheck size={18} strokeWidth={2} aria-hidden="true" />
          {avatarId === card.heroId ? 'Đang là nhân vật của bạn' : 'Chọn làm nhân vật của tôi'}
        </button>
        {avatarError && <p role="alert" className="text-xs text-[#ffb4ab]">{avatarError}</p>}

        <button
          type="button"
          aria-pressed={playing}
          onClick={() => setMode(playing ? 'dance' : 'ulti')}
          className="flex min-h-[56px] w-full cursor-pointer items-center gap-3 rounded-lg border border-white/25 px-3.5 py-2 text-left transition-[filter] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          style={{ background: main, color: onAccent(main) }}
        >
          {playing ? <Square size={20} fill="currentColor" className="shrink-0" aria-hidden="true" /> : <Play size={22} fill="currentColor" className="shrink-0" aria-hidden="true" />}
          <span className="min-w-0">
            <span className="block text-xs font-semibold">{playing ? 'Dừng, cho hero nhảy tiếp' : 'Xem Ulti 3D'}</span>
            <span className="block text-[15px] font-extrabold uppercase leading-tight">{ultiName}</span>
          </span>
        </button>

        <button
          type="button"
          aria-pressed={posing}
          onClick={() => setMode(posing ? 'dance' : 'cheer')}
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 text-sm font-bold text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {posing ? <Square size={16} fill="currentColor" aria-hidden="true" /> : <Star size={18} strokeWidth={2} aria-hidden="true" />}
          {posing ? 'Dừng, cho hero nhảy tiếp' : 'Tạo dáng'}
        </button>

        <div
          role="group"
          aria-label={`Biểu cảm ${hero.name}`}
          className="flex flex-wrap gap-1.5"
        >
          {EMOTION_OPTIONS.map(({ id, label, Icon }) => {
            const active = emotion === id;
            const chipLabel = id === 'idle' && mode !== 'dance' ? 'Tự động' : label;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setEmotion(id)}
                className={cn(
                  'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                  active
                    ? 'border-white/55'
                    : 'border-white/20 bg-white/5 text-white/80 hover:border-white/35 hover:bg-white/15 hover:text-white'
                )}
                style={active ? { background: activeAccent, color: onAccent(activeAccent) } : undefined}
              >
                <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
                {chipLabel}
              </button>
            );
          })}
        </div>

        <FormLadder heroId={hero.id} star={card.star} selected={shown} onSelect={setShown} />

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Zap size={13} strokeWidth={2} aria-hidden="true" />
              {next ? `${card.mp}/${next.target} MP` : `${card.mp} MP`}
            </span>
            <span className="text-white/75">{next ? card.mp >= next.target ? 'Đủ MP' : `Còn ${next.target - card.mp} MP để lên Hình thái ${formOf(card.star + 1).roman}` : 'Tối đa'}</span>
          </div>
          <div
            className="h-2.5 overflow-hidden rounded-full bg-white/15"
            role="progressbar"
            aria-label={progressLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((next?.ratio ?? 1) * 100)}
          >
            <div className="h-full transition-[width] duration-200" style={{ width: `${(next?.ratio ?? 1) * 100}%`, background: formOf(card.star).main }} />
          </div>
        </div>

        {readyToUpgrade(card) && !ceremony && (
          <div className="space-y-2 rounded-lg border-2 p-3" style={{ borderColor: formOf(card.star + 1).main }}>
            <p className="text-sm font-bold">Đủ MP để lên Hình thái {formOf(card.star + 1).roman}</p>
            <button
              type="button"
              disabled={upgrading}
              onClick={async () => {
                setUpgrading(true);
                setUpgradeError('');
                try {
                  const next = await upgradeCard(card.heroId);
                  setCeremony({ from: card.star, to: next.star });
                } catch (e) {
                  setUpgradeError(e instanceof Error ? e.message : 'Chưa nâng cấp được. Thử lại sau.');
                } finally {
                  setUpgrading(false);
                }
              }}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-extrabold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              <ChevronsUp size={18} strokeWidth={2} aria-hidden="true" />
              {upgrading ? 'Đang nâng cấp…' : `Nâng cấp lên Hình thái ${formOf(card.star + 1).roman}`}
            </button>
            {upgradeError && <p role="alert" className="text-xs text-[#ffb4ab]">{upgradeError}</p>}
          </div>
        )}
        {ceremony && <UpgradeCeremony heroId={hero.id} name={hero.name} from={ceremony.from} to={ceremony.to} onClose={() => setCeremony(null)} />}

        {card.star >= 4 && onGift && (
          <button
            type="button"
            onClick={() => onGift(card)}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"
          >
            <Gift size={16} strokeWidth={1.75} aria-hidden="true" />
            Gửi Thẻ quà cho bạn
          </button>
        )}
      </div>
    </article>
  );
}
