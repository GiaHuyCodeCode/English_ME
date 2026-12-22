'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Award, ChevronsUp, Film, Gift, Play, Square, Zap, type LucideIcon } from 'lucide-react';
import { drawHero3DToCanvas } from '@/lib/hero-3d/registry';
import { drawHeroUltiTimeline, resolveHeroSignatureFx } from '@/lib/hero-3d/ulti-fx-3d';
import { HERO_CATALOG, type HeroCatalogEntry } from '@/lib/gacha/catalog';
import { RANKS } from '@/lib/gacha/rank';
import { buildBeats, type FactMode } from '@/lib/gacha/facts';
import { nextStarTarget, readyToUpgrade } from '@/lib/gacha/mastery';
import { upgradeCard } from '@/lib/gacha/store';
import { UpgradeCeremony } from './UpgradeCeremony';
import type { GachaCard } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { HeroArt } from './HeroArtCard';
import { FormLadder } from './FormLadder';
import { HeroSprite } from './HeroSprite';
import { FACTION_ICON, FactionTag } from './FactionCrest';
import { FACTION_COLORS, frameColors } from '@/lib/gacha/factions';
import { FormCrest } from './FormMark';
import { formLabel, formOf } from '@/lib/gacha/forms';

const FACT_ICON: Record<string, LucideIcon> = { rank: Award, work: Film, ulti: Zap };

const BY_ID = new Map(HERO_CATALOG.map((h) => [h.id as string, h]));

export function heroEntry(id: string): HeroCatalogEntry | undefined {
  return BY_ID.get(id);
}

interface Props {
  card: GachaCard;
  factMode: FactMode;
  onGift?: (card: GachaCard) => void;
  className?: string;
}

