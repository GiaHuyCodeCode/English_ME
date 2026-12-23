import { useId } from 'react';
import type { BagKind } from '@/lib/gacha/api';

interface Look {
  body: string; lid: string; trim: string; dark: string; light: string;
}

/** Three materials, one per tier: oak and iron, verdigris and bronze, sakura lacquer and rose-gold. */
const LOOK: Record<BagKind, Look> = {
  THUONG: { body: '#8a5a34', lid: '#a8713f', trim: '#64707e', dark: '#3d2514', light: '#c8914f' },
  KHAM_PHA: { body: '#1d6b66', lid: '#27867f', trim: '#c9923f', dark: '#0d3532', light: '#4fb5a8' },
  WAIFU: { body: '#8f244c', lid: '#bf396b', trim: '#f5c2a8', dark: '#2a0a18', light: '#ff9ec6' },
};

export const CHEST_TIER: Record<BagKind, { name: string; tier: string; grade: 'Tiêu chuẩn' | 'Cao cấp' }> = {
  THUONG: { name: 'Rương Lữ Hành', tier: 'Cấp Đồng', grade: 'Tiêu chuẩn' },
  KHAM_PHA: { name: 'Rương Khám phá', tier: 'Cấp Ngọc', grade: 'Cao cấp' },
  WAIFU: { name: 'Rương Waifu', tier: 'Cấp Anh Đào', grade: 'Cao cấp' },
};

/** One treasure chest per bag tier. Each has its own silhouette so the tier reads before the label does. */
export function ChestArt({ kind, className, lift = 0 }: { kind: BagKind; className?: string; lift?: number }) {
  const uid = useId().replace(/:/g, '');
  const safeKind: BagKind = kind in LOOK ? kind : 'THUONG';
  const c = LOOK[safeKind];
  const stroke = { stroke: c.dark, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  const isWaifu = safeKind === 'WAIFU';
  const lidTop = isWaifu ? 9 : 14;
  const beamColor = isWaifu ? '#ffd6e8' : '#fff3b0';

  return (
    <svg viewBox="0 0 96 88" className={className} aria-hidden="true" focusable="false">
      {/* The chest is drawn once and shown twice: its lower half stays put, its upper half is the lid that lifts. */}
      <defs>
        <clipPath id={`${uid}-lo`}><rect x="0" y="44" width="96" height="44" /></clipPath>
        <clipPath id={`${uid}-up`}><rect x="-20" y="-40" width="136" height="84" /></clipPath>
        <linearGradient id={`${uid}-beam`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={beamColor} stopOpacity=".95" />
          <stop offset="1" stopColor={beamColor} stopOpacity="0" />
        </linearGradient>
        <g id={`${uid}-art`}>
          {/* body */}
          <rect x="10" y="42" width="76" height="38" rx={isWaifu ? 7 : 4} fill={c.body} {...stroke} />
          {safeKind === 'THUONG' && [52, 62, 72].map((y) => <line key={y} x1="11" x2="85" y1={y} y2={y} stroke={c.dark} strokeWidth="1" opacity=".55" />)}
          {safeKind === 'KHAM_PHA' && <rect x="16" y="49" width="64" height="24" rx="3" fill="none" stroke={c.trim} strokeWidth="1.4" opacity=".9" />}
          {isWaifu && (
            <>
              <rect x="15" y="48" width="66" height="26" rx="4" fill="none" stroke={c.trim} strokeWidth="1.3" opacity=".85" />
              <path d="M18 54 q6 7 0 14 M78 54 q-6 7 0 14" fill="none" stroke={c.light} strokeWidth="1.3" strokeLinecap="round" opacity=".85" />
            </>
          )}
          {/* lid */}
          <path d={`M10 44 L10 30 Q10 ${lidTop} 48 ${lidTop} Q86 ${lidTop} 86 30 L86 44 Z`} fill={c.lid} {...stroke} />
          <path d={`M16 30 Q17 ${lidTop + 6} 40 ${lidTop + 4}`} fill="none" stroke={c.light} strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
          <rect x="9" y="41" width="78" height="6" rx="2" fill={c.trim} {...stroke} />
          {/* straps */}
          {[26, 64].map((x) => (
            <g key={x}>
              <rect x={x} y={safeKind === 'THUONG' ? 17 : 20} width="8" height={safeKind === 'THUONG' ? 62 : 59} fill={c.trim} {...stroke} opacity={safeKind === 'KHAM_PHA' ? 0 : 1} />
              {safeKind === 'THUONG' && [24, 34, 56, 70].map((y) => <circle key={y} cx={x + 4} cy={y} r="1.3" fill={c.dark} />)}
            </g>
          ))}
          {/* emblem on the lid */}
          {safeKind === 'KHAM_PHA' && (
            <g>
              <path d="M48 17 L58 29 L48 41 L38 29 Z" fill="#7ff0d0" {...stroke} />
              <path d="M48 17 L48 41 M38 29 H58" stroke={c.dark} strokeWidth="1" opacity=".5" />
              {[16, 80].map((x) => <circle key={x} cx={x} cy="30" r="2.2" fill={c.trim} stroke={c.dark} strokeWidth="1" />)}
            </g>
          )}
          {isWaifu && (
            <g>
              {/* Five-petal sakura crest */}
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="48"
                  cy="21.5"
                  rx="3.2"
                  ry="5.4"
                  fill="#fff0f6"
                  stroke={c.dark}
                  strokeWidth="1.1"
                  transform={`rotate(${deg} 48 27)`}
                />
              ))}
              <circle cx="48" cy="27" r="2.6" fill="#ff8fb8" stroke={c.dark} strokeWidth="1" />
              {[20, 48, 76].map((x, i) => <circle key={x} cx={x} cy={i === 1 ? 6.5 : 13} r={i === 1 ? 2.8 : 2.1} fill={c.trim} stroke={c.dark} strokeWidth="1.1" />)}
            </g>
          )}
          {/* lock */}
          <rect x="40" y="38" width="16" height="17" rx={isWaifu ? 5 : 3} fill={isWaifu ? '#fff0f6' : c.trim} {...stroke} />
          <circle cx="48" cy="45.5" r="2.4" fill={isWaifu ? '#bf396b' : c.dark} />
          <rect x="47" y="46" width="2" height="5" rx="1" fill={isWaifu ? '#bf396b' : c.dark} />
        </g>
      </defs>
      <ellipse cx="48" cy="82" rx="38" ry="4" fill="#000" opacity=".28" />
      {lift > 0.8 && <path d="M14 45 L82 45 L112 -30 L-16 -30 Z" fill={`url(#${uid}-beam)`} opacity=".85" />}
      {lift > 0.05 && <rect x="12" y="43" width="72" height="6" rx="2" fill={isWaifu ? '#240814' : '#1a1006'} />}
      <g clipPath={`url(#${uid}-lo)`}><use href={`#${uid}-art`} /></g>
      <g clipPath={`url(#${uid}-up)`} style={{
        transformOrigin: '48px 44px', transformBox: 'view-box',
        transform: `translateY(${-lift * 17}px) rotate(${-lift * 7}deg) scaleY(${1 - lift * 0.3})`,
        transition: 'transform .42s cubic-bezier(.2,1.6,.4,1)',
      }}><use href={`#${uid}-art`} /></g>
    </svg>
  );
}
