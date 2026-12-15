import type { BagKind } from '@/lib/gacha/api';

/** One hue per fighting school, so a bag says which school it holds without naming a series. */
const SCHOOL_HUE: Record<string, number> = {
  breathing: 200, chakra: 28, clan: 150, ki: 48, stage: 320, knight: 215, archmage: 265, domain: 280,
  exorcist: 8, bankai: 235, pirate: 192, alchemy: 38, machina: 175, academy: 355, onepunch: 52, brawler: 14,
  nen: 130, devil: 0, shadow: 250, tower: 100, murim: 160, blades: 205, berserker: 20, stars: 300,
};

export function schoolHue(schoolId: string): number {
  return SCHOOL_HUE[schoolId] ?? 340;
}

const GLYPH: Record<BagKind, string> = {
  // four-point spark, compass diamond, five-point star
  THUONG: 'M32 41 L34.2 47.8 L41 50 L34.2 52.2 L32 59 L29.8 52.2 L23 50 L29.8 47.8 Z',
  KHAM_PHA: 'M32 40 L40 50 L32 60 L24 50 Z M32 44.5 L35.5 50 L32 55.5 L28.5 50 Z',
  NANG_SAO: 'M32 40 L34.6 46.6 L41.6 47 L36.2 51.5 L38 58.4 L32 54.6 L26 58.4 L27.8 51.5 L22.4 47 L29.4 46.6 Z',
};

/** A drawn gacha pouch in the school's colour; the mark on its belly tells the bag kind. */
export function BagArt({ schoolId, kind, className }: { schoolId: string; kind: BagKind; className?: string }) {
  const h = schoolHue(schoolId);
  const id = `bag-${schoolId}-${kind}`;
  const light = `hsl(${h} 85% 68%)`;
  const mid = `hsl(${h} 70% 48%)`;
  const dark = `hsl(${h} 65% 24%)`;
  return (
    <svg viewBox="0 0 64 72" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-body`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="55%" r="50%">
          <stop offset="0" stopColor={`hsl(${h} 90% 60% / 0.55)`} />
          <stop offset="1" stopColor={`hsl(${h} 90% 60% / 0)`} />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="42" rx="31" ry="29" fill={`url(#${id}-glow)`} />
      <ellipse cx="32" cy="67" rx="19" ry="3.2" fill="hsl(225 40% 4% / 0.45)" />
      {/* tied neck and frill */}
      <path d="M22 20 Q16 10 20 6 Q26 12 32 13 Q38 12 44 6 Q48 10 42 20 Z" fill={mid} stroke={dark} strokeWidth="1.2" strokeLinejoin="round" />
      {/* belly */}
      <path d="M22 19 C10 27 6 42 12 56 C16 64 26 66 32 66 C38 66 48 64 52 56 C58 42 54 27 42 19 Q32 24 22 19 Z"
        fill={`url(#${id}-body)`} stroke={dark} strokeWidth="1.4" strokeLinejoin="round" />
      {/* cord */}
      <path d="M21.5 20.5 Q32 26.5 42.5 20.5" fill="none" stroke="hsl(43 96% 62%)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="32" cy="25" r="2.4" fill="hsl(43 96% 62%)" stroke={dark} strokeWidth="0.8" />
      {/* seal */}
      <circle cx="32" cy="50" r="12.5" fill={`hsl(${h} 70% 18% / 0.55)`} stroke="hsl(43 96% 62%)" strokeWidth="1.3" />
      <path d={GLYPH[kind]} fill="hsl(43 96% 70%)" stroke="hsl(43 80% 36%)" strokeWidth="0.6" strokeLinejoin="round" />
      {/* highlight */}
      <path d="M15 38 C16 31 19 27 24 24" fill="none" stroke="hsl(0 0% 100% / 0.45)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
