import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { Hair3DStyle } from './accessories/hair';
import type { BackEffect3DId, Headgear3DId } from './accessories/headgear';
import type { Outfit3DId } from './accessories/outfits';
import type { Weapon3DId } from './accessories/weapons';
import type { EyeStyle, FacialExpression } from './skeleton';
import type { OutfitKit, WeaponGear } from './accessories/gear-kit';

export type EvolutionTier = 1 | 2 | 3 | 4;

export interface CanonTierOverride {
  skin?: string;
  hairStyle?: Hair3DStyle;
  hairColor?: string;
  hairHighlight?: string;
  eyeColor?: string;
  eyeColorL?: string;
  eyeColorR?: string;
  eyeStyle?: EyeStyle;
  marks?: string;
  expression?: FacialExpression;
  armScale?: number;
  sleeveColor?: string;
  pantsColor?: string;
  headgear?: Headgear3DId;
  backEffect?: BackEffect3DId;
  outfit?: Outfit3DId;
  weaponR?: Weapon3DId;
  weaponL?: Weapon3DId;
  slashColor?: string;
  /** Accent colour of the headgear piece (hats take it for the band / lens / horn). */
  gearColor?: string;
  /** Back effect colours: main + secondary. */
  backColor?: string;
  backColor2?: string;
  bootColor?: string;
  /** Parametric outfit layer (tabard, haori, armour, shoulders, cape, bracers …). */
  kit?: OutfitKit;
  /** Weapon upgrade for this tier: palette, size, silhouette, elemental enchant. */
  weapon?: WeaponGear;
}

/**
 * Canon 4-level evolution overrides faithful to each anime / manhwa storyline.
 * Any hero not explicitly listed here uses the universal 4-tier progression built from ALL_100_LOOKS + WARRIOR_WEAPON.
 */
export const CANON_TIER_OVERRIDES: Partial<
  Record<WarriorArchetypeId, Partial<Record<EvolutionTier, CanonTierOverride>>>
