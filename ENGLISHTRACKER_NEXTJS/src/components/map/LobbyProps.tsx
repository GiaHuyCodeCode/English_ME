import type { ReactElement } from 'react';

/**
 * The six lobby stations drawn as objects in a hero guild hall. Same chunky, dark-outlined style as the
 * Túi Mê chests (src/components/gacha/ChestArt.tsx) so the lobby and the gacha screens read as one game.
 */
const INK = '#1a1426';
const WOOD = '#8a5a34';
const WOOD_LIGHT = '#b07a45';
const WOOD_DARK = '#4a2f18';
const IRON = '#64707e';
const IRON_LIGHT = '#9aa5b3';
const GOLD = '#dba536';
const GOLD_LIGHT = '#f6cf6b';
const CREAM = '#f8f1e5';
const NAVY = '#232a45';
const CRIMSON = '#a02237';
const TEAL = '#27867f';

const line = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** Training dummy: a post, a straw body with a target on it. */
function Practice() {
  return (
    <>
      <ellipse cx="48" cy="80" rx="30" ry="5" fill="#000" opacity=".35" />
      <rect x="44" y="52" width="8" height="26" rx="2" fill={WOOD} {...line} />
      <rect x="30" y="76" width="36" height="7" rx="3" fill={WOOD_DARK} {...line} />
      <rect x="18" y="34" width="60" height="9" rx="4" fill={WOOD_LIGHT} {...line} />
      <path d="M30 26c0-9 8-14 18-14s18 5 18 14v28c0 4-8 7-18 7s-18-3-18-7z" fill="#d9b86f" {...line} />
      <circle cx="48" cy="38" r="13" fill={CREAM} {...line} />
      <circle cx="48" cy="38" r="8" fill={CRIMSON} {...line} />
      <circle cx="48" cy="38" r="3.4" fill={CREAM} {...line} strokeWidth={1.4} />
      <path d="M30 26c4-7 10-10 18-10s14 3 18 10" fill="none" stroke={WOOD_DARK} strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

/** Quest board: a wood frame with pinned scrolls, one of them gold. */
function Missions() {
  return (
    <>
      <ellipse cx="48" cy="82" rx="34" ry="4.5" fill="#000" opacity=".35" />
      <rect x="22" y="58" width="6" height="24" fill={WOOD_DARK} {...line} />
      <rect x="68" y="58" width="6" height="24" fill={WOOD_DARK} {...line} />
      <rect x="9" y="8" width="78" height="56" rx="5" fill={WOOD} {...line} />
      <rect x="15" y="14" width="66" height="44" rx="2" fill="#c89b62" {...line} strokeWidth={1.6} />
      <rect x="20" y="19" width="22" height="28" rx="1.5" fill={CREAM} {...line} strokeWidth={1.6} transform="rotate(-3 31 33)" />
      <path d="M24 27h14M24 32h14M24 37h9" stroke="#8d7b66" strokeWidth="1.8" strokeLinecap="round" transform="rotate(-3 31 33)" />
      <rect x="47" y="17" width="28" height="22" rx="1.5" fill={GOLD_LIGHT} {...line} strokeWidth={1.6} transform="rotate(2.5 61 28)" />
      <path d="M52 24h18M52 29h18M52 34h11" stroke="#8a5f12" strokeWidth="1.8" strokeLinecap="round" transform="rotate(2.5 61 28)" />
      <rect x="49" y="42" width="26" height="12" rx="1.5" fill="#f0cdd2" {...line} strokeWidth={1.6} />
      <circle cx="31" cy="18" r="2.6" fill={CRIMSON} {...line} strokeWidth={1.4} />
      <circle cx="61" cy="16.5" r="2.6" fill={CRIMSON} {...line} strokeWidth={1.4} />
      <path d="M44 7v-4M52 7v-4" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

/** Podium with a gold step and a trophy. The class king stands on top, drawn by the page. */
function Leaderboard() {
  return (
    <>
      <ellipse cx="48" cy="82" rx="38" ry="4.5" fill="#000" opacity=".35" />
      <rect x="6" y="52" width="26" height="30" rx="3" fill="#7a8696" {...line} />
      <rect x="64" y="60" width="26" height="22" rx="3" fill="#a8683a" {...line} />
      <rect x="30" y="38" width="36" height="44" rx="3" fill={GOLD} {...line} />
      <path d="M30 43h36" stroke={GOLD_LIGHT} strokeWidth="3" />
      <text x="48" y="70" textAnchor="middle" fontSize="20" fontWeight="800" fill={INK} fontFamily="inherit">1</text>
      <text x="19" y="72" textAnchor="middle" fontSize="14" fontWeight="800" fill={INK} fontFamily="inherit">2</text>
      <text x="77" y="76" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK} fontFamily="inherit">3</text>
    </>
  );
}

/** Bookshelf with three shelves of coloured spines. */
function Lessons() {
  const shelf = (y: number, books: [number, number, string][]) => (
    <>
      {books.map(([x, w, fill], i) => (
        <rect key={i} x={x} y={y - 15 - (i % 3) * 2} width={w} height={15 + (i % 3) * 2} rx="1.5" fill={fill} {...line} strokeWidth={1.5} />
      ))}
      <rect x="12" y={y} width="72" height="5" fill={WOOD_LIGHT} {...line} strokeWidth={1.6} />
    </>
  );
  return (
    <>
      <ellipse cx="48" cy="83" rx="34" ry="4.5" fill="#000" opacity=".35" />
      <rect x="9" y="6" width="78" height="76" rx="4" fill={WOOD} {...line} />
      <rect x="14" y="11" width="68" height="66" rx="2" fill={WOOD_DARK} {...line} strokeWidth={1.6} />
      {shelf(32, [[17, 9, CRIMSON], [27, 8, TEAL], [36, 11, GOLD], [48, 8, '#3d63a8'], [57, 10, CRIMSON], [68, 9, TEAL]])}
      {shelf(55, [[17, 11, '#3d63a8'], [29, 8, GOLD], [38, 9, CRIMSON], [48, 11, TEAL], [60, 8, GOLD_LIGHT], [69, 10, '#3d63a8']])}
      {shelf(77, [[17, 8, TEAL], [26, 11, GOLD], [38, 9, '#3d63a8'], [48, 8, CRIMSON], [57, 11, TEAL], [69, 9, GOLD]])}
    </>
  );
}

/** Flash crystal on a stone plinth for the quick study room. */
function QuickStudy() {
  return (
    <>
      <ellipse cx="48" cy="83" rx="32" ry="4.5" fill="#000" opacity=".35" />
      <path d="M20 82l5-14h46l5 14z" fill="#7a8696" {...line} />
      <rect x="26" y="62" width="44" height="8" rx="2" fill={IRON_LIGHT} {...line} />
      <path d="M48 4l20 22-20 34L28 26z" fill={TEAL} {...line} />
      <path d="M48 4l20 22H28z" fill="#4fb5a8" {...line} strokeWidth={1.6} />
      <path d="M48 4l-8 22 8 34z" fill="#1d6b66" opacity=".55" />
      <path d="M52 17l-9 14h7l-4 14 11-17h-7z" fill={GOLD_LIGHT} {...line} strokeWidth={1.4} />
    </>
  );
}

/** Town signpost: two shop fronts under a pointing sign. */
function Town() {
  return (
    <>
      <ellipse cx="48" cy="83" rx="40" ry="4.5" fill="#000" opacity=".35" />
      <rect x="10" y="42" width="34" height="40" fill="#d9a066" {...line} />
      <path d="M6 44l21-18 21 18z" fill={CRIMSON} {...line} />
      <rect x="20" y="62" width="12" height="20" rx="2" fill={WOOD_DARK} {...line} />
      <rect x="50" y="30" width="34" height="52" fill="#3d4d7a" {...line} />
      <rect x="47" y="24" width="40" height="8" rx="2" fill={NAVY} {...line} />
      <path d="M56 40h8v8h-8zM70 40h8v8h-8zM56 56h8v8h-8zM70 56h8v8h-8z" fill={GOLD_LIGHT} {...line} strokeWidth={1.4} />
      <path d="M46 82V8" stroke={WOOD_LIGHT} strokeWidth="4" strokeLinecap="round" />
      <path d="M46 9h22l7 6-7 6H46z" fill={TEAL} {...line} />
    </>
  );
}

/** Arena gate: a stone arch with crossed swords above a dark doorway. */
function Arena() {
  return (
    <>
      <ellipse cx="48" cy="83" rx="38" ry="4.5" fill="#000" opacity=".35" />
      <path d="M8 82V40c0-22 18-34 40-34s40 12 40 34v42z" fill={IRON} {...line} />
      <path d="M20 82V44c0-14 12-23 28-23s28 9 28 23v38z" fill="#0f1224" {...line} />
      <path d="M48 6v9M24 12l4 8M72 12l-4 8" stroke={IRON_LIGHT} strokeWidth="2.2" strokeLinecap="round" />
      <rect x="6" y="74" width="84" height="9" rx="2" fill="#7a8696" {...line} />
      <g transform="translate(48 45)">
        <path d="M-17 -17L15 15" stroke={IRON_LIGHT} strokeWidth="6" strokeLinecap="round" />
        <path d="M17 -17L-15 15" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />
        <path d="M-17 -17L15 15M17 -17L-15 15" stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity=".55" />
        <path d="M-12 12l-8 8M12 12l8 8" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
        <circle cx="-17" cy="-17" r="3" fill={GOLD_LIGHT} {...line} strokeWidth={1.4} />
        <circle cx="17" cy="-17" r="3" fill={GOLD_LIGHT} {...line} strokeWidth={1.4} />
        <circle cx="0" cy="0" r="5" fill={CRIMSON} {...line} strokeWidth={1.6} />
      </g>
      <rect x="40" y="2" width="16" height="12" rx="2" fill={NAVY} {...line} strokeWidth={1.6} />
    </>
  );
}

const ART: Record<string, () => ReactElement> = {
  practice: Practice,
  missions: Missions,
  leaderboard: Leaderboard,
  lessons: Lessons,
  quickstudy: QuickStudy,
  town: Town,
  vocabulary: Arena,
};

/** One station prop. `id` is a station id from QuestLobby. */
export function StationArt({ id, className }: { id: string; className?: string }) {
  const Art = ART[id];
  if (!Art) return null;
  return (
    <svg viewBox="0 0 96 88" className={className} aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
