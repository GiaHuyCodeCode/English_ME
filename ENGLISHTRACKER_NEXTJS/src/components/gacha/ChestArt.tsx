import { useId } from 'react';
import type { BagKind } from '@/lib/gacha/api';

interface Look {
  body: string; lid: string; trim: string; dark: string; light: string;
}

/** Three materials, one per tier: oak and iron, verdigris and bronze, gold and ruby. */
const LOOK: Record<BagKind, Look> = {
  THUONG: { body: '#8a5a34', lid: '#a8713f', trim: '#64707e', dark: '#3d2514', light: '#c8914f' },
  KHAM_PHA: { body: '#1d6b66', lid: '#27867f', trim: '#c9923f', dark: '#0d3532', light: '#4fb5a8' },
  NANG_SAO: { body: '#b5832a', lid: '#dba536', trim: '#fff1b8', dark: '#5e4010', light: '#f6cf6b' },
};

export const CHEST_TIER: Record<BagKind, { name: string; tier: string; grade: 'Tiêu chuẩn' | 'Cao cấp' }> = {
  THUONG: { name: 'Rương Lữ Hành', tier: 'Cấp Đồng', grade: 'Tiêu chuẩn' },
  KHAM_PHA: { name: 'Rương Khám phá', tier: 'Cấp Ngọc', grade: 'Cao cấp' },
  NANG_SAO: { name: 'Rương Nâng sao', tier: 'Cấp Vàng', grade: 'Cao cấp' },
};

/** One treasure chest per bag tier. Each has its own silhouette so the tier reads before the label does. */
export function ChestArt({ kind, className, lift = 0 }: { kind: BagKind; className?: string; lift?: number }) {
  const uid = useId().replace(/:/g, '');
  const c = LOOK[kind];
  const stroke = { stroke: c.dark, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  const tall = kind === 'NANG_SAO';
  const lidTop = tall ? 8 : 14;
  return (
    <svg viewBox="0 0 96 88" className={className} aria-hidden="true" focusable="false">
{/* The chest is drawn once and shown twice: its lower half stays put, its upper half is the lid that lifts. */}
      <defs>
        <clipPath id={`${uid}-lo`}><rect x="0" y="44" width="96" height="44" /></clipPath>
        <clipPath id={`${uid}-up`}><rect x="-20" y="-40" width="136" height="84" /></clipPath>
        <linearGradient id={`${uid}-beam`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff3b0" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff3b0" stopOpacity="0" />
        </linearGradient>
        <g id={`${uid}-art`}>
      {/* body */}
      <rect x="10" y="42" width="76" height="38" rx="4" fill={c.body} {...stroke} />
      {kind === 'THUONG' && [52, 62, 72].map((y) => <line key={y} x1="11" x2="85" y1={y} y2={y} stroke={c.dark} strokeWidth="1" opacity=".55" />)}
      {kind === 'KHAM_PHA' && <rect x="16" y="49" width="64" height="24" rx="3" fill="none" stroke={c.trim} strokeWidth="1.4" opacity=".9" />}
      {kind === 'NANG_SAO' && (
        <>
          <path d="M10 48 H86 M10 74 H86" stroke={c.trim} strokeWidth="1.4" opacity=".9" />
          <path d="M14 52 l5 5 -5 5 M82 52 l-5 5 5 5" fill="none" stroke={c.trim} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {/* lid */}
      <path d={`M10 44 L10 30 Q10 ${lidTop} 48 ${lidTop} Q86 ${lidTop} 86 30 L86 44 Z`} fill={c.lid} {...stroke} />
      <path d={`M16 30 Q17 ${lidTop + 6} 40 ${lidTop + 4}`} fill="none" stroke={c.light} strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
      <rect x="9" y="41" width="78" height="6" rx="2" fill={c.trim} {...stroke} />
      {/* straps */}
      {[26, 64].map((x) => (
        <g key={x}>
          <rect x={x} y={kind === 'THUONG' ? 17 : 20} width="8" height={kind === 'THUONG' ? 62 : 59} fill={c.trim} {...stroke} opacity={kind === 'KHAM_PHA' ? 0 : 1} />
          {kind === 'THUONG' && [24, 34, 56, 70].map((y) => <circle key={y} cx={x + 4} cy={y} r="1.3" fill={c.dark} />)}
        </g>
      ))}
      {/* emblem on the lid */}
      {kind === 'KHAM_PHA' && (
        <g>
          <path d="M48 17 L58 29 L48 41 L38 29 Z" fill="#7ff0d0" {...stroke} />
          <path d="M48 17 L48 41 M38 29 H58" stroke={c.dark} strokeWidth="1" opacity=".5" />
          {[16, 80].map((x) => <circle key={x} cx={x} cy="30" r="2.2" fill={c.trim} stroke={c.dark} strokeWidth="1" />)}
        </g>
      )}
      {kind === 'NANG_SAO' && (
        <g>
          <path d="M48 15 L51.2 22.6 L59.4 23.3 L53.2 28.7 L55.1 36.7 L48 32.4 L40.9 36.7 L42.8 28.7 L36.6 23.3 L44.8 22.6 Z" fill="#e5484d" {...stroke} />
          {[20, 48, 76].map((x, i) => <circle key={x} cx={x} cy={i === 1 ? 6 : 12} r="2.6" fill={c.trim} stroke={c.dark} strokeWidth="1.2" />)}
        </g>
      )}
      {/* lock */}
      <rect x="40" y="38" width="16" height="17" rx="3" fill={c.trim} {...stroke} />
      <circle cx="48" cy="45.5" r="2.4" fill={c.dark} />
      <rect x="47" y="46" width="2" height="5" rx="1" fill={c.dark} />
        </g>
      </defs>
      <ellipse cx="48" cy="82" rx="38" ry="4" fill="#000" opacity=".28" />
      {lift > 0.8 && <path d="M14 45 L82 45 L112 -30 L-16 -30 Z" fill={`url(#${uid}-beam)`} opacity=".85" />}
      {lift > 0.05 && <rect x="12" y="43" width="72" height="6" rx="2" fill="#1a1006" />}
      <g clipPath={`url(#${uid}-lo)`}><use href={`#${uid}-art`} /></g>
      <g clipPath={`url(#${uid}-up)`} style={{
        transformOrigin: '48px 44px', transformBox: 'view-box',
        transform: `translateY(${-lift * 17}px) rotate(${-lift * 7}deg) scaleY(${1 - lift * 0.3})`,
        transition: 'transform .42s cubic-bezier(.2,1.6,.4,1)',
      }}><use href={`#${uid}-art`} /></g>
    </svg>
  );
}