/** One owned hero: artwork header with the sprite, form and rank, a clear MP bar, the hero facts and the four forms. */
export function HeroCard({ card, factMode, onGift, className }: Props) {
  const [upgrading, setUpgrading] = useState(false);
  const [upgradeError, setUpgradeError] = useState('');
  const [ceremony, setCeremony] = useState<{ from: number; to: number } | null>(null);
  const [previewUlti, setPreviewUlti] = useState(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hero = heroEntry(card.heroId);
  if (!hero) return null;
  const next = nextStarTarget(card.star, card.mp);
  const facts = buildBeats(hero, factMode);
  const form = formOf(card.star);
  const rank = RANKS[hero.rank];
  const [main, sub] = FACTION_COLORS[hero.school];
  const [edgeMain, edgeSub] = frameColors(hero.school, hero.legendary);
  const Emblem = FACTION_ICON[hero.school];

  useEffect(() => {
    if (!previewUlti) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const fxInfo = resolveHeroSignatureFx(hero.id, card.star, 'finisher', true);
    const heroOff = document.createElement('canvas');
    heroOff.width = 256;
    heroOff.height = 192;
    const heroCtx = heroOff.getContext('2d');
    if (!heroCtx) return;

    const sx0 = canvas.width / 160;
    let raf = 0;
    const start = performance.now();
    const dur = 2000;
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = (elapsed % dur) / dur;
      const frame = Math.floor(elapsed / 90);
      const pose = t < 0.25 ? 'windup' : t < 0.82 ? 'attack' : 'idle';
      const moveT = pose === 'windup' ? t / 0.25 : pose === 'attack' ? (t - 0.25) / 0.57 : (t - 0.82) / 0.18;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.beginPath();
      ctx.ellipse(46 * sx0, 64 * sx0 + canvas.width * 0.12, canvas.width * 0.13, canvas.width * 0.03, 0, 0, Math.PI * 2);
      ctx.fill();
      if (fxInfo.phases.length) {
        drawHeroUltiTimeline(ctx, fxInfo.phases, t, 'back', card.star * 17);
      }

      drawHero3DToCanvas(heroCtx, {
        warriorId: hero.id,
        form: card.star,
        pose,
        frame,
        move: pose === 'idle' ? null : 'finisher',
        moveT,
        time: now,
        glowEyes: true,
        withPixelFx: false,
        useBake: false,
      });
      // The Ulti FX grid is 160x112 (hero anchor ~(46,64), target ~(108,58)) scaled uniformly to the canvas, so the
      // hero is sized like in the arena (~40% of stage width) and centred on that anchor to line up with the effects.
      const sx = canvas.width / 160;
      const heroW = Math.round(canvas.width * 0.42);
      const heroH = Math.round(heroW * 0.75);
      const lungeX = pose === 'attack' ? Math.round(Math.sin(moveT * Math.PI) * 5 * sx) : 0;
      ctx.drawImage(heroOff, Math.round(46 * sx - heroW / 2) + lungeX, Math.round(64 * sx - heroH * 0.55), heroW, heroH);

      if (fxInfo.phases.length) {
        drawHeroUltiTimeline(ctx, fxInfo.phases, t, 'front', card.star * 31);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [previewUlti, hero.id, card.star]);

  const progressLabel = next
    ? `Tiến độ ${hero.name}: ${card.mp} trên ${next.target} MP để lên Hình thái ${formOf(card.star + 1).roman}`
    : `${hero.name} đã đạt Hình thái IV và mở khóa Thẻ Quà`;

  return (
    <article
      className={cn('overflow-hidden rounded-xl border-[3px] border-transparent shadow-sm', className)}
      style={{
        background: `linear-gradient(var(--card-fill), var(--card-fill)) padding-box, linear-gradient(150deg, ${edgeMain}, ${edgeSub} 50%, ${edgeMain}) border-box`,
        '--card-fill': 'hsl(var(--surface, 0 0% 100%))',
        boxShadow: hero.legendary ? `0 0 16px color-mix(in srgb, ${edgeMain} 55%, transparent)` : '0 4px 14px rgba(0,0,0,.18)',
      } as CSSProperties}
      aria-label={hero.name}
    >
      <header className="relative flex flex-col gap-3 overflow-hidden bg-[#0f1322] p-3.5 text-white">
        <span className="absolute inset-0 opacity-45">
          <HeroArt hero={hero} star={card.star} />
        </span>
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#090b12]/95 via-[#090b12]/72 to-[#090b12]/40" />
        <span aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(115deg, color-mix(in srgb, ${main} 55%, transparent), color-mix(in srgb, ${sub} 25%, transparent) 55%, transparent)` }} />
        <Emblem aria-hidden="true" size={132} strokeWidth={1} className="pointer-events-none absolute -right-5 top-1 text-white opacity-[.14]" />
        <div className="relative flex items-center gap-3 pr-8">
          <span className="relative flex h-[96px] w-[124px] shrink-0 items-center justify-center overflow-hidden sm:h-[112px] sm:w-[144px]">
            <HeroSprite heroId={hero.id} form={card.star} scale={2} label={hero.name} />
          </span>
          <div className="relative min-w-0 space-y-1.5">
            <h3 className="truncate text-base font-extrabold leading-tight sm:text-lg">{hero.name}</h3>
            <p className="truncate text-xs text-white/80">{hero.work}</p>
            <FactionTag school={hero.school} />
            <span className="flex w-fit items-center gap-1.5 rounded-full bg-black/60 px-2 py-1 text-[10px] font-semibold uppercase leading-none tracking-wide">
              <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: rank.hue }} />{rank.en}
            </span>
            <span className="flex items-center gap-2">
              <FormCrest star={card.star} size={26} />
              <span className="text-xs font-bold" style={{ color: form.hi }}>{formLabel(card.star)}</span>
            </span>
          </div>
        </div>
        {previewUlti && (
          <div className="relative w-full overflow-hidden rounded-lg border border-white/15 bg-gradient-to-br from-[#0d111d] via-[#13192b] to-[#090b12]">
            <canvas ref={previewCanvasRef} width={480} height={336} className="block w-full [image-rendering:pixelated]" style={{ aspectRatio: '160 / 112' }} aria-label={`Xem thử Ulti của ${hero.name}`} />
          </div>
        )}
      </header>

      <div className="space-y-3 p-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <Zap size={13} strokeWidth={2} aria-hidden="true" />
              {next ? `${card.mp}/${next.target} MP` : `${card.mp} MP`}
            </span>
            <span className="text-secondary-foreground">{next ? `→ Hình thái ${formOf(card.star + 1).roman}` : 'Tối đa'}</span>
          </div>
          <div
            className="h-2.5 overflow-hidden rounded-full border border-border-strong bg-foreground/10"
            role="progressbar"
            aria-label={progressLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((next?.ratio ?? 1) * 100)}
          >
            <div className="h-full transition-[width] duration-200" style={{ width: `${(next?.ratio ?? 1) * 100}%`, background: `linear-gradient(90deg, ${form.main}, ${form.hi})` }} />
          </div>
        </div>

        <dl className="text-xs">
          {facts.filter((f) => f.kind === 'ulti').map((fact) => (
            <div key={fact.kind} className="rounded-lg border border-border bg-rail px-2.5 py-1.5">
              <dt className="flex items-center gap-1 text-secondary-foreground">
                {(() => { const Icon = FACT_ICON[fact.kind]; return Icon ? <Icon size={12} strokeWidth={1.75} aria-hidden="true" /> : null; })()}
                {fact.label.en}{factMode === 'BI' && fact.label.vi ? ` · ${fact.label.vi}` : ''}
              </dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {fact.value.en}{factMode === 'BI' && fact.value.vi ? ` · ${fact.value.vi}` : ''}
              </dd>
            </div>
          ))}
        </dl>

        <FormLadder heroId={hero.id} star={card.star} />

        <button
          type="button"
          onClick={() => setPreviewUlti((v) => !v)}
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-rail px-3 text-xs font-bold text-foreground transition-colors hover:bg-foreground/10"
        >
          {previewUlti ? <Square size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          {previewUlti ? 'Dừng xem thử Ulti 3D' : 'Xem thử Ulti 3D + PixelFX'}
        </button>

        {readyToUpgrade(card) && !ceremony && (
          <div className="space-y-2 rounded-lg border-2 p-3" style={{ borderColor: formOf(card.star + 1).main }}>
            <p className="text-sm font-bold text-foreground">Đủ MP để lên Hình thái {formOf(card.star + 1).roman}</p>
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
            {upgradeError && <p role="alert" className="text-xs text-destructive">{upgradeError}</p>}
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
