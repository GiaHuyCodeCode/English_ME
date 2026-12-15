/**
 * The look of the reveal stage, one per hero:
 *  - the ten best-known heroes stand in a domain of their own (Gojo's Infinite Void, Sukuna's Shrine, ...);
 *  - everyone else gets the domain of their series (sky, centrepiece, ground, drifting particles), tinted with the
 *    hero's own palette and shifted by a few hero-specific details, so two heroes of one series still differ.
 * Richer tiers get more particles.
 */
export type SpecialScene = 'void' | 'shrine' | 'wasteland' | 'sea' | 'hokage' | 'sunfire' | 'plain' | 'wall' | 'bankai' | 'monarch';

export type Core = 'sun' | 'moon' | 'ring' | 'spiral' | 'crescent' | 'rays' | 'orb' | 'cross' | 'gate' | 'eye' | 'tower';
export type Ground = 'city' | 'peaks' | 'waves' | 'spikes' | 'grid' | 'forest' | 'ruins' | 'flat';
export type Fx = 'leaves' | 'embers' | 'snow' | 'stars' | 'sparks' | 'petals' | 'bits' | 'bubbles';

export interface DomainSpec {
  /** Sky from top to horizon. */
  sky: readonly [string, string];
  core: Core;
  ground: Ground;
  fx: Fx;
}

export type SceneChoice =
  | { kind: 'special'; id: SpecialScene }
  | { kind: 'domain'; spec: DomainSpec; cx: number; cy: number; scale: number; flip: boolean };

export const SPECIAL_SCENE: Readonly<Record<string, SpecialScene>> = {
  infinity_sorcerer: 'void',
  abyss_king: 'shrine',
  sun_saiyan: 'wasteland',
  rubber_captain: 'sea',
  nine_tails: 'hokage',
  sun_breath: 'sunfire',
  caped_puncher: 'plain',
  titan_heir: 'wall',
  soul_swordsman: 'bankai',
  solo_monarch: 'monarch',
};

const D = (sky: readonly [string, string], core: Core, ground: Ground, fx: Fx): DomainSpec => ({ sky, core, ground, fx });