> = {
  // #55 Monkey D. Luffy (One Piece): Base -> Gear 2 -> Gear 4 Boundman -> Gear 5 Nika
  rubber_captain: {
    1: { expression: 'grin', marks: 'luffyScar', headgear: 'strawHat', outfit: 'open-vest', weaponR: undefined, weaponL: undefined },
    2: { skin: '#f4c0a4', expression: 'grin', marks: 'luffyScar', headgear: 'strawHat', outfit: 'open-vest', weaponR: 'flame-fist', weaponL: 'flame-fist' },
    3: {
      expression: 'fierce',
      marks: 'luffyScar',
      armScale: 1.24,
      sleeveColor: '#1e1b4b',
      eyeColor: '#facc15',
      headgear: 'strawHat',
      outfit: 'haki-chest',
      weaponR: 'haki-fist',
      weaponL: 'haki-fist',
      slashColor: '#ef4444',
    },
    4: {
      skin: '#f2c6a0',
      hairStyle: 'spiky',
      hairColor: '#f8fafc',
      hairHighlight: '#e0f2fe',
      eyeColor: '#ef4444',
      expression: 'grin',
      marks: 'luffyScar',
      armScale: 1.18,
      sleeveColor: '#f8fafc',
      pantsColor: '#f8fafc',
      headgear: 'none',
      backEffect: 'nika-cloud',
      outfit: 'nika-chest',
      weaponR: 'nika-fist',
      weaponL: 'nika-fist',
      slashColor: '#f8fafc',
    },
  },
  // #56 Kurosaki Ichigo (Bleach): Shikai -> Bankai -> Hollow Mask -> Vasto Lorde
  soul_swordsman: {
    1: { headgear: 'none', expression: 'normal', outfit: 'shihakusho', weaponR: 'zangetsu' },
    2: { headgear: 'none', expression: 'fierce', outfit: 'shihakusho', weaponR: 'tensa-zangetsu' },
    3: { headgear: 'skullMask', expression: 'fierce', outfit: 'shihakusho', weaponR: 'tensa-zangetsu' },
    4: {
      headgear: 'vastoMask',
      backEffect: 'vasto-ring',
      expression: 'awakened',
      hairColor: '#fb923c',
      hairHighlight: '#fef08a',
      outfit: 'shihakusho',
      weaponR: 'tensa-zangetsu',
      slashColor: '#fca5a5',
    },
  },
  // #1 Kirito (SAO): 1 Steel Sword -> Dual Elucidator/Dark Repulser -> Spriggan Wings -> Star King
  azure_blade: {
    1: { expression: 'normal', outfit: 'long-coat', weaponR: 'steel-sword', weaponL: undefined },
    2: { expression: 'fierce', outfit: 'long-coat', weaponR: 'elucidator', weaponL: 'dark-repulser' },
    3: { expression: 'fierce', outfit: 'long-coat', backEffect: 'kirito-wings', weaponR: 'elucidator', weaponL: 'dark-repulser' },
    4: {
      expression: 'awakened',
      eyeColor: '#facc15',
      outfit: 'long-coat',
      backEffect: 'kirito-wings-awakened',
      weaponR: 'elucidator',
      weaponL: 'dark-repulser',
      slashColor: '#fde047',
    },
  },
  // #3 Portgas D. Ace (One Piece): Cowboy Hat + Flame Fist -> Entei Sun Halo
  flame_brawler: {
    1: { headgear: 'cowboyHat', outfit: 'open-vest', expression: 'smirk', marks: 'freckles', weaponR: 'flame-fist' },
    2: { headgear: 'cowboyHat', outfit: 'open-vest', expression: 'smirk', marks: 'freckles', weaponR: 'flame-fist', weaponL: 'flame-fist' },
    3: { headgear: 'cowboyHat', outfit: 'open-vest', expression: 'fierce', marks: 'freckles', weaponR: 'flame-fist', weaponL: 'flame-fist', armScale: 1.12 },
    4: { headgear: 'cowboyHat', outfit: 'open-vest', expression: 'awakened', marks: 'freckles', eyeColor: '#fb923c', backEffect: 'sun-halo', weaponR: 'flame-fist', weaponL: 'flame-fist' },
  },
  // #4 Guts (Berserk): Black Swordsman -> Dragonslayer -> Berserker Armor Wolf Helm
  steel_vanguard: {
    1: { expression: 'fierce', eyeStyle: 'sharp', marks: 'noseScar', headgear: 'none' },
    2: { expression: 'fierce', eyeStyle: 'sharp', marks: 'noseScar', headgear: 'headband' },
    3: { expression: 'fierce', eyeStyle: 'sharp', marks: 'noseScar', outfit: 'knight-armor', headgear: 'headband' },
    4: { expression: 'menace', eyeStyle: 'sharp', marks: 'noseScar', outfit: 'knight-armor', headgear: 'berserkerHelm', backEffect: 'vasto-ring', slashColor: '#ef4444' },
  },
  // #53 Uzumaki Naruto: Genin -> Rasengan -> Sage Mode -> Kurama Nine-Tails Chakra
  nine_tails: {
    1: { expression: 'normal', headgear: 'plateBand' },
    2: { expression: 'fierce', headgear: 'plateBand' },
    3: { expression: 'fierce', headgear: 'plateBand', eyeColor: '#f59e0b' },
    4: {
      expression: 'awakened',
      headgear: 'plateBand',
      hairColor: '#fde047',
      hairHighlight: '#ffffff',
      eyeColor: '#facc15',
      sleeveColor: '#f59e0b',
      backEffect: 'nine-tails',
      slashColor: '#fde047',
    },
  },
  // #54 Son Goku (Dragon Ball): Base -> Super Saiyan -> SSJ Blue -> Ultra Instinct
  sun_saiyan: {
    1: { expression: 'normal', hairColor: '#111827', hairHighlight: '#374151', eyeColor: '#111827' },
    2: { expression: 'fierce', hairColor: '#facc15', hairHighlight: '#fef08a', eyeColor: '#22d3ee', slashColor: '#fde047' },
    3: { expression: 'fierce', hairColor: '#0284c7', hairHighlight: '#38bdf8', eyeColor: '#38bdf8', backEffect: 'aura-ring', slashColor: '#38bdf8' },
    4: { expression: 'awakened', hairColor: '#e2e8f0', hairHighlight: '#ffffff', eyeColor: '#e2e8f0', backEffect: 'aura-ring', slashColor: '#ffffff' },
  },
  // #22 Saitama (One Punch Man): Bald head + White Cape Lv1 + Bare-handed (red gloves)
  caped_puncher: {
    1: { hairStyle: 'bald', eyeStyle: 'blank', expression: 'blank', weaponR: undefined, weaponL: undefined },
    2: { hairStyle: 'bald', eyeStyle: 'blank', expression: 'blank', weaponR: undefined, weaponL: undefined },
    3: { hairStyle: 'bald', eyeStyle: 'sharp', expression: 'fierce', weaponR: undefined, weaponL: undefined },
    4: { hairStyle: 'bald', eyeStyle: 'sharp', expression: 'awakened', backEffect: 'aura-ring', weaponR: undefined, weaponL: undefined, slashColor: '#fde047' },
  },
  // #72 Denji (Chainsaw Man): Blonde messy hair + Chainsaw -> Chainsaw Man Form (Helm + Dual Saws)
  chainsaw_heart: {
    1: { expression: 'normal', weaponR: 'dynamic', weaponL: undefined },
    2: { expression: 'fierce', weaponR: 'dynamic', weaponL: 'dynamic' },
    3: { expression: 'fierce', headgear: 'chainsawHelm', weaponR: 'dynamic', weaponL: 'dynamic' },
    4: { expression: 'awakened', headgear: 'chainsawHelm', backEffect: 'vasto-ring', weaponR: 'dynamic', weaponL: 'dynamic', slashColor: '#ef4444' },
  },
  // #80 Naofumi (Shield Hero): Emerald Shield mounted on left arm
  shield_hero: {
    1: { expression: 'normal', weaponR: undefined, weaponL: 'shield' },
    2: { expression: 'fierce', weaponR: undefined, weaponL: 'shield' },
    3: { expression: 'fierce', weaponR: undefined, weaponL: 'shield' },
    4: { expression: 'awakened', backEffect: 'aura-ring', weaponR: undefined, weaponL: 'shield' },
  },
  // #16 Gojo Satoru (Jujutsu Kaisen): Strictly unarmed + Blindfold -> Six Eyes -> Hollow Purple
  infinity_sorcerer: {
    1: { expression: 'normal', headgear: 'blindfold', weaponR: undefined, weaponL: undefined },
    2: { expression: 'fierce', headgear: 'blindfold', weaponR: undefined, weaponL: undefined },
    3: { expression: 'fierce', headgear: 'none', eyeColor: '#38bdf8', weaponR: undefined, weaponL: undefined },
    4: { expression: 'awakened', headgear: 'none', eyeColor: '#7dd3fc', backEffect: 'hollow-purple', weaponR: undefined, weaponL: undefined, slashColor: '#a855f7' },
  },
  // #85 Sung Jinwoo (Solo Leveling): E-Rank -> Kasaka Daggers -> Shadow Monarch
  solo_monarch: {
    1: { expression: 'normal', hairColor: '#1e293b' },
    2: { expression: 'fierce' },
    3: { expression: 'fierce', eyeColor: '#a855f7' },
    4: { expression: 'awakened', eyeColor: '#c084fc', backEffect: 'shadow-monarch', slashColor: '#a855f7' },
  },
  // #61 Kamado Tanjiro (Kimetsu no Yaiba): Checker Haori -> Hinokami Kagura Sun Halo
  sun_breath: {
    1: { expression: 'normal' },
    2: { expression: 'fierce' },
    3: { expression: 'fierce', eyeColor: '#ef4444' },
    4: { expression: 'awakened', eyeColor: '#ef4444', backEffect: 'sun-halo', slashColor: '#f97316' },
  },
};