/** One domain per series (49 series). */
export const DOMAIN_BY_WORK: Readonly<Record<string, DomainSpec>> = {
  'Sword Art Online': D(['#0a1a3a', '#4aa8ff'], 'ring', 'city', 'bits'),
  'Kimetsu no Yaiba': D(['#0b0618', '#3b1a5a'], 'moon', 'forest', 'petals'),
  'One Piece': D(['#2a7fd1', '#9fe0ff'], 'sun', 'waves', 'bubbles'),
  'Berserk': D(['#14040a', '#5a0a14'], 'crescent', 'spikes', 'embers'),
  'Nanatsu no Taizai': D(['#3a2a0a', '#ffb347'], 'sun', 'peaks', 'sparks'),
  'Soul Eater': D(['#120a2a', '#6a3fb5'], 'crescent', 'ruins', 'stars'),
  'Naruto': D(['#ff9b3d', '#5a1f0a'], 'spiral', 'peaks', 'leaves'),
  'Dragon Ball': D(['#ffcf5a', '#ff7a1a'], 'rays', 'peaks', 'sparks'),
  'Attack on Titan': D(['#3d4a63', '#b9805a'], 'sun', 'city', 'embers'),
  'Jujutsu Kaisen': D(['#050010', '#2a0a5a'], 'eye', 'city', 'bits'),
  'Fullmetal Alchemist': D(['#2a1608', '#c98a3a'], 'ring', 'ruins', 'sparks'),
  'Sailor Moon': D(['#1a0a3a', '#ff8ad8'], 'moon', 'city', 'stars'),
  'Hunter x Hunter': D(['#0a3a1a', '#9fe08a'], 'orb', 'forest', 'leaves'),
  'One Punch Man': D(['#6fc3ff', '#e8f6ff'], 'sun', 'flat', 'bits'),
  'My Hero Academia': D(['#0a2a6a', '#ff4a4a'], 'rays', 'city', 'sparks'),
  'Saint Seiya': D(['#0a0a2a', '#6a5acd'], 'ring', 'ruins', 'stars'),
  'Fate/stay night': D(['#0a0a20', '#3a2a6a'], 'ring', 'ruins', 'bits'),
  'Return of the Mount Hua Sect': D(['#2a3a2a', '#d8e8c8'], 'moon', 'peaks', 'petals'),
  'Tokyo Ghoul': D(['#0a0a0a', '#5a0000'], 'eye', 'city', 'embers'),
  'Tengen Toppa Gurren Lagann': D(['#0a2a6a', '#ffb300'], 'spiral', 'peaks', 'sparks'),
  'Vocaloid': D(['#052a3a', '#2ae0d0'], 'orb', 'grid', 'bits'),
  "JoJo's Bizarre Adventure": D(['#3a0a5a', '#ffcf00'], 'rays', 'city', 'bits'),
  'Black Clover': D(['#0a1a0a', '#5a8a2a'], 'cross', 'forest', 'sparks'),
  'Inuyasha': D(['#2a1a0a', '#e8a85a'], 'moon', 'forest', 'petals'),
  'Bleach': D(['#0a0a14', '#4a4a8a'], 'crescent', 'city', 'sparks'),
  'The Greatest Estate Developer': D(['#2a2a0a', '#d8c85a'], 'orb', 'city', 'sparks'),
  'Hajime no Ippo': D(['#1a0a0a', '#c0392b'], 'ring', 'flat', 'sparks'),
  'Vinland Saga': D(['#1a2a3a', '#9fb8c8'], 'sun', 'waves', 'snow'),
  'Cyberpunk: Edgerunners': D(['#1a0a2a', '#ff2a9a'], 'moon', 'city', 'bits'),
  'DanMachi': D(['#0a1a2a', '#6ac0ff'], 'gate', 'ruins', 'sparks'),
  'Fairy Tail': D(['#2a0a0a', '#ff8a3a'], 'sun', 'city', 'embers'),
  'Spy x Family': D(['#2a1a2a', '#ff9fb8'], 'orb', 'city', 'petals'),
  'Chainsaw Man': D(['#1a0000', '#8a1a1a'], 'spiral', 'city', 'embers'),
  'Ao no Exorcist': D(['#001a3a', '#4a8aff'], 'crescent', 'ruins', 'embers'),
  'Dr. Stone': D(['#1a3a1a', '#8ae05a'], 'orb', 'forest', 'bubbles'),
  'Tensei Shitara Slime Datta Ken': D(['#0a2a4a', '#5ad0ff'], 'orb', 'forest', 'bubbles'),
  'Tate no Yuusha': D(['#1a1a3a', '#5a7ac8'], 'ring', 'peaks', 'sparks'),
  'Mushoku Tensei': D(['#2a3a5a', '#c8d8ff'], 'sun', 'forest', 'snow'),
  'The Eminence in Shadow': D(['#030308', '#1a1a4a'], 'moon', 'city', 'stars'),
  'Re:Zero': D(['#2a0a3a', '#9a6ac8'], 'crescent', 'city', 'snow'),
  'Solo Leveling': D(['#08000f', '#2a005a'], 'gate', 'ruins', 'bits'),
  'Tower of God': D(['#0a1a3a', '#4a9aff'], 'tower', 'grid', 'sparks'),
  'Legend of the Northern Blade': D(['#1a2a3a', '#c8e0ff'], 'moon', 'peaks', 'snow'),
  'Nano Machine': D(['#0a1a1a', '#2ae0a0'], 'ring', 'grid', 'bits'),
  'Hokuto no Ken': D(['#3a1a0a', '#c8883a'], 'rays', 'spikes', 'sparks'),
  "Omniscient Reader's Viewpoint": D(['#050a1a', '#2a3a8a'], 'orb', 'flat', 'stars'),
  "A Returner's Magic Should Be Special": D(['#1a1a3a', '#8a6ac8'], 'ring', 'ruins', 'sparks'),
  'Noblesse': D(['#1a0a1a', '#8a1a3a'], 'moon', 'city', 'petals'),
  'unOrdinary': D(['#0a1a2a', '#3a8aff'], 'rays', 'city', 'bits'),
};

const FALLBACK: DomainSpec = D(['#0a0a1a', '#3a3a6a'], 'orb', 'flat', 'stars');

/** Small stable number from a hero id, so a hero always gets the same details. */
export function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0);
}

export function sceneFor(heroId: string, work: string): SceneChoice {
  const special = SPECIAL_SCENE[heroId];
  if (special) return { kind: 'special', id: special };
  const h = hashId(heroId);
  return {
    kind: 'domain',
    spec: DOMAIN_BY_WORK[work] ?? FALLBACK,
    cx: 32 + (h % 37),
    cy: 30 + ((h >> 6) % 14),
    scale: 0.85 + ((h >> 11) % 31) / 100,
    flip: ((h >> 17) & 1) === 1,
  };
}

/** Particles drawn for a tier: richer heroes get a fuller sky (5 to 8). */
export function particleCount(tier: number): number {
  return Math.min(8, 4 + Math.ceil(tier / 2));
}

/** Deterministic star field as a CSS box-shadow list (same hero, same sky). */
export function starField(count: number, seed: number): string {
  let x = seed * 9301 + 49297;
  const next = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const size = next() > 0.85 ? 2 : 1;
    out.push(`${(next() * 100).toFixed(1)}vw ${(next() * 70).toFixed(1)}vh 0 ${size === 2 ? '1px' : '0'} rgba(255,255,255,${(0.4 + next() * 0.6).toFixed(2)})`);
  }
  return out.join(',');
}
