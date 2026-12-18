import type { HeroMove, WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { applyLookFix } from './hero-look-fixes';
import { killed } from '../components/exercises/vocabulary-blocks/perf-flags';
import { WARRIOR_WEAPON, isHandWeapon, type WeaponKind } from './warrior-weapons';
import { NEW_WARRIORS } from './warrior-expansion';
import { drawForgedWeapon, HERO_WEAPON_FORGE } from './weapon-forge';
import { formLookFor, type FormPart } from './form-looks';

/**
 * Articulated chibi warriors for the 64x48 combat canvas.
 *
 * Every frame is posed from a small rig (hands, weapon angle, legs, lean, expression) computed for the
 * current combo move and its 0..1 beat time, so a slash really winds up overhead, swings through with a
 * smear and follows through, instead of swapping between two static frames.
 */

export type ChibiCombatPose = 'idle' | 'dash' | 'windup' | 'attack' | 'hit' | 'stunned' | 'defeated';

type HairStyle =
  | 'spiky' | 'messy' | 'topknot' | 'long' | 'ponytail' | 'mane' | 'short' | 'wild' | 'braid' | 'twinTails'
  /** Two-tone hair: hair color on the face side, hairLight on the back half. */
  | 'split' | 'ringlets';
type Headgear =
  | 'none' | 'strawHat' | 'skullMask' | 'kasa' | 'hood' | 'wingHelm' | 'crestHelm' | 'zHelm' | 'headband'
  | 'plateBand' | 'blindfold' | 'tiara' | 'horns' | 'crown' | 'topHat';
type FaceMark = 'whiskers' | 'foreheadScar' | 'eyeScar' | 'burnScar';

export interface WarriorLook {
  skin: string;
  hair: string;
  hairLight: string;
  hairStyle: HairStyle;
  headgear: Headgear;
  coat: string;
  coatLight: string;
  coatDark: string;
  armor: string;
  armorLight: string;
  belt: string;
  glove: string;
  boots: string;
  bootsLight: string;
  cape?: string;
  capeLight?: string;
  eye: string;
  blade: string;
  bladeLight: string;
  bladeCore: string;
  hilt: string;
  guard: string;
  /** Second weapon colors (twin blades, buster saber). */
  blade2?: readonly [string, string, string];
  aura: string;
  marks?: FaceMark;
  /** Coat pattern (checkered haori). */
  pattern?: 'checker';
  /** Small accent drawn on the torso: gold earrings, gas canisters, sailor bow. */
  gear?: 'canisters' | 'bow' | 'earrings';
  feminine?: boolean;
}

const DARK = '#090b12';

const LOOKS = {
  azure_blade: {
    skin: '#f2c6a0', hair: '#111827', hairLight: '#334155', hairStyle: 'spiky', headgear: 'none',
    coat: '#181c28', coatLight: '#2e364f', coatDark: '#0b0e16', armor: '#334155', armorLight: '#94a3b8',
    belt: '#475569', glove: '#1f2937', boots: '#1f2937', bootsLight: '#475569', cape: '#111827', capeLight: '#38bdf8',
    eye: '#38bdf8', blade: '#0284c7', bladeLight: '#7dd3fc', bladeCore: '#ffffff', hilt: '#1e293b', guard: '#94a3b8',
    blade2: ['#ca8a04', '#fde047', '#fffbeb'], aura: '#38bdf8',
  },
  crimson_moon: {
    skin: '#f3d1b0', hair: '#f97316', hairLight: '#fdba74', hairStyle: 'spiky', headgear: 'skullMask',
    coat: '#0f0d14', coatLight: '#291e2e', coatDark: '#050407', armor: '#7f1d1d', armorLight: '#ef4444',
    belt: '#dc2626', glove: '#111827', boots: '#111827', bootsLight: '#374151', cape: '#09090b', capeLight: '#dc2626',
    eye: '#facc15', blade: '#18181b', bladeLight: '#dc2626', bladeCore: '#fecaca', hilt: '#7f1d1d', guard: '#991b1b',
    aura: '#ef4444',
  },
  flame_brawler: {
    skin: '#efc298', hair: '#111827', hairLight: '#374151', hairStyle: 'messy', headgear: 'strawHat',
    coat: '#dc2626', coatLight: '#f87171', coatDark: '#1d4ed8', armor: '#1d4ed8', armorLight: '#60a5fa',
    belt: '#facc15', glove: '#f97316', boots: '#78350f', bootsLight: '#b45309',
    eye: '#111827', blade: '#f97316', bladeLight: '#fde047', bladeCore: '#ffffff', hilt: '#7c2d12', guard: '#f97316',
    aura: '#f97316',
  },
  steel_vanguard: {
    skin: '#f0c49e', hair: '#78350f', hairLight: '#b45309', hairStyle: 'messy', headgear: 'headband',
    coat: '#991b1b', coatLight: '#dc2626', coatDark: '#450a0a', armor: '#64748b', armorLight: '#e2e8f0',
    belt: '#facc15', glove: '#475569', boots: '#475569', bootsLight: '#94a3b8', cape: '#7f1d1d', capeLight: '#f87171',
    eye: '#1e293b', blade: '#cbd5e1', bladeLight: '#ffffff', bladeCore: '#ffffff', hilt: '#78350f', guard: '#facc15',
    aura: '#e2e8f0',
  },
  lunar_samurai: {
    skin: '#d99b72', hair: '#1e1b4b', hairLight: '#4338ca', hairStyle: 'topknot', headgear: 'none',
    coat: '#1e293b', coatLight: '#475569', coatDark: '#0f172a', armor: '#cbd5e1', armorLight: '#f8fafc',
    belt: '#22d3ee', glove: '#0f172a', boots: '#0f172a', bootsLight: '#334155', cape: '#0f172a', capeLight: '#22d3ee',
    eye: '#e0f2fe', blade: '#e2e8f0', bladeLight: '#22d3ee', bladeCore: '#ffffff', hilt: '#1e1b4b', guard: '#facc15',
    blade2: ['#e2e8f0', '#22d3ee', '#ffffff'], aura: '#22d3ee',
  },
  solar_flux: {
    skin: '#f3caa6', hair: '#facc15', hairLight: '#fef9c3', hairStyle: 'mane', headgear: 'crestHelm',
    coat: '#272030', coatLight: '#581c87', coatDark: '#140f1a', armor: '#d97706', armorLight: '#fde047',
    belt: '#a855f7', glove: '#d97706', boots: '#d97706', bootsLight: '#fde047',
    eye: '#fde047', blade: '#d97706', bladeLight: '#fde047', bladeCore: '#ffffff', hilt: '#3b0764', guard: '#a855f7',
    blade2: ['#7e22ce', '#c084fc', '#ffffff'], aura: '#f59e0b',
  },
  emerald_saber: {
    skin: '#f3caa6', hair: '#fde047', hairLight: '#fef9c3', hairStyle: 'long', headgear: 'zHelm',
    coat: '#b91c1c', coatLight: '#ef4444', coatDark: '#7f1d1d', armor: '#f8fafc', armorLight: '#ffffff',
    belt: '#334155', glove: '#f8fafc', boots: '#b91c1c', bootsLight: '#f87171',
    eye: '#38bdf8', blade: '#16a34a', bladeLight: '#4ade80', bladeCore: '#ffffff', hilt: '#334155', guard: '#94a3b8',
    aura: '#22c55e',
  },
  thunder_ronin: {
    skin: '#efc298', hair: '#e5e7eb', hairLight: '#ffffff', hairStyle: 'long', headgear: 'kasa',
    coat: '#312e81', coatLight: '#4f46e5', coatDark: '#1e1b4b', armor: '#1e1b4b', armorLight: '#facc15',
    belt: '#facc15', glove: '#1e1b4b', boots: '#1e1b4b', bootsLight: '#4338ca', cape: '#1e1b4b', capeLight: '#facc15',
    eye: '#facc15', blade: '#e2e8f0', bladeLight: '#facc15', bladeCore: '#ffffff', hilt: '#1e1b4b', guard: '#facc15',
    aura: '#facc15',
  },
  void_reaper: {
    skin: '#d8b4fe', hair: '#0f0a1e', hairLight: '#3b0764', hairStyle: 'short', headgear: 'hood',
    coat: '#1e1033', coatLight: '#3b0764', coatDark: '#0a0514', armor: '#581c87', armorLight: '#c084fc',
    belt: '#a855f7', glove: '#0f0a1e', boots: '#0f0a1e', bootsLight: '#3b0764', cape: '#0f0a1e', capeLight: '#a855f7',
    eye: '#e879f9', blade: '#a855f7', bladeLight: '#e9d5ff', bladeCore: '#ffffff', hilt: '#475569', guard: '#a855f7',
    aura: '#a855f7',
  },
  aurora_valkyrie: {
    skin: '#f6d2b8', hair: '#fde68a', hairLight: '#fffbeb', hairStyle: 'ponytail', headgear: 'wingHelm',
    coat: '#831843', coatLight: '#db2777', coatDark: '#500724', armor: '#f8fafc', armorLight: '#5eead4',
    belt: '#5eead4', glove: '#f8fafc', boots: '#f8fafc', bootsLight: '#5eead4', cape: '#f472b6', capeLight: '#5eead4',
    eye: '#0d9488', blade: '#e2e8f0', bladeLight: '#5eead4', bladeCore: '#ffffff', hilt: '#f8fafc', guard: '#f472b6',
    aura: '#f472b6',
  },
  spiral_ninja: {
    skin: '#f3caa6', hair: '#facc15', hairLight: '#fef08a', hairStyle: 'spiky', headgear: 'plateBand',
    coat: '#f97316', coatLight: '#fdba74', coatDark: '#1e3a8a', armor: '#1e3a8a', armorLight: '#3b82f6',
    belt: '#1e3a8a', glove: '#1e3a8a', boots: '#1d4ed8', bootsLight: '#60a5fa',
    eye: '#2563eb', blade: '#64748b', bladeLight: '#cbd5e1', bladeCore: '#ffffff', hilt: '#1e293b', guard: '#94a3b8',
    blade2: ['#64748b', '#cbd5e1', '#ffffff'], aura: '#fb923c', marks: 'whiskers',
  },
  ki_master: {
    skin: '#f3caa6', hair: '#111827', hairLight: '#374151', hairStyle: 'wild', headgear: 'none',
    coat: '#f97316', coatLight: '#fdba74', coatDark: '#c2410c', armor: '#1d4ed8', armorLight: '#60a5fa',
    belt: '#1d4ed8', glove: '#1d4ed8', boots: '#1d4ed8', bootsLight: '#ef4444',
    eye: '#111827', blade: '#38bdf8', bladeLight: '#e0f2fe', bladeCore: '#ffffff', hilt: '#1d4ed8', guard: '#1d4ed8',
    aura: '#fde047',
  },
  water_breather: {
    skin: '#f2c6a0', hair: '#7f1d1d', hairLight: '#b91c1c', hairStyle: 'messy', headgear: 'none',
    coat: '#15803d', coatLight: '#111827', coatDark: '#111827', armor: '#111827', armorLight: '#334155',
    belt: '#f8fafc', glove: '#111827', boots: '#111827', bootsLight: '#f8fafc',
    eye: '#b91c1c', blade: '#111827', bladeLight: '#3b82f6', bladeCore: '#bfdbfe', hilt: '#111827', guard: '#ca8a04',
    aura: '#60a5fa', marks: 'foreheadScar', pattern: 'checker', gear: 'earrings',
  },
  three_sword: {
    skin: '#e0b088', hair: '#22c55e', hairLight: '#86efac', hairStyle: 'short', headgear: 'none',
    coat: '#f8fafc', coatLight: '#ffffff', coatDark: '#111827', armor: '#14532d', armorLight: '#22c55e',
    belt: '#15803d', glove: '#14532d', boots: '#111827', bootsLight: '#374151',
    eye: '#111827', blade: '#e2e8f0', bladeLight: '#ffffff', bladeCore: '#ffffff', hilt: '#111827', guard: '#ca8a04',
    blade2: ['#1f2937', '#94a3b8', '#ffffff'], aura: '#4ade80', marks: 'eyeScar', gear: 'earrings',
  },
  sky_scout: {
    skin: '#f2c6a0', hair: '#111827', hairLight: '#334155', hairStyle: 'short', headgear: 'none',
    coat: '#a16207', coatLight: '#ca8a04', coatDark: '#e7e5e4', armor: '#f8fafc', armorLight: '#ffffff',
    belt: '#3f2a1d', glove: '#3f2a1d', boots: '#3f2a1d', bootsLight: '#78350f', cape: '#166534', capeLight: '#22c55e',
    eye: '#475569', blade: '#cbd5e1', bladeLight: '#ffffff', bladeCore: '#ffffff', hilt: '#475569', guard: '#94a3b8',
    blade2: ['#cbd5e1', '#ffffff', '#ffffff'], aura: '#e2e8f0', gear: 'canisters',
  },
  infinity_sorcerer: {
    skin: '#f3d1b8', hair: '#f8fafc', hairLight: '#ffffff', hairStyle: 'spiky', headgear: 'blindfold',
    coat: '#111827', coatLight: '#1e293b', coatDark: '#0b0e16', armor: '#111827', armorLight: '#334155',
    belt: '#111827', glove: '#f3d1b8', boots: '#0b0e16', bootsLight: '#334155',
    eye: '#7dd3fc', blade: '#818cf8', bladeLight: '#c7d2fe', bladeCore: '#ffffff', hilt: '#1e1b4b', guard: '#818cf8',
    aura: '#818cf8',
  },
  steel_alchemist: {
    skin: '#f3caa6', hair: '#fbbf24', hairLight: '#fde68a', hairStyle: 'braid', headgear: 'none',
    coat: '#b91c1c', coatLight: '#ef4444', coatDark: '#111827', armor: '#111827', armorLight: '#475569',
    belt: '#111827', glove: '#f8fafc', boots: '#111827', bootsLight: '#475569', cape: '#991b1b', capeLight: '#fbbf24',
    eye: '#ca8a04', blade: '#cbd5e1', bladeLight: '#f8fafc', bladeCore: '#ffffff', hilt: '#94a3b8', guard: '#64748b',
    aura: '#fbbf24',
  },
  moon_sailor: {
    skin: '#f6d2b8', hair: '#facc15', hairLight: '#fef08a', hairStyle: 'twinTails', headgear: 'tiara',
    coat: '#f8fafc', coatLight: '#ffffff', coatDark: '#1d4ed8', armor: '#1d4ed8', armorLight: '#60a5fa',
    belt: '#1d4ed8', glove: '#f8fafc', boots: '#dc2626', bootsLight: '#f87171',
    eye: '#2563eb', blade: '#ec4899', bladeLight: '#fbcfe8', bladeCore: '#ffffff', hilt: '#f9a8d4', guard: '#facc15',
    aura: '#f472b6', gear: 'bow',
  },
  flame_pillar: {
    skin: '#f3caa6', hair: '#facc15', hairLight: '#ef4444', hairStyle: 'mane', headgear: 'none',
    coat: '#f8fafc', coatLight: '#ffffff', coatDark: '#111827', armor: '#111827', armorLight: '#334155',
    belt: '#f8fafc', glove: '#111827', boots: '#f8fafc', bootsLight: '#ffffff', cape: '#f97316', capeLight: '#dc2626',
    eye: '#f97316', blade: '#dc2626', bladeLight: '#fb923c', bladeCore: '#fde047', hilt: '#111827', guard: '#f97316',
    aura: '#f97316',
  },
  godspeed_kid: {
    skin: '#f6d2b8', hair: '#f1f5f9', hairLight: '#ffffff', hairStyle: 'wild', headgear: 'none',
    coat: '#e2e8f0', coatLight: '#ffffff', coatDark: '#475569', armor: '#6d28d9', armorLight: '#a78bfa',
    belt: '#1e293b', glove: '#f6d2b8', boots: '#7c3aed', bootsLight: '#a78bfa',
    eye: '#3b82f6', blade: '#60a5fa', bladeLight: '#e0f2fe', bladeCore: '#ffffff', hilt: '#1e293b', guard: '#60a5fa',
    aura: '#60a5fa',
  },
  storm_avenger: {
    skin: '#f2d3b5', hair: '#111827', hairLight: '#312e81', hairStyle: 'spiky', headgear: 'none',
    coat: '#e5e7eb', coatLight: '#ffffff', coatDark: '#1e1b4b', armor: '#1e1b4b', armorLight: '#4338ca',
    belt: '#7c3aed', glove: '#1e1b4b', boots: '#1e1b4b', bootsLight: '#4338ca',
    eye: '#dc2626', blade: '#94a3b8', bladeLight: '#e2e8f0', bladeCore: '#ffffff', hilt: '#111827', guard: '#111827',
    aura: '#818cf8',
  },
  caped_puncher: {
    // Bald: the hair is the skin, hairLight is the head shine.
    skin: '#f6d2b8', hair: '#f6d2b8', hairLight: '#ffffff', hairStyle: 'short', headgear: 'none',
    coat: '#facc15', coatLight: '#fef08a', coatDark: '#eab308', armor: '#facc15', armorLight: '#fef9c3',
    belt: '#111827', glove: '#dc2626', boots: '#dc2626', bootsLight: '#f87171', cape: '#f8fafc', capeLight: '#e2e8f0',
    eye: '#111827', blade: '#facc15', bladeLight: '#fef9c3', bladeCore: '#ffffff', hilt: '#dc2626', guard: '#dc2626',
    aura: '#fde047',
  },
  frost_flame: {
    skin: '#f2c6a0', hair: '#f8fafc', hairLight: '#dc2626', hairStyle: 'split', headgear: 'none',
    coat: '#1e3a8a', coatLight: '#3b82f6', coatDark: '#1e293b', armor: '#f8fafc', armorLight: '#bae6fd',
    belt: '#475569', glove: '#1e293b', boots: '#1e293b', bootsLight: '#475569',
    eye: '#67e8f9', blade: '#67e8f9', bladeLight: '#ecfeff', bladeCore: '#ffffff', hilt: '#1e293b', guard: '#ef4444',
    aura: '#67e8f9', marks: 'burnScar',
  },
  pegasus_knight: {
    skin: '#f0c49e', hair: '#78350f', hairLight: '#b45309', hairStyle: 'messy', headgear: 'wingHelm',
    coat: '#dc2626', coatLight: '#f87171', coatDark: '#1e3a8a', armor: '#e2e8f0', armorLight: '#ffffff',
    belt: '#94a3b8', glove: '#e2e8f0', boots: '#e2e8f0', bootsLight: '#ffffff',
    eye: '#78350f', blade: '#e2e8f0', bladeLight: '#ffffff', bladeCore: '#ffffff', hilt: '#94a3b8', guard: '#e2e8f0',
    aura: '#93c5fd',
  },
  // ---- Batch 3: original warriors inspired by manga, anime and manhwa archetypes.
  shadow_summoner: {
    skin: '#e9c9ad', hair: '#0f172a', hairLight: '#4c1d95', hairStyle: 'messy', headgear: 'none',
    coat: '#111827', coatLight: '#1f2937', coatDark: '#030712', armor: '#312e81', armorLight: '#6d28d9',
    belt: '#4c1d95', glove: '#111827', boots: '#111827', bootsLight: '#374151', cape: '#030712', capeLight: '#7c3aed',
    eye: '#a78bfa', blade: '#4c1d95', bladeLight: '#a78bfa', bladeCore: '#ede9fe', hilt: '#111827', guard: '#7c3aed',
    blade2: ['#4c1d95', '#a78bfa', '#ede9fe'], aura: '#8b5cf6',
  },
  tower_climber: {
    skin: '#f1c9a5', hair: '#7c2d12', hairLight: '#c2410c', hairStyle: 'ponytail', headgear: 'headband',
    coat: '#1e3a8a', coatLight: '#3b82f6', coatDark: '#172554', armor: '#b45309', armorLight: '#fbbf24',
    belt: '#78350f', glove: '#78350f', boots: '#451a03', bootsLight: '#92400e',
    eye: '#f59e0b', blade: '#f59e0b', bladeLight: '#fde68a', bladeCore: '#ffffff', hilt: '#78350f', guard: '#fbbf24',
    aura: '#fbbf24',
  },
  iron_monk: {
    // Shaven head: the hair is the skin, hairLight is the shine.
    skin: '#e8b98f', hair: '#e8b98f', hairLight: '#fff7ed', hairStyle: 'short', headgear: 'none',
    coat: '#ea580c', coatLight: '#fb923c', coatDark: '#9a3412', armor: '#facc15', armorLight: '#fef08a',
    belt: '#713f12', glove: '#e8b98f', boots: '#713f12', bootsLight: '#a16207', cape: '#facc15', capeLight: '#fde047',
    eye: '#713f12', blade: '#a16207', bladeLight: '#facc15', bladeCore: '#fef9c3', hilt: '#713f12', guard: '#facc15',
    aura: '#facc15', gear: 'earrings',
  },
  plum_swordsman: {
    skin: '#f5d0b5', hair: '#1f2937', hairLight: '#4b5563', hairStyle: 'topknot', headgear: 'none',
    coat: '#f8fafc', coatLight: '#ffffff', coatDark: '#cbd5e1', armor: '#be185d', armorLight: '#f472b6',
    belt: '#be185d', glove: '#f8fafc', boots: '#1f2937', bootsLight: '#4b5563', cape: '#fbcfe8', capeLight: '#f472b6',
    eye: '#be185d', blade: '#e2e8f0', bladeLight: '#fbcfe8', bladeCore: '#ffffff', hilt: '#831843', guard: '#f472b6',
    aura: '#f472b6',
  },
  card_magician: {
    skin: '#f3d3b8', hair: '#e2e8f0', hairLight: '#ffffff', hairStyle: 'messy', headgear: 'topHat',
    coat: '#111827', coatLight: '#374151', coatDark: '#030712', armor: '#dc2626', armorLight: '#f87171',
    belt: '#facc15', glove: '#f8fafc', boots: '#111827', bootsLight: '#374151', cape: '#111827', capeLight: '#dc2626',
    eye: '#dc2626', blade: '#f8fafc', bladeLight: '#ffffff', bladeCore: '#dc2626', hilt: '#111827', guard: '#facc15',
    aura: '#ef4444', gear: 'bow',
  },
  chain_hunter: {
    skin: '#ecc8a6', hair: '#cbd5e1', hairLight: '#f8fafc', hairStyle: 'long', headgear: 'none',
    coat: '#1e293b', coatLight: '#334155', coatDark: '#0f172a', armor: '#64748b', armorLight: '#cbd5e1',
    belt: '#ef4444', glove: '#0f172a', boots: '#0f172a', bootsLight: '#334155', cape: '#0f172a', capeLight: '#ef4444',
    eye: '#ef4444', blade: '#94a3b8', bladeLight: '#f1f5f9', bladeCore: '#ffffff', hilt: '#0f172a', guard: '#64748b',
    aura: '#cbd5e1', marks: 'eyeScar',
  },
  beast_tamer: {
    skin: '#d9a77c', hair: '#a16207', hairLight: '#facc15', hairStyle: 'wild', headgear: 'none',
    coat: '#166534', coatLight: '#22c55e', coatDark: '#14532d', armor: '#78350f', armorLight: '#b45309',
    belt: '#78350f', glove: '#78350f', boots: '#451a03', bootsLight: '#78350f', cape: '#a8a29e', capeLight: '#e7e5e4',
    eye: '#facc15', blade: '#e7e5e4', bladeLight: '#ffffff', bladeCore: '#ffffff', hilt: '#78350f', guard: '#a16207',
    aura: '#86efac', marks: 'whiskers',
  },
  mecha_pilot: {
    skin: '#f2cfb0', hair: '#1d4ed8', hairLight: '#60a5fa', hairStyle: 'spiky', headgear: 'crestHelm',
    coat: '#e2e8f0', coatLight: '#ffffff', coatDark: '#94a3b8', armor: '#ef4444', armorLight: '#fca5a5',
    belt: '#334155', glove: '#ef4444', boots: '#334155', bootsLight: '#64748b',
    eye: '#22d3ee', blade: '#ef4444', bladeLight: '#fca5a5', bladeCore: '#ffffff', hilt: '#334155', guard: '#22d3ee',
    aura: '#f87171', gear: 'canisters',
  },
  idol_mage: {
    skin: '#f7d7c2', hair: '#7dd3fc', hairLight: '#e0f2fe', hairStyle: 'twinTails', headgear: 'tiara',
    coat: '#f472b6', coatLight: '#fbcfe8', coatDark: '#be185d', armor: '#38bdf8', armorLight: '#bae6fd',
    belt: '#f8fafc', glove: '#f8fafc', boots: '#f8fafc', bootsLight: '#ffffff',
    eye: '#0ea5e9', blade: '#38bdf8', bladeLight: '#e0f2fe', bladeCore: '#ffffff', hilt: '#f8fafc', guard: '#f472b6',
    aura: '#7dd3fc', gear: 'bow',
  },
  ink_painter: {
    skin: '#f1d6bd', hair: '#111827', hairLight: '#374151', hairStyle: 'braid', headgear: 'kasa',
    coat: '#f5f5f4', coatLight: '#ffffff', coatDark: '#a8a29e', armor: '#1f2937', armorLight: '#57534e',
    belt: '#dc2626', glove: '#f5f5f4', boots: '#1f2937', bootsLight: '#57534e', cape: '#1f2937', capeLight: '#57534e',
    eye: '#1f2937', blade: '#111827', bladeLight: '#57534e', bladeCore: '#dc2626', hilt: '#a16207', guard: '#dc2626',
    aura: '#a8a29e',
  },
  dragon_emperor: {
    skin: '#f2c9a3', hair: '#111827', hairLight: '#166534', hairStyle: 'long', headgear: 'crown',
    coat: '#ca8a04', coatLight: '#facc15', coatDark: '#713f12', armor: '#15803d', armorLight: '#4ade80',
    belt: '#7c2d12', glove: '#713f12', boots: '#713f12', bootsLight: '#a16207', cape: '#7c2d12', capeLight: '#facc15',
    eye: '#facc15', blade: '#facc15', bladeLight: '#fef08a', bladeCore: '#ffffff', hilt: '#7c2d12', guard: '#16a34a',
    aura: '#facc15',
  },
  time_sage: {
    skin: '#f4d6c0', hair: '#e2e8f0', hairLight: '#c4b5fd', hairStyle: 'long', headgear: 'hood',
    coat: '#312e81', coatLight: '#4f46e5', coatDark: '#1e1b4b', armor: '#facc15', armorLight: '#fef08a',
    belt: '#facc15', glove: '#1e1b4b', boots: '#1e1b4b', bootsLight: '#4338ca', cape: '#1e1b4b', capeLight: '#a78bfa',
    eye: '#facc15', blade: '#c4b5fd', bladeLight: '#ede9fe', bladeCore: '#ffffff', hilt: '#facc15', guard: '#facc15',
    aura: '#a78bfa',
  },
  phoenix_saint: {
    skin: '#f6d3bb', hair: '#dc2626', hairLight: '#fb923c', hairStyle: 'ponytail', headgear: 'tiara',
    coat: '#fff7ed', coatLight: '#ffffff', coatDark: '#fed7aa', armor: '#f97316', armorLight: '#fdba74',
    belt: '#facc15', glove: '#fff7ed', boots: '#9a3412', bootsLight: '#f97316', cape: '#f97316', capeLight: '#facc15',
    eye: '#f97316', blade: '#f97316', bladeLight: '#fde047', bladeCore: '#ffffff', hilt: '#9a3412', guard: '#facc15',
    aura: '#fb923c',
  },
  abyss_king: {
    skin: '#d6c1c1', hair: '#111827', hairLight: '#7f1d1d', hairStyle: 'mane', headgear: 'horns',
    coat: '#111827', coatLight: '#1f2937', coatDark: '#030712', armor: '#450a0a', armorLight: '#b91c1c',
    belt: '#b91c1c', glove: '#111827', boots: '#111827', bootsLight: '#450a0a', cape: '#030712', capeLight: '#b91c1c',
    eye: '#ef4444', blade: '#450a0a', bladeLight: '#ef4444', bladeCore: '#fecaca', hilt: '#111827', guard: '#b91c1c',
    aura: '#dc2626',
  },
  sprout_guardian: {
    skin: '#bbf7d0', hair: '#166534', hairLight: '#4ade80', hairStyle: 'wild', headgear: 'none',
    coat: '#15803d', coatLight: '#86efac', coatDark: '#14532d', armor: '#f9a8d4', armorLight: '#fce7f3',
    belt: '#854d0e', glove: '#166534', boots: '#854d0e', bootsLight: '#a16207', cape: '#166534', capeLight: '#4ade80',
    eye: '#052e16', blade: '#15803d', bladeLight: '#86efac', bladeCore: '#f9a8d4', hilt: '#854d0e', guard: '#f9a8d4', aura: '#4ade80',
  },
  dumpling_chef: {
    skin: '#f3d1b0', hair: '#facc15', hairLight: '#fef08a', hairStyle: 'short', headgear: 'none',
    coat: '#111827', coatLight: '#1f2937', coatDark: '#030712', armor: '#1d4ed8', armorLight: '#60a5fa',
    belt: '#111827', glove: '#f3d1b0', boots: '#111827', bootsLight: '#374151',
    eye: '#111827', blade: '#f97316', bladeLight: '#fbbf24', bladeCore: '#fde047', hilt: '#111827', guard: '#f97316', aura: '#f97316',
  },
  story_reader: {
    skin: '#f6d3bb', hair: '#e2e8f0', hairLight: '#ffffff', hairStyle: 'twinTails', headgear: 'none',
    coat: '#1e3a8a', coatLight: '#3b82f6', coatDark: '#172554', armor: '#60a5fa', armorLight: '#e0f2fe',
    belt: '#facc15', glove: '#f8fafc', boots: '#1e3a8a', bootsLight: '#60a5fa', cape: '#1e3a8a', capeLight: '#93c5fd',
    eye: '#9333ea', blade: '#38bdf8', bladeLight: '#bae6fd', bladeCore: '#ffffff', hilt: '#1e3a8a', guard: '#facc15', aura: '#38bdf8',
  },
  spirit_medium: {
    skin: '#f2c6a0', hair: '#111827', hairLight: '#334155', hairStyle: 'ponytail', headgear: 'none',
    coat: '#4c1d95', coatLight: '#7c3aed', coatDark: '#2e1065', armor: '#1e293b', armorLight: '#94a3b8',
    belt: '#facc15', glove: '#f2c6a0', boots: '#1e293b', bootsLight: '#475569',
    eye: '#3b82f6', blade: '#eab308', bladeLight: '#fef08a', bladeCore: '#ffffff', hilt: '#78350f', guard: '#eab308', aura: '#a855f7',
  },
  electric_cat: {
    skin: '#fef3c7', hair: '#1e3a8a', hairLight: '#60a5fa', hairStyle: 'messy', headgear: 'none',
    coat: '#facc15', coatLight: '#60a5fa', coatDark: '#1e3a8a', armor: '#60a5fa', armorLight: '#fef9c3',
    belt: '#1e3a8a', glove: '#1e3a8a', boots: '#1e3a8a', bootsLight: '#60a5fa', cape: '#1e3a8a', capeLight: '#facc15',
    eye: '#1e3a8a', blade: '#facc15', bladeLight: '#60a5fa', bladeCore: '#ffffff', hilt: '#1e3a8a', guard: '#60a5fa', aura: '#facc15',
  },
  estate_engineer: {
    skin: '#f2c9a3', hair: '#164e63', hairLight: '#fbbf24', hairStyle: 'short', headgear: 'none',
    coat: '#38bdf8', coatLight: '#fbbf24', coatDark: '#164e63', armor: '#fbbf24', armorLight: '#e0f2fe',
    belt: '#164e63', glove: '#164e63', boots: '#164e63', bootsLight: '#fbbf24', cape: '#164e63', capeLight: '#38bdf8',
    eye: '#164e63', blade: '#38bdf8', bladeLight: '#fbbf24', bladeCore: '#ffffff', hilt: '#164e63', guard: '#fbbf24', aura: '#38bdf8',
  },
  insect_shifter: {
    skin: '#f2c9a3', hair: '#365314', hairLight: '#a855f7', hairStyle: 'wild', headgear: 'none',
    coat: '#84cc16', coatLight: '#a855f7', coatDark: '#365314', armor: '#a855f7', armorLight: '#ecfccb',
    belt: '#365314', glove: '#365314', boots: '#365314', bootsLight: '#a855f7', cape: '#365314', capeLight: '#84cc16',
    eye: '#365314', blade: '#84cc16', bladeLight: '#a855f7', bladeCore: '#ffffff', hilt: '#365314', guard: '#a855f7', aura: '#84cc16',
  },
  dream_swordsman: {
    skin: '#f2c9a3', hair: '#312e81', hairLight: '#f8fafc', hairStyle: 'long', headgear: 'none',
    coat: '#c4b5fd', coatLight: '#f8fafc', coatDark: '#312e81', armor: '#f8fafc', armorLight: '#f5f3ff',
    belt: '#312e81', glove: '#312e81', boots: '#312e81', bootsLight: '#f8fafc', cape: '#312e81', capeLight: '#c4b5fd',
    eye: '#312e81', blade: '#c4b5fd', bladeLight: '#f8fafc', bladeCore: '#ffffff', hilt: '#312e81', guard: '#f8fafc', aura: '#c4b5fd',
  },
  saw_berserker: {
    skin: '#f2c9a3', hair: '#7c2d12', hairLight: '#e2e8f0', hairStyle: 'spiky', headgear: 'none',
    coat: '#f97316', coatLight: '#e2e8f0', coatDark: '#7c2d12', armor: '#e2e8f0', armorLight: '#ffedd5',
    belt: '#7c2d12', glove: '#7c2d12', boots: '#7c2d12', bootsLight: '#e2e8f0', cape: '#7c2d12', capeLight: '#f97316',
    eye: '#7c2d12', blade: '#f97316', bladeLight: '#e2e8f0', bladeCore: '#ffffff', hilt: '#7c2d12', guard: '#e2e8f0', aura: '#f97316',
  },
  boxer_ghost: {
    skin: '#f2c9a3', hair: '#334155', hairLight: '#ef4444', hairStyle: 'short', headgear: 'none',
    coat: '#e2e8f0', coatLight: '#ef4444', coatDark: '#334155', armor: '#ef4444', armorLight: '#ffffff',
    belt: '#334155', glove: '#334155', boots: '#334155', bootsLight: '#ef4444', cape: '#334155', capeLight: '#e2e8f0',
    eye: '#334155', blade: '#e2e8f0', bladeLight: '#ef4444', bladeCore: '#ffffff', hilt: '#334155', guard: '#ef4444', aura: '#e2e8f0',
  },
  barbarian_survivor: {
    skin: '#f2c9a3', hair: '#78350f', hairLight: '#22c55e', hairStyle: 'mane', headgear: 'none',
    coat: '#f59e0b', coatLight: '#22c55e', coatDark: '#78350f', armor: '#22c55e', armorLight: '#fef3c7',
    belt: '#78350f', glove: '#78350f', boots: '#78350f', bootsLight: '#22c55e', cape: '#78350f', capeLight: '#f59e0b',
    eye: '#78350f', blade: '#f59e0b', bladeLight: '#22c55e', bladeCore: '#ffffff', hilt: '#78350f', guard: '#22c55e', aura: '#f59e0b',
  },
  nano_murim: {
    skin: '#f6d3bb', hair: '#e2e8f0', hairLight: '#f9a8d4', hairStyle: 'long', headgear: 'none',
    coat: '#1e1b4b', coatLight: '#f472b6', coatDark: '#0f172a', armor: '#38bdf8', armorLight: '#f9a8d4',
    belt: '#f97316', glove: '#1e1b4b', boots: '#0f172a', bootsLight: '#38bdf8',
    eye: '#22d3ee', blade: '#f97316', bladeLight: '#f472b6', bladeCore: '#ffffff', hilt: '#1e1b4b', guard: '#22d3ee', aura: '#f97316',
  },
  hero_hunter: {
    skin: '#f2c9a3', hair: '#881337', hairLight: '#facc15', hairStyle: 'braid', headgear: 'none',
    coat: '#fb7185', coatLight: '#facc15', coatDark: '#881337', armor: '#facc15', armorLight: '#ffe4e6',
    belt: '#881337', glove: '#881337', boots: '#881337', bootsLight: '#facc15', cape: '#881337', capeLight: '#fb7185',
    eye: '#881337', blade: '#fb7185', bladeLight: '#facc15', bladeCore: '#ffffff', hilt: '#881337', guard: '#facc15', aura: '#fb7185',
  },
  dungeon_farmer: {
    skin: '#f2c9a3', hair: '#14532d', hairLight: '#fbbf24', hairStyle: 'messy', headgear: 'none',
    coat: '#4ade80', coatLight: '#fbbf24', coatDark: '#14532d', armor: '#fbbf24', armorLight: '#dcfce7',
    belt: '#14532d', glove: '#14532d', boots: '#14532d', bootsLight: '#fbbf24', cape: '#14532d', capeLight: '#4ade80',
    eye: '#14532d', blade: '#4ade80', bladeLight: '#fbbf24', bladeCore: '#ffffff', hilt: '#14532d', guard: '#fbbf24', aura: '#4ade80',
  },
  ...Object.fromEntries(NEW_WARRIORS.map(([id, , , primary, secondary, dark, , , hairStyle, headgear]) => [id, {
    skin: '#f2c9a3', hair: dark, hairLight: secondary, hairStyle, headgear,
    coat: primary, coatLight: secondary, coatDark: dark, armor: secondary, armorLight: '#f8fafc',
    belt: dark, glove: dark, boots: dark, bootsLight: secondary,
    cape: headgear === 'hood' || headgear === 'crestHelm' || headgear === 'horns' ? dark : undefined,
    capeLight: primary,
    eye: dark, blade: primary, bladeLight: secondary, bladeCore: '#ffffff', hilt: dark, guard: secondary, aura: primary,
    marks: id === 'nine_tails' ? 'whiskers' : undefined,
    gear: id === 'sun_breath' || id === 'insect_breath' ? 'earrings' : id === 'gravity_hero' ? 'bow' : undefined,
  }])),
  levelling_farmer: {
    skin: '#f2c6a0', hair: '#111827', hairLight: '#22c55e', hairStyle: 'messy', headgear: 'none',
    coat: '#16a34a', coatLight: '#4ade80', coatDark: '#14532d', armor: '#f97316', armorLight: '#fde047',
    belt: '#14532d', glove: '#f2c6a0', boots: '#166534', bootsLight: '#4ade80',
    eye: '#78350f', blade: '#f59e0b', bladeLight: '#fde047', bladeCore: '#ffffff', hilt: '#14532d', guard: '#22c55e', aura: '#facc15',
  },
  esper_child: {
    skin: '#f6d3bb', hair: '#22c55e', hairLight: '#86efac', hairStyle: 'short', headgear: 'none',
    coat: '#111827', coatLight: '#1f2937', coatDark: '#030712', armor: '#111827', armorLight: '#4ade80',
    belt: '#111827', glove: '#f6d3bb', boots: '#111827', bootsLight: '#22c55e',
    eye: '#22c55e', blade: '#22c55e', bladeLight: '#86efac', bladeCore: '#ffffff', hilt: '#111827', guard: '#4ade80', aura: '#4ade80',
  },
  alchemist_flame: {
    skin: '#f3caa6', hair: '#111827', hairLight: '#334155', hairStyle: 'short', headgear: 'none',
    coat: '#1e3a8a', coatLight: '#3b82f6', coatDark: '#0f172a', armor: '#facc15', armorLight: '#fef08a',
    belt: '#111827', glove: '#f8fafc', boots: '#0f172a', bootsLight: '#334155',
    eye: '#111827', blade: '#ef4444', bladeLight: '#f97316', bladeCore: '#fde047', hilt: '#f8fafc', guard: '#ef4444', aura: '#f97316',
  },
  greatest_builder: {
    skin: '#f6d3bb', hair: '#22d3ee', hairLight: '#a5f3fc', hairStyle: 'short', headgear: 'none',
    coat: '#f472b6', coatLight: '#fbcfe8', coatDark: '#831843', armor: '#f8fafc', armorLight: '#67e8f9',
    belt: '#164e63', glove: '#f6d3bb', boots: '#f8fafc', bootsLight: '#f472b6',
    eye: '#0ea5e9', blade: '#38bdf8', bladeLight: '#67e8f9', bladeCore: '#ffffff', hilt: '#164e63', guard: '#f472b6', aura: '#38bdf8',
  },
} as unknown as Record<WarriorArchetypeId, WarriorLook>;

const DEFAULT_LOOK: WarriorLook = {
  skin: '#f2c6a0', hair: '#4a323e', hairLight: '#7a525e', hairStyle: 'messy', headgear: 'none',
  coat: '#2563eb', coatLight: '#60a5fa', coatDark: '#1e3a8a', armor: '#94a3b8', armorLight: '#e2e8f0',
  belt: '#78350f', glove: '#78350f', boots: '#3f2a1d', bootsLight: '#6b4a35',
  eye: '#1e293b', blade: '#cbd5e1', bladeLight: '#38bdf8', bladeCore: '#ffffff', hilt: '#78350f', guard: '#fbbf24',
  aura: '#38bdf8',
};

export interface ChibiLookOverride {
  hair?: string;
  hairLight?: string;
  skin?: string;
  coat?: string;
  coatLight?: string;
  coatDark?: string;
}

type Legs = 'stand' | 'run1' | 'run2' | 'lunge' | 'crouch' | 'air' | 'kick' | 'kickHigh' | 'wide';
type Expr = 'calm' | 'focus' | 'shout' | 'hurt';
type Pt = readonly [number, number];

interface Rig {
  dx: number;
  dy: number;
  lean: number;
  legs: Legs;
  fh: Pt;
  bh: Pt;
  wa: number;
  wa2: number;
  ext: number;
  expr: Expr;
  smear: { from: number; to: number; alpha: number; full?: boolean } | null;
  backView: boolean;
  fistScale: number;
  jab: boolean;
  charge: number;
}

const clamp01 = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t);
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixPt = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 3;
const easeIn = (t: number) => clamp01(t) ** 2;

const SHOULDER_F: Pt = [2, -15];

const WEAPON_LEN: Record<WeaponKind, number> = {
  sword: 13,
  twin: 12,
  cleaver: 16,
  fist: 0,
  greatsword: 19,
  katana: 15,
  buster: 6,
  zsaber: 16,
  nodachi: 20,
  scythe: 16,
  lance: 22,
  kunai: 7,
  ki: 0,
  nichirin: 15,
  triple: 14,
  odm: 13,
  seal: 0,
  automail: 11,
  wand: 10,
  flamekatana: 15,
  claw: 0,
  chokuto: 14,
  glove: 0,
  frostfire: 0,
  starfist: 0,
  dagger: 8,
  spear: 21,
  staff: 17,
  jian: 14,
  cards: 0,
  chainblade: 12,
  beastclaw: 0,
  gauntlet: 0,
  mic: 8,
  brush: 12,
  dragonblade: 17,
  rapier: 16,
  fan: 9,
  demonblade: 20,
  vine: 16,
  ladle: 10,
  book: 11,
  talisman: 13,
  paw: 0,
  blueprint: 13,
  pincer: 12,
  dreamblade: 16,
  chainsaw: 16,
  wraps: 0,
  battleaxe: 18,
  nanoblade: 15,
  throwingstar: 8,
  hoe: 14,
};

/** Energy cupped in the palms of the bare-handed fighters (the caped puncher's glove stays plain on purpose). */
const PALM_GLOW: Partial<Record<WeaponKind, string>> = {
  ki: '#7dd3fc',
  seal: '#a78bfa',
  claw: '#93c5fd',
  frostfire: '#a5f3fc',
  starfist: '#fef08a',
  cards: '#fecaca',
  beastclaw: '#86efac',
  gauntlet: '#f87171',
  paw: '#facc15',
  wraps: '#e2e8f0',
};

const isDual = (w: WeaponKind) =>
  w === 'twin' || w === 'katana' || w === 'buster' || w === 'kunai' || w === 'triple' || w === 'odm' || w === 'dagger';

function baseRig(): Rig {
  return {
    dx: 0, dy: 0, lean: 0, legs: 'stand', fh: [6, -11], bh: [-4, -11], wa: -0.9, wa2: 2.3, ext: 1,
    expr: 'calm', smear: null, backView: false, fistScale: 1, jab: false, charge: 0,
  };
}

/** Swing helper: windup to `a0`, swing to `a1` between `s0`..`s1`, then hold with a fading smear. */
function swing(
  rig: Rig,
  t: number,
  o: { a0: number; a1: number; h0: Pt; h1: Pt; s0?: number; s1?: number; prep?: Pt; prepA?: number },
) {
  const s0 = o.s0 ?? 0.3;
  const s1 = o.s1 ?? 0.48;
  if (t < s0) {
    const w = easeOut(t / s0);
    rig.fh = mixPt(o.prep ?? [6, -11], o.h0, w);
    rig.wa = mix(o.prepA ?? -0.9, o.a0, w);
    rig.expr = 'focus';
  } else if (t < s1) {
    const k = easeIn(seg(t, s0, s1));
    rig.fh = mixPt(o.h0, o.h1, k);
    rig.wa = mix(o.a0, o.a1, k);
    rig.smear = { from: o.a0, to: rig.wa, alpha: 1 };
    rig.expr = 'shout';
  } else {
    const f = seg(t, s1, 1);
    rig.fh = o.h1;
    rig.wa = o.a1 + (o.a1 - o.a0) * 0.04;
    rig.smear = f < 0.6 ? { from: o.a0, to: o.a1, alpha: 1 - f / 0.6 } : null;
    rig.expr = f < 0.5 ? 'shout' : 'focus';
  }
}

function computeRig(
  pose: ChibiCombatPose,
  move: HeroMove | null | undefined,
  t: number,
  weapon: WeaponKind,
  frame: number,
): Rig {
  const rig = baseRig();
  const fist = isHandWeapon(weapon);
  const pole = weapon === 'lance' || weapon === 'scythe' || weapon === 'spear' || weapon === 'staff';

  if (fist) {
    rig.fh = [6, -13];
    rig.bh = [3, -15];
    rig.expr = 'focus';
  } else if (pole) {
    rig.wa = -1.35;
    rig.fh = [5, -12];
  }

  if (!move || pose === 'hit' || pose === 'stunned' || pose === 'defeated') {
    switch (pose) {
      case 'idle':
        rig.dy = frame % 2 === 1 ? -1 : 0;
        // Each way of fighting waits differently.
        if (fist) {
          rig.legs = 'wide';
          rig.fh = [7, -15];
        } else if (weapon === 'staff') {
          rig.fh = [7, -16];
        } else if (pole) {
          // Shaft resting on the shoulder.
          rig.wa = -2.1;
          rig.fh = [4, -13];
        } else if (isDual(weapon)) {
          rig.legs = 'crouch';
          rig.fh = [8, -10];
        }
        break;
      case 'dash':
        rig.lean = 2;
        rig.legs = frame % 2 === 0 ? 'run1' : 'run2';
        rig.fh = fist ? [7, -12] : [3, -10];
        rig.wa = fist ? 0 : 2.75;
        rig.bh = [-4, -12];
        rig.wa2 = 2.9;
        rig.expr = 'focus';
        break;
      case 'windup':
        rig.legs = 'crouch';
        rig.dy = 1;
        rig.fh = fist ? [-5, -12] : [-1, -19];
        rig.wa = fist ? 0 : -2.3;
        rig.expr = 'focus';
        rig.charge = 0.5;
        break;
      case 'attack':
        rig.legs = 'lunge';
        rig.lean = 2;
        rig.fh = [10, -12];
        rig.wa = 0.15;
        rig.expr = 'shout';
        break;
      case 'hit':
        rig.dx = -2;
        rig.lean = -2;
        rig.legs = 'wide';
        rig.fh = [4, -18];
        rig.wa = -2.2;
        rig.bh = [-6, -16];
        rig.wa2 = -2.6;
        rig.expr = 'hurt';
        break;
      case 'stunned':
        rig.lean = -1;
        rig.dx = frame % 2 === 0 ? -1 : 0;
        rig.fh = [5, -9];
        rig.wa = 1.2;
        rig.expr = 'hurt';
        break;
      default:
        break;
    }
    if (isDual(weapon) && pose !== 'hit') rig.bh = [rig.fh[0] - 8, rig.fh[1] + 1];
    return rig;
  }

  const tt = clamp01(t);
  switch (move) {
    case 'slashDown':
      swing(rig, tt, { a0: -2.5, a1: 1.05, h0: [-1, -20], h1: [8, -9] });
      rig.legs = tt < 0.3 ? 'stand' : 'lunge';
      rig.lean = tt < 0.3 ? -1 : 2;
      break;
    case 'slashUp':
      swing(rig, tt, { a0: 1.8, a1: -1.85, h0: [5, -6], h1: [6, -21] });
      rig.legs = tt < 0.3 ? 'crouch' : 'stand';
      rig.dy = tt < 0.3 ? 1 : 0;
      break;
    case 'slashFlat':
      swing(rig, tt, { a0: -2.95, a1: 0.35, h0: [-6, -13], h1: [10, -12], s1: 0.46 });
      rig.legs = tt < 0.3 ? 'wide' : 'lunge';
      rig.lean = tt < 0.3 ? -1 : 3;
      break;
    case 'thrust': {
      const pull = seg(tt, 0, 0.3);
      const stab = easeOut(seg(tt, 0.32, 0.42));
      const back = seg(tt, 0.7, 1);
      rig.wa = fist ? 0 : pole ? 0 : 0.02;
      rig.fh = mixPt(mixPt(mixPt([6, -11], [-4, -12], pull), [13, -12], stab), [7, -11], back);
      rig.ext = 1 + 0.2 * stab * (1 - back);
      rig.legs = tt < 0.32 ? 'wide' : 'lunge';
      rig.lean = tt < 0.32 ? -1 : 3;
      rig.jab = stab > 0.5 && back < 0.5;
      rig.expr = tt < 0.32 ? 'focus' : 'shout';
      if (fist) rig.fistScale = 1 + 0.6 * stab * (1 - back);
      break;
    }
    case 'uppercut':
      swing(rig, tt, { a0: 1.45, a1: -1.7, h0: [4, -5], h1: [5, -23], s0: 0.32, s1: 0.5 });
      rig.legs = tt < 0.32 ? 'crouch' : 'air';
      rig.dy = tt < 0.32 ? 2 : 0;
      if (fist) {
        rig.fh = tt < 0.32 ? [3, -6] : mixPt([3, -6], [5, -24], easeOut(seg(tt, 0.32, 0.5)));
        rig.fistScale = tt < 0.32 ? 1 : 1.6;
        rig.smear = null;
      }
      break;
    case 'spinSlash': {
      const a = -Math.PI / 2 + tt * Math.PI * 4;
      rig.wa = a;
      rig.fh = [1 + 7 * Math.cos(a), -13 + 6 * Math.sin(a)];
      rig.smear = { from: 0, to: Math.PI * 2, alpha: Math.sin(Math.PI * tt), full: true };
      rig.backView = Math.cos(a) < -0.35;
      rig.legs = Math.floor(tt * 4) % 2 === 0 ? 'wide' : 'air';
      rig.expr = 'shout';
      rig.bh = [-1 - 7 * Math.cos(a), -13 - 6 * Math.sin(a)];
      rig.wa2 = a + Math.PI;
      if (fist) { rig.legs = 'kick'; rig.fh = [6, -13]; }
      break;
    }
    case 'diveSlam':
      swing(rig, tt, { a0: -2.25, a1: 1.4, h0: [0, -21], h1: [8, -6], s0: 0.26, s1: 0.42, prepA: -1.2 });
      rig.legs = tt < 0.42 ? 'air' : 'crouch';
      rig.dy = tt < 0.42 ? 0 : 2;
      if (fist) {
        rig.fh = tt < 0.26 ? [-1, -22] : mixPt([-1, -22], [9, -4], easeIn(seg(tt, 0.26, 0.42)));
        rig.fistScale = 1.7;
        rig.smear = null;
      }
      break;
    case 'roundKick':
      rig.fh = fist ? [-3, -14] : [-4, -11];
      rig.wa = 2.6;
      rig.legs = tt < 0.25 ? 'crouch' : tt < 0.6 ? 'kick' : 'kickHigh';
      rig.lean = tt < 0.25 ? 0 : -2;
      rig.expr = tt < 0.25 ? 'focus' : 'shout';
      rig.jab = tt > 0.28;
      break;
    case 'rushJab': {
      const n = 4;
      const sub = tt * n * 2;
      const k = Math.floor(sub);
      const ph = sub - k;
      const out = ph < 0.55 ? Math.sin((ph / 0.55) * Math.PI) : 0;
      const y = -12 + ((k * 5) % 3) - 1;
      const extended: Pt = [3 + 10 * out, y];
      if (isDual(weapon) || fist) {
        if (k % 2 === 0) rig.fh = extended; else { rig.bh = [extended[0] - 2, extended[1] + 1]; rig.fh = [2, -11]; }
        rig.wa = 0;
        rig.wa2 = 0.05;
      } else {
        rig.fh = extended;
        rig.wa = (k % 3) * 0.08 - 0.08;
      }
      rig.ext = 1.1;
      rig.legs = 'lunge';
      rig.lean = 2;
      rig.jab = out > 0.4;
      rig.expr = 'shout';
      if (fist) rig.fistScale = 1.2 + 0.3 * out;
      return rig;
    }
    case 'launcher':
      // Deep crouch, then a full-arm rising cleave that carries the hero up with it.
      swing(rig, tt, { a0: 1.7, a1: -1.95, h0: [3, -4], h1: [6, -25], s0: 0.3, s1: 0.46 });
      rig.legs = tt < 0.3 ? 'crouch' : 'air';
      rig.dy = tt < 0.3 ? 2 : 0;
      rig.lean = tt < 0.3 ? -1 : 1;
      rig.ext = 1.15;
      if (fist) {
        rig.fh = tt < 0.3 ? [3, -5] : mixPt([3, -5], [6, -26], easeOut(seg(tt, 0.3, 0.46)));
        rig.fistScale = tt < 0.3 ? 1.1 : 1.8;
        rig.smear = null;
        rig.jab = tt >= 0.3 && tt < 0.6;
      }
      break;
    case 'quakeStomp':
      // Weapon (or both fists) raised high in the hop, driven straight into the floor.
      swing(rig, tt, { a0: -2.4, a1: 1.55, h0: [-1, -23], h1: [9, -3], s0: 0.32, s1: 0.42, prepA: -1.4 });
      rig.legs = tt < 0.42 ? 'air' : tt < 0.66 ? 'crouch' : 'air';
      rig.dy = tt >= 0.42 && tt < 0.66 ? 2 : 0;
      rig.lean = tt < 0.42 ? -1 : 2;
      rig.charge = tt < 0.42 ? seg(tt, 0, 0.42) * 0.6 : 0;
      if (fist) {
        rig.fh = tt < 0.32 ? [0, -22] : tt < 0.66 ? mixPt([0, -22], [8, -2], easeIn(seg(tt, 0.32, 0.42))) : [6, -16];
        rig.bh = tt < 0.32 ? [-4, -22] : tt < 0.66 ? [4, -2] : [-3, -17];
        rig.fistScale = 1.9;
        rig.smear = null;
        rig.jab = tt >= 0.4 && tt < 0.62;
      }
      break;
    case 'aerialRave': {
      // Alternating down/up cuts (punch/kick for fists), one per zig-zag pass.
      const n = 4;
      const sub = tt * n;
      const k = Math.min(n - 1, Math.floor(sub));
      const ph = sub - k;
      const down = k % 2 === 0;
      rig.legs = fist ? (k % 2 === 0 ? 'kick' : 'kickHigh') : k % 3 === 2 ? 'kickHigh' : 'air';
      rig.expr = 'shout';
      if (fist) {
        const out = Math.sin(Math.PI * Math.min(1, ph / 0.6));
        rig.fh = [3 + 10 * out, down ? -10 : -16];
        rig.fistScale = 1.2 + 0.4 * out;
        rig.jab = out > 0.4;
      } else {
        const a0 = down ? -2.4 : 1.7;
        const a1 = down ? 1.1 : -1.8;
        const kk = easeIn(seg(ph, 0.1, 0.55));
        rig.fh = mixPt(down ? [-1, -21] : [5, -5], down ? [9, -8] : [6, -22], kk);
        rig.wa = mix(a0, a1, kk);
        rig.smear = ph > 0.1 ? { from: a0, to: rig.wa, alpha: ph < 0.75 ? 1 : 1 - (ph - 0.75) / 0.25 } : null;
        rig.backView = !down && ph > 0.6;
      }
      break;
    }
    case 'phantomDash':
      if (tt < 0.22) {
        // Iaido stance: hand on the hilt at the hip, blade pointing back.
        rig.legs = 'crouch';
        rig.dy = 1;
        rig.lean = 1;
        rig.fh = [-1, -9];
        rig.wa = fist ? 0 : 2.9;
        rig.expr = 'focus';
        rig.charge = seg(tt, 0, 0.22);
      } else if (tt < 0.34) {
        // The draw: one blinding horizontal cut while dashing through.
        const k = easeOut(seg(tt, 0.22, 0.34));
        rig.legs = 'lunge';
        rig.lean = 4;
        rig.fh = mixPt([-1, -9], [12, -12], k);
        rig.wa = fist ? 0 : mix(2.9, 0.05, k);
        rig.ext = 1.2;
        rig.smear = fist ? null : { from: 2.9, to: rig.wa, alpha: 1 };
        rig.jab = fist;
        rig.expr = 'shout';
      } else if (tt < 0.86) {
        // Past the boss, back turned, slowly sheathing while the cuts burst behind.
        const sheath = easeOut(seg(tt, 0.4, 0.8));
        rig.legs = 'wide';
        rig.lean = 1;
        rig.backView = true;
        rig.fh = mixPt([10, -12], [-1, -9], sheath);
        rig.wa = fist ? 0 : mix(0.05, 2.9, sheath);
        rig.expr = 'calm';
      } else {
        rig.legs = frame % 2 === 0 ? 'run1' : 'run2';
        rig.fh = [3, -10];
        rig.wa = fist ? 0 : 2.75;
        rig.expr = 'focus';
      }
      break;
    case 'drillSpin': {
      // Weapon locked forward, body corkscrewing: the back view flickers with the spin.
      const spin = Math.floor(tt * 14);
      rig.fh = [11 + (spin % 2), -12 + (spin % 3) - 1];
      rig.wa = fist ? 0 : 0.02;
      rig.ext = 1.25;
      rig.backView = spin % 2 === 1;
      rig.legs = spin % 2 === 0 ? 'air' : 'lunge';
      rig.lean = 3;
      rig.jab = tt > 0.2 && tt < 0.9;
      rig.expr = 'shout';
      rig.bh = [-2, -13 + (spin % 2) * 2];
      rig.wa2 = 0.15;
      if (fist) rig.fistScale = 1.5 + 0.2 * (spin % 2);
      break;
    }
    case 'heelDrop':
      // Leg swung high overhead, then hammered down onto the boss.
      rig.fh = fist ? [-3, -15] : [-4, -12];
      rig.wa = fist ? 0 : 2.6;
      rig.bh = [-6, -16];
      rig.legs = tt < 0.32 ? 'kickHigh' : tt < 0.62 ? 'kick' : 'crouch';
      rig.dy = tt >= 0.62 ? 1 : 0;
      rig.lean = tt < 0.32 ? -2 : 2;
      rig.jab = tt > 0.34 && tt < 0.66;
      rig.expr = tt < 0.32 ? 'focus' : 'shout';
      break;
    case 'cloneRush': {
      // Punch, punch, kick: the clones in the VFX layer mirror the rhythm.
      const n = 5;
      const sub = tt * n;
      const k = Math.min(n - 1, Math.floor(sub));
      const out = Math.sin(Math.PI * Math.min(1, (sub - k) / 0.6));
      const kick = k % 3 === 2;
      rig.legs = kick ? (k % 2 ? 'kickHigh' : 'kick') : 'lunge';
      rig.fh = kick ? [4, -14] : [3 + 10 * out, -12 + (k % 2) * 2];
      rig.bh = kick ? [-4, -14] : [1, -11];
      rig.wa = 0;
      rig.wa2 = 0.1;
      rig.lean = 2;
      rig.jab = kick ? out > 0.3 : out > 0.4;
      rig.expr = 'shout';
      return rig;
    }
    case 'spiralOrb': {
      // Both hands cup the growing orb at the side, then shove it forward.
      const charge = seg(tt, 0, 0.38);
      const push = easeOut(seg(tt, 0.38, 0.46));
      rig.fh = mixPt([2, -13], [12, -13], push);
      rig.bh = mixPt([0, -11], [10, -11], push);
      rig.wa = -0.5;
      rig.wa2 = -0.3;
      rig.charge = tt < 0.38 ? charge : 0;
      rig.legs = tt < 0.38 ? 'wide' : 'lunge';
      rig.lean = tt < 0.38 ? -1 : 3;
      rig.jab = tt >= 0.4 && tt < 0.64;
      rig.expr = tt < 0.38 ? 'focus' : 'shout';
      return rig;
    }
    case 'kiBeam': {
      // Cupped palms drawn back to the hip, then thrust forward and held while the beam pours out.
      const charge = seg(tt, 0, 0.4);
      const fire = easeOut(seg(tt, 0.4, 0.48));
      rig.fh = mixPt([-5, -10], [12, -12], fire);
      rig.bh = mixPt([-6, -11], [11, -11], fire);
      rig.charge = tt < 0.4 ? charge : 0;
      rig.fistScale = tt < 0.4 ? 1 + charge * 0.4 : 1.4;
      rig.legs = tt < 0.4 ? 'crouch' : 'wide';
      rig.lean = tt < 0.4 ? -2 : 1;
      rig.dy = tt < 0.4 ? 1 : 0;
      rig.expr = tt < 0.4 ? 'focus' : 'shout';
      return rig;
    }
    case 'flowingDance': {
      // One unbroken, wave-shaped blade path.
      const a = -0.4 + Math.sin(tt * Math.PI * 4) * 1.7;
      const prev = -0.4 + Math.sin((tt - 0.05) * Math.PI * 4) * 1.7;
      rig.wa = a;
      rig.fh = [6 + 3 * Math.cos(a), -13 + 4 * Math.sin(a)];
      rig.smear = { from: prev, to: a, alpha: Math.sin(Math.PI * tt) };
      rig.legs = Math.floor(tt * 4) % 2 === 0 ? 'lunge' : 'air';
      rig.lean = 2;
      rig.expr = 'shout';
      break;
    }
    case 'tripleTornado': {
      // Three blades out, spinning faster and faster as the hero lifts off.
      const a = -Math.PI / 2 + tt * tt * Math.PI * 8;
      rig.wa = a;
      rig.fh = [1 + 8 * Math.cos(a), -13 + 5 * Math.sin(a)];
      rig.bh = [-1 - 8 * Math.cos(a), -13 - 5 * Math.sin(a)];
      rig.wa2 = a + Math.PI;
      rig.smear = { from: 0, to: Math.PI * 2, alpha: 0.5 * Math.min(1, tt * 2), full: true };
      rig.backView = Math.cos(a) < -0.35;
      rig.legs = tt < 0.3 ? 'wide' : 'air';
      rig.expr = 'shout';
      return rig;
    }
    case 'grappleSpin': {
      // Hooked to the boss: body whirls with both blades straight out.
      const a = tt * Math.PI * 6;
      rig.wa = a;
      rig.wa2 = a + Math.PI;
      rig.fh = [1 + 7 * Math.cos(a), -14 + 4 * Math.sin(a)];
      rig.bh = [1 - 7 * Math.cos(a), -14 - 4 * Math.sin(a)];
      rig.smear = { from: 0, to: Math.PI * 2, alpha: 0.2 + 0.3 * Math.sin(Math.PI * tt), full: true };
      rig.backView = Math.floor(tt * 6) % 2 === 1;
      rig.legs = 'air';
      rig.lean = 1;
      rig.expr = 'focus';
      return rig;
    }
    case 'hollowOrb': {
      // Raised hand gathers red + blue, the finger snaps forward to release the violet sphere.
      const charge = seg(tt, 0, 0.5);
      const fire = easeOut(seg(tt, 0.5, 0.58));
      rig.fh = mixPt([4, -19], [12, -14], fire);
      rig.bh = [-3, -10];
      rig.charge = tt < 0.5 ? charge : 0;
      rig.legs = 'wide';
      rig.lean = tt < 0.5 ? 0 : 1;
      rig.jab = tt >= 0.52 && tt < 0.7;
      rig.expr = tt < 0.5 ? 'calm' : 'focus';
      return rig;
    }
    case 'earthSpikes': {
      // Clap, then both palms slap the floor; leap once the spears launch the boss.
      if (tt < 0.26) {
        const k = easeIn(seg(tt, 0, 0.26));
        rig.fh = mixPt([7, -14], [3, -14], k);
        rig.bh = mixPt([-3, -14], [2, -14], k);
        rig.legs = 'stand';
        rig.expr = 'focus';
      } else if (tt < 0.62) {
        rig.fh = [8, -3];
        rig.bh = [5, -3];
        rig.legs = 'crouch';
        rig.dy = 2;
        rig.lean = 3;
        rig.expr = 'shout';
        rig.charge = 0.6;
      } else {
        rig.fh = [7, -18];
        rig.bh = [-3, -16];
        rig.legs = 'air';
        rig.expr = 'shout';
      }
      rig.wa = rig.fh[1] > -6 ? 1.2 : -1.2;
      return rig;
    }
    case 'tiaraDisc': {
      // Wind up behind the head, fling the disc, catch it on the way back.
      if (tt < 0.3) {
        rig.fh = mixPt([6, -11], [-2, -21], easeOut(seg(tt, 0, 0.3)));
        rig.wa = -2.2;
        rig.legs = 'wide';
        rig.lean = -1;
        rig.expr = 'focus';
      } else if (tt < 0.78) {
        rig.fh = mixPt([-2, -21], [12, -13], easeOut(seg(tt, 0.3, 0.4)));
        rig.wa = -0.3;
        rig.legs = 'lunge';
        rig.lean = 2;
        rig.jab = tt < 0.45;
        rig.expr = 'shout';
      } else {
        rig.fh = [8, -17];
        rig.wa = -1.1;
        rig.legs = 'stand';
        rig.expr = 'calm';
      }
      break;
    }
    case 'flameTiger':
      // Blade low behind, flames gathering, then a rising cut the tiger leaps out of.
      swing(rig, tt, { a0: 2.7, a1: -1.95, h0: [-2, -8], h1: [6, -25], s0: 0.3, s1: 0.44, prepA: 2.2 });
      rig.legs = tt < 0.3 ? 'crouch' : 'air';
      rig.dy = tt < 0.3 ? 2 : 0;
      rig.lean = tt < 0.3 ? 1 : 2;
      rig.ext = 1.15;
      rig.charge = tt < 0.3 ? seg(tt, 0, 0.3) * 0.8 : 0;
      break;
    case 'godspeedBlink': {
      // A different strike from each blink spot: claw, knee, back-turned claw, kick.
      const n = 4;
      const sub = tt * n;
      const k = Math.min(n - 1, Math.floor(sub));
      const out = Math.sin(Math.PI * Math.min(1, (sub - k) / 0.55));
      rig.legs = (['lunge', 'kick', 'air', 'kickHigh'] as const)[k];
      rig.fh = k % 2 === 0 ? [3 + 11 * out, -13 + k] : [4, -14];
      rig.bh = [-3, -12];
      rig.backView = k === 2 && out < 0.4;
      rig.lean = 3;
      rig.fistScale = 1.2 + 0.4 * out;
      rig.jab = out > 0.4;
      rig.expr = 'focus';
      return rig;
    }
    case 'chidoriLance': {
      // Hand held low and back, crackling; then the arm drives straight through.
      const charge = seg(tt, 0, 0.36);
      const stab = easeOut(seg(tt, 0.36, 0.46));
      const back = seg(tt, 0.82, 1);
      rig.fh = mixPt(mixPt([-4, -7], [14, -12], stab), [6, -11], back);
      rig.bh = tt < 0.36 ? [-3, -9] : [-5, -13];
      rig.wa = 2.9; // straight blade kept sheathed-back while the hand does the work
      rig.charge = tt < 0.36 ? charge : 0;
      rig.fistScale = 1.3;
      rig.legs = tt < 0.36 ? 'crouch' : 'lunge';
      rig.dy = tt < 0.36 ? 1 : 0;
      rig.lean = tt < 0.36 ? 1 : 4;
      rig.jab = stab > 0.5 && back < 0.5;
      rig.expr = tt < 0.36 ? 'focus' : 'shout';
      return rig;
    }
    case 'seriousPunch': {
      // Bored face, slow pull back... one punch.
      const pull = easeOut(seg(tt, 0, 0.44));
      const hit = easeOut(seg(tt, 0.46, 0.52));
      rig.fh = tt < 0.46 ? mixPt([6, -13], [-6, -13], pull) : mixPt([-6, -13], [15, -13], hit);
      rig.bh = [2, -12];
      rig.fistScale = tt < 0.46 ? 1.2 : 1 + 1.6 * hit * (1 - seg(tt, 0.8, 1));
      rig.legs = tt < 0.46 ? 'wide' : 'lunge';
      rig.lean = tt < 0.46 ? -1 : 3;
      rig.jab = tt >= 0.48 && tt < 0.75;
      rig.expr = tt < 0.44 ? 'calm' : 'focus';
      return rig;
    }
    case 'glacierWall':
      // Right foot stamps, palm slams the floor, glacier erupts; jump onto it.
      if (tt < 0.62) {
        rig.fh = tt < 0.3 ? mixPt([6, -13], [4, -20], easeOut(seg(tt, 0, 0.3))) : [9, -3];
        rig.bh = [-4, -12];
        rig.legs = tt < 0.3 ? 'wide' : 'crouch';
        rig.dy = tt < 0.3 ? 0 : 2;
        rig.lean = tt < 0.3 ? -1 : 3;
        rig.charge = tt < 0.3 ? seg(tt, 0, 0.3) : 0.5;
        rig.expr = tt < 0.3 ? 'focus' : 'shout';
      } else {
        rig.fh = [7, -18];
        rig.bh = [-3, -16];
        rig.legs = 'air';
        rig.expr = 'shout';
      }
      return rig;
    case 'meteorFist': {
      // Both fists, faster and faster, at every height: the punch rain.
      const n = 8;
      const sub = tt * tt * n * 1.6;
      const k = Math.floor(sub);
      const out = Math.sin(Math.PI * (sub - k));
      const y = -16 + ((k * 7) % 6);
      if (k % 2 === 0) { rig.fh = [3 + 11 * out, y]; rig.bh = [-1, -12]; } else { rig.bh = [2 + 10 * out, y + 1]; rig.fh = [2, -12]; }
      rig.fistScale = 1.3 + 0.3 * out;
      rig.legs = 'wide';
      rig.lean = 2;
      rig.jab = out > 0.3;
      rig.charge = tt < 0.15 ? 0.6 : 0;
      rig.expr = 'shout';
      return rig;
    }
    case 'shadowRise':
      // Palm pressed to the floor while shadows gather, then rise with them.
      if (tt < 0.42) {
        rig.fh = mixPt([6, -11], [9, -2], easeOut(seg(tt, 0, 0.2)));
        rig.bh = [-3, -10];
        rig.legs = 'crouch';
        rig.dy = 2;
        rig.lean = 3;
        rig.charge = seg(tt, 0, 0.42);
        rig.expr = 'focus';
      } else {
        rig.fh = [7, -20];
        rig.bh = [-2, -18];
        rig.legs = 'air';
        rig.expr = 'shout';
      }
      rig.wa = -1.6;
      rig.wa2 = -1.4;
      return rig;
    case 'plumBlossom': {
      // Six pinpoint thrusts at different heights, faster than the eye.
      const n = 6;
      const sub = tt * n;
      const k = Math.min(n - 1, Math.floor(sub));
      const out = Math.sin(Math.PI * Math.min(1, (sub - k) / 0.6));
      rig.fh = [3 + 11 * out, -16 + ((k * 5) % 7)];
      rig.wa = ((k % 3) - 1) * 0.15;
      rig.ext = 1.1;
      rig.legs = 'lunge';
      rig.lean = 2;
      rig.jab = out > 0.4;
      rig.expr = 'shout';
      return rig;
    }
    case 'cardStorm': {
      // Alternate-hand flicks, each one a card.
      const n = 4;
      const sub = tt * n;
      const k = Math.min(n - 1, Math.floor(sub));
      const out = easeOut(Math.min(1, (sub - k) / 0.5));
      const arm = mixPt([-2, -16], [12, -12], out);
      if (k % 2 === 0) { rig.fh = arm; rig.bh = [-2, -11]; } else { rig.bh = [arm[0] - 1, arm[1] + 1]; rig.fh = [3, -11]; }
      rig.legs = 'wide';
      rig.lean = 1;
      rig.jab = out > 0.5;
      rig.expr = 'focus';
      return rig;
    }
    case 'chainLash':
      // Whip the chain-blade low to high; the long reach hooks the boss.
      swing(rig, tt, { a0: 2.4, a1: -2.2, h0: [-4, -6], h1: [8, -24], s0: 0.28, s1: 0.44 });
      rig.ext = 1.45;
      rig.legs = tt < 0.28 ? 'crouch' : 'air';
      rig.dy = tt < 0.28 ? 2 : 0;
      rig.lean = tt < 0.28 ? -1 : 2;
      break;
    case 'giantPalm': {
      // Staff tucked back, slow breath, then the open palm drives forward.
      const pull = easeOut(seg(tt, 0, 0.4));
      const hit = easeOut(seg(tt, 0.46, 0.54));
      rig.bh = tt < 0.46 ? mixPt([3, -13], [-5, -14], pull) : mixPt([-5, -14], [14, -13], hit);
      rig.fh = [-2, -11];
      rig.wa = 2.6;
      rig.fistScale = 1 + 1.2 * hit;
      rig.legs = tt < 0.46 ? 'wide' : 'lunge';
      rig.lean = tt < 0.46 ? -1 : 3;
      rig.charge = tt < 0.46 ? pull * 0.8 : 0;
      rig.jab = tt >= 0.48 && tt < 0.8;
      rig.expr = tt < 0.46 ? 'calm' : 'shout';
      return rig;
    }
    case 'rocketPunch': {
      // Arm locks out and the gauntlet fires; the body recoils.
      const aim = easeOut(seg(tt, 0, 0.3));
      const fire = seg(tt, 0.42, 0.5);
      rig.fh = mixPt([6, -13], [15, -12], aim);
      rig.bh = [-2, -12];
      rig.fistScale = 1.4 + 0.5 * fire * (1 - seg(tt, 0.85, 1));
      rig.legs = 'wide';
      rig.lean = tt < 0.42 ? 1 : -2;
      rig.charge = tt < 0.42 ? aim * 0.6 : 0;
      rig.jab = tt >= 0.42 && tt < 0.8;
      rig.expr = 'focus';
      return rig;
    }
    case 'dragonCoil':
      // Blade low behind, the dragon gathers, then a rising spiral cut.
      swing(rig, tt, { a0: 2.5, a1: -1.9, h0: [-3, -7], h1: [6, -25], s0: 0.3, s1: 0.46, prepA: 2.1 });
      rig.legs = tt < 0.3 ? 'crouch' : 'air';
      rig.dy = tt < 0.3 ? 2 : 0;
      rig.lean = tt < 0.3 ? 1 : 2;
      rig.ext = 1.2;
      rig.charge = tt < 0.3 ? seg(tt, 0, 0.3) : 0;
      break;
    case 'chronoSlash':
      // Time stops: a still, sheathed stance... then the cut is already over.
      if (tt < 0.56) {
        rig.fh = [2, -10];
        rig.wa = 2.8;
        rig.legs = 'wide';
        rig.lean = 0;
        rig.charge = seg(tt, 0, 0.56) * 0.7;
        rig.expr = 'calm';
        return rig;
      }
      swing(rig, tt, { a0: -2.4, a1: 1.2, h0: [-4, -15], h1: [11, -9], s0: 0.56, s1: 0.62, prepA: 2.8 });
      rig.legs = 'lunge';
      rig.lean = 3;
      break;
    case 'finisher': {
      const charge = seg(tt, 0, 0.45);
      rig.charge = charge;
      if (fist) {
        rig.fh = tt < 0.45 ? mixPt([6, -13], [-6, -12], easeOut(charge)) : mixPt([-6, -12], [14, -12], easeOut(seg(tt, 0.45, 0.56)));
        rig.fistScale = 1 + 1.2 * charge;
        rig.legs = tt < 0.45 ? 'crouch' : 'lunge';
        rig.lean = tt < 0.45 ? -2 : 3;
        rig.jab = tt >= 0.45;
        rig.expr = tt < 0.45 ? 'focus' : 'shout';
      } else if (pole || weapon === 'buster') {
        rig.fh = tt < 0.45 ? mixPt([6, -11], [-5, -12], easeOut(charge)) : mixPt([-5, -12], [13, -12], easeOut(seg(tt, 0.45, 0.55)));
        rig.wa = 0;
        rig.ext = 1 + 0.7 * charge;
        rig.legs = tt < 0.45 ? 'wide' : 'lunge';
        rig.lean = tt < 0.45 ? -2 : 3;
        rig.jab = tt >= 0.45;
        rig.expr = tt < 0.45 ? 'focus' : 'shout';
      } else {
        swing(rig, tt, { a0: -1.6, a1: 1.25, h0: [0, -23], h1: [10, -8], s0: 0.45, s1: 0.58 });
        rig.ext = 1 + 0.6 * charge;
        rig.legs = tt < 0.45 ? 'crouch' : 'lunge';
        rig.lean = tt < 0.45 ? 0 : 3;
      }
      break;
    }
    default:
      break;
  }
  if (isDual(weapon) && move !== 'spinSlash' && move !== 'drillSpin' && move !== 'flowingDance') {
    rig.bh = [rig.fh[0] - 3, rig.fh[1] + 3];
    rig.wa2 = rig.wa + 0.45;
  }
  return rig;
}

// ---------------------------------------------------------------- drawing primitives

type Ctx = CanvasRenderingContext2D;

function px(c: Ctx, color: string, x: number, y: number, w = 1, h = 1) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

/** Pixel line stamped with a w x w square brush (crisp at any angle). */
function line(c: Ctx, color: string, x0: number, y0: number, x1: number, y1: number, w = 1) {
  c.fillStyle = color;
  const bw = Math.max(1, Math.round(w));
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
  const off = Math.floor(bw / 2);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + (dx * i) / steps) - off;
    const y = Math.round(y0 + (dy * i) / steps) - off;
    c.fillRect(x, y, bw, bw);
  }
}

function outlinedLine(c: Ctx, color: string, x0: number, y0: number, x1: number, y1: number, w: number) {
  const bw = Math.max(1, Math.round(w));
  line(c, DARK, x0, y0, x1, y1, bw + 2);
  line(c, color, x0, y0, x1, y1, bw);
}

function box(c: Ctx, color: string, x: number, y: number, w: number, h: number) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.max(1, Math.round(w));
  const rh = Math.max(1, Math.round(h));
  px(c, DARK, rx - 1, ry - 1, rw + 2, rh + 2);
  px(c, color, rx, ry, rw, rh);
}

let offscreen: HTMLCanvasElement | null = null;
function getOffscreen(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!offscreen) {
    offscreen = document.createElement('canvas');
    offscreen.width = 64;
    offscreen.height = 48;
  }
  return offscreen;
}

let rimLayer: HTMLCanvasElement | null = null;

/** The sprite's shape filled with one color, in a reused 64x48 canvas. */
function silhouette(source: HTMLCanvasElement, color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  rimLayer ??= Object.assign(document.createElement('canvas'), { width: 64, height: 48 });
  const c = rimLayer.getContext('2d');
  if (!c) return null;
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, 64, 48);
  c.drawImage(source, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, 64, 48);
  return rimLayer;
}

// ---------------------------------------------------------------- body parts

function drawLegs(c: Ctx, L: WarriorLook, legs: Legs, rx: number, ry: number) {
  const pants = L.coatDark;
  const leg = (x: number, y: number, w: number, h: number) => box(c, pants, x, y, w, h);
  const boot = (x: number, y: number, w: number, h: number) => {
    box(c, L.boots, x, y, w, h);
    px(c, L.bootsLight, x, y, Math.max(1, w - 2), 1);
  };
  switch (legs) {
    case 'run1':
      leg(rx - 6, ry - 6, 3, 3); boot(rx - 8, ry - 3, 4, 2);
      leg(rx + 2, ry - 7, 3, 3); boot(rx + 3, ry - 5, 5, 2);
      break;
    case 'run2':
      leg(rx - 3, ry - 6, 3, 4); boot(rx - 4, ry - 2, 4, 2);
      leg(rx + 3, ry - 6, 3, 4); boot(rx + 3, ry - 2, 5, 2);
      break;
    case 'lunge':
      leg(rx - 7, ry - 5, 4, 3); boot(rx - 9, ry - 3, 3, 3);
      leg(rx + 3, ry - 6, 3, 4); boot(rx + 3, ry - 2, 6, 2);
      break;
    case 'crouch':
      leg(rx - 5, ry - 4, 4, 2); boot(rx - 6, ry - 2, 5, 2);
      leg(rx + 1, ry - 4, 4, 2); boot(rx + 1, ry - 2, 6, 2);
      break;
    case 'air':
      leg(rx - 4, ry - 6, 3, 3); boot(rx - 5, ry - 4, 4, 2);
      leg(rx + 1, ry - 8, 4, 3); boot(rx + 3, ry - 6, 4, 2);
      break;
    case 'kick':
      leg(rx - 3, ry - 6, 3, 4); boot(rx - 4, ry - 2, 4, 2);
      leg(rx + 1, ry - 10, 10, 3); boot(rx + 10, ry - 11, 4, 4);
      px(c, '#ffffff', rx + 13, ry - 11, 1, 4);
      break;
    case 'kickHigh':
      leg(rx - 3, ry - 6, 3, 4); boot(rx - 4, ry - 2, 4, 2);
      outlinedLine(c, pants, rx + 2, ry - 9, rx + 9, ry - 16, 3);
      boot(rx + 9, ry - 19, 4, 4);
      px(c, '#ffffff', rx + 12, ry - 19, 1, 4);
      break;
    case 'wide':
      leg(rx - 6, ry - 6, 3, 4); boot(rx - 7, ry - 2, 4, 2);
      leg(rx + 3, ry - 6, 3, 4); boot(rx + 3, ry - 2, 5, 2);
      break;
    default:
      leg(rx - 4, ry - 6, 3, 4); boot(rx - 5, ry - 2, 4, 2);
      leg(rx + 1, ry - 6, 3, 4); boot(rx + 1, ry - 2, 5, 2);
      break;
  }
}

function drawCape(c: Ctx, L: WarriorLook, rx: number, ry: number, ux: number, wind: number, frame: number) {
  if (!L.cape) return;
  const cols = 7 + Math.round(wind * 4);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < cols; i++) {
      const x = rx - 4 + ux - i;
      const top = ry - 15 + Math.floor(i * (0.35 - wind * 0.3));
      const len = Math.max(3, Math.round(9 + i * 0.3 - wind * i * 0.6));
      const wave = Math.round(Math.sin(frame * 1.7 + i * 0.9) * (0.6 + wind));
      if (pass === 0) px(c, DARK, x - 1, top - 1 + wave, 3, len + 2);
      else px(c, i === cols - 1 || i % 3 === 2 ? (L.capeLight ?? L.cape) : L.cape, x, top + wave, 1, len);
    }
  }
}

function drawTorso(c: Ctx, L: WarriorLook, rx: number, ry: number, ux: number, form: number, aura: string, backView: boolean) {
  const x = rx - 5 + ux;
  box(c, L.coat, x, ry - 15, 10, 9);
  px(c, L.coatLight, x + 1, ry - 14, 3, 7);
  if (!backView) {
    px(c, L.armor, x + 1, ry - 15, 8, 3);
    px(c, L.armorLight, x + 2, ry - 15, 5, 1);
    if (form >= 2) px(c, aura, x + 5, ry - 13, 1, 5); // energy seam
  }
  if (L.pattern === 'checker') {
    for (let yy = 0; yy < 9; yy += 2) {
      for (let xx = (yy / 2) % 2 === 0 ? 0 : 2; xx < 10; xx += 4) px(c, L.coatLight, x + xx, ry - 15 + yy, 2, 2);
    }
    if (!backView) px(c, L.armor, x + 4, ry - 15, 3, 7); // dark uniform under the open haori
  }
  px(c, L.belt, x, ry - 8, 10, 2);
  px(c, '#fde047', x + 5, ry - 8, 2, 2);
  if (L.gear === 'bow' && !backView) {
    px(c, '#dc2626', x + 3, ry - 15, 5, 2);
    px(c, '#dc2626', x + 5, ry - 13, 1, 2);
    px(c, '#fde047', x + 5, ry - 15, 1, 1);
  } else if (L.gear === 'canisters') {
    box(c, '#94a3b8', x - 3, ry - 10, 3, 5);
    px(c, '#e2e8f0', x - 3, ry - 10, 1, 4);
  }
  // coat tails
  px(c, DARK, x - 2, ry - 8, 4, 5);
  px(c, L.coatLight, x - 1, ry - 7, 2, 3);
}

function drawArm(c: Ctx, L: WarriorLook, sx: number, sy: number, hand: Pt, scale = 1, flame = false) {
  outlinedLine(c, L.coat, sx, sy, hand[0], hand[1], 2);
  const s = Math.round(2 * scale) + (scale > 1.05 ? 1 : 0);
  const hx = Math.round(hand[0] - s / 2);
  const hy = Math.round(hand[1] - s / 2);
  box(c, L.glove, hx, hy, s, s);
  px(c, '#ffffff', hx, hy, 1, 1);
  if (flame) {
    px(c, '#f97316', hx - 1, hy - 2, s + 2, 2);
    px(c, '#fde047', hx, hy - 3, Math.max(1, s - 1), 2);
  }
}

function drawPauldron(c: Ctx, L: WarriorLook, sx: number, sy: number) {
  box(c, L.armor, sx - 2, sy - 2, 5, 3);
  px(c, L.armorLight, sx - 1, sy - 2, 3, 1);
}

function drawHead(
  c: Ctx,
  L: WarriorLook,
  hx: number,
  hy: number,
  expr: Expr,
  form: number,
  backView: boolean,
  frame: number,
  glowEyes = false,
) {
  // Back-of-head hair that sits behind the outline
  if (L.hairStyle === 'long') {
    box(c, L.hair, hx - 2, hy + 6, 5, 11);
    px(c, L.hairLight, hx - 1, hy + 7, 1, 8);
  } else if (L.hairStyle === 'ponytail') {
    const sw = Math.round(Math.sin(frame * 1.3));
    box(c, L.hair, hx - 4, hy + 3 + sw, 5, 3);
    box(c, L.hair, hx - 6, hy + 5 + sw, 4, 7);
    px(c, L.hairLight, hx - 5, hy + 6 + sw, 1, 5);
  } else if (L.hairStyle === 'braid') {
    const sw = Math.round(Math.sin(frame * 1.3));
    for (let k = 0; k < 4; k++) box(c, k % 2 ? L.hairLight : L.hair, hx - 2 - k + sw, hy + 8 + k * 3, 3, 3);
  } else if (L.hairStyle === 'twinTails') {
    const sw = Math.round(Math.sin(frame * 1.3));
    box(c, L.hair, hx - 5, hy + 4 + sw, 5, 14);
    px(c, L.hairLight, hx - 4, hy + 5 + sw, 1, 11);
    box(c, L.hair, hx + 13, hy + 9 - sw, 4, 11);
  } else if (L.hairStyle === 'topknot') {
    box(c, L.hair, hx + 4, hy - 4, 5, 4);
    px(c, L.hairLight, hx + 5, hy - 4, 2, 1);
    px(c, '#22d3ee', hx + 4, hy - 1, 5, 1);
  }

  // Head silhouette (rounded by double outline)
  px(c, DARK, hx + 1, hy - 1, 14, 16);
  px(c, DARK, hx - 1, hy + 1, 18, 12);
  px(c, L.hair, hx, hy, 16, 14);
  px(c, L.hair, hx + 1, hy - 0, 14, 1);

  if (backView) {
    px(c, L.hairLight, hx + 3, hy + 2, 8, 2);
    px(c, L.hairLight, hx + 2, hy + 4, 2, 6);
  } else {
    // Face
    px(c, L.skin, hx + 5, hy + 5, 10, 8);
    px(c, L.skin, hx + 6, hy + 13, 8, 1);
    px(c, L.skin, hx + 4, hy + 8, 1, 2); // ear
    // Bangs
    for (let x = hx + 5; x < hx + 15; x++) {
      px(c, L.hair, x, hy + 5, 1, (x - hx) % 3 === 0 ? 2 : 1);
    }
    px(c, L.hair, hx + 14, hy + 5, 2, 4); // side lock
    px(c, L.hairLight, hx + 3, hy + 1, 8, 1);
    px(c, L.hairLight, hx + 2, hy + 2, 2, 3);

    // Eyes (3/4 view facing right)
    const lit = form === 4 || glowEyes;
    const eye = lit ? L.aura : L.eye;
    const eyes: Pt[] = [[hx + 11, hy + 7], [hx + 6, hy + 7]];
    for (const [ex, ey] of eyes) {
      if (expr === 'hurt') {
        px(c, DARK, ex, ey, 1, 1); px(c, DARK, ex + 1, ey + 1, 1, 1); px(c, DARK, ex, ey + 2, 1, 1);
      } else if (expr === 'shout') {
        px(c, DARK, ex, ey + 1, 2, 2);
        px(c, eye, ex + 1, ey + 1, 1, 1);
        px(c, DARK, ex - 1, ey - 1, 2, 1);
        px(c, DARK, ex + 1, ey, 2, 1);
      } else {
        px(c, DARK, ex, ey, 2, 3);
        px(c, eye, ex, ey + 1, 2, 2);
        px(c, '#ffffff', ex, ey, 1, 1);
        if (expr === 'focus') px(c, DARK, ex - 1, ey - 1, 3, 1);
      }
    }
    if (lit && expr !== 'hurt') {
      px(c, L.aura, hx + 13, hy + 7, 3, 1); // glowing eye trail
    }
    // Mouth
    if (expr === 'shout') {
      px(c, DARK, hx + 11, hy + 10, 3, 2);
      px(c, '#ef4444', hx + 12, hy + 11, 1, 1);
    } else if (expr === 'hurt') {
      px(c, DARK, hx + 10, hy + 11, 4, 1);
    } else {
      px(c, '#9a3412', hx + 12, hy + 11, 2, 1);
      px(c, '#f9a8d4', hx + 13, hy + 9, 2, 1);
    }
    if (L.marks === 'whiskers') {
      for (const yy of [9, 11]) { px(c, '#7c2d12', hx + 5, hy + yy, 2, 1); px(c, '#7c2d12', hx + 14, hy + yy, 1, 1); }
    } else if (L.marks === 'foreheadScar') {
      px(c, '#b91c1c', hx + 6, hy + 5, 2, 1);
      px(c, '#b91c1c', hx + 7, hy + 6, 1, 1);
    } else if (L.marks === 'eyeScar') {
      px(c, '#9f1239', hx + 6, hy + 5, 1, 6);
    } else if (L.marks === 'burnScar') {
      c.save();
      c.globalAlpha = 0.55;
      px(c, '#b91c1c', hx + 5, hy + 5, 3, 5);
      c.restore();
    }
    if (L.gear === 'earrings') px(c, '#facc15', hx + 4, hy + 11, 1, 2);
  }

  // Hair style top
  switch (L.hairStyle) {
    case 'spiky':
      for (const [sx, sy, w, h] of [[hx + 1, hy - 3, 3, 3], [hx + 5, hy - 4, 3, 4], [hx + 9, hy - 3, 3, 3], [hx - 3, hy + 1, 3, 3], [hx - 2, hy + 5, 2, 3]] as const) {
        px(c, DARK, sx - 1, sy - 1, w + 2, h + 1);
        px(c, L.hair, sx, sy, w, h + 1);
      }
      px(c, L.hairLight, hx + 6, hy - 3, 1, 3);
      break;
    case 'mane':
      px(c, DARK, hx - 4, hy - 3, 22, 6);
      px(c, L.hair, hx - 3, hy - 2, 20, 5);
      px(c, L.hairLight, hx - 1, hy - 2, 14, 1);
      px(c, DARK, hx - 5, hy + 3, 5, 10);
      px(c, L.hair, hx - 4, hy + 3, 4, 9);
      break;
    case 'wild':
      for (const [sx, sy, w, h] of [[hx - 1, hy - 5, 4, 5], [hx + 4, hy - 7, 4, 7], [hx + 9, hy - 6, 4, 6], [hx + 13, hy - 3, 3, 4], [hx - 4, hy - 1, 4, 4], [hx - 5, hy + 4, 4, 4]] as const) {
        px(c, DARK, sx - 1, sy - 1, w + 2, h + 1);
        px(c, L.hair, sx, sy, w, h + 1);
      }
      px(c, L.hairLight, hx + 5, hy - 6, 1, 5);
      px(c, L.hairLight, hx + 10, hy - 5, 1, 4);
      break;
    case 'braid':
    case 'twinTails':
      px(c, DARK, hx + 1, hy - 2, 14, 2);
      px(c, L.hair, hx + 2, hy - 1, 12, 2);
      if (L.hairStyle === 'twinTails') {
        // odango buns
        box(c, L.hair, hx - 1, hy - 4, 5, 4);
        box(c, L.hair, hx + 11, hy - 4, 5, 4);
        px(c, L.hairLight, hx, hy - 4, 2, 1);
      } else {
        px(c, L.hair, hx + 7, hy - 4, 2, 3); // ahoge
        px(c, DARK, hx + 8, hy - 5, 2, 1);
      }
      break;
    case 'split':
      // Back half recolored (behind the face, which starts at hx + 5).
      px(c, L.hairLight, hx, hy, 5, 13);
      px(c, L.hairLight, hx + 5, hy, 3, 5);
      break;
    case 'messy':
      px(c, L.hair, hx + 2, hy - 2, 3, 2);
      px(c, L.hair, hx + 8, hy - 2, 4, 2);
      px(c, DARK, hx + 2, hy - 3, 3, 1);
      px(c, DARK, hx + 8, hy - 3, 4, 1);
      break;
    default:
      break;
  }

  // Headgear
  switch (L.headgear) {
    case 'strawHat':
      px(c, DARK, hx - 3, hy + 1, 22, 4);
      px(c, '#eab308', hx - 2, hy + 2, 20, 2);
      px(c, DARK, hx + 1, hy - 4, 14, 6);
      px(c, '#facc15', hx + 2, hy - 3, 12, 4);
      px(c, '#dc2626', hx + 2, hy, 12, 1);
      px(c, '#fef08a', hx + 3, hy - 3, 6, 1);
      break;
    case 'skullMask':
      if (!backView) {
        px(c, '#f8fafc', hx + 9, hy + 5, 7, 7);
        px(c, DARK, hx + 11, hy + 7, 3, 2);
        px(c, '#facc15', hx + 12, hy + 7, 1, 1);
        px(c, '#dc2626', hx + 10, hy + 5, 5, 1);
        px(c, DARK, hx + 11, hy + 11, 1, 1); px(c, DARK, hx + 13, hy + 11, 1, 1);
      }
      break;
    case 'kasa':
      px(c, DARK, hx - 4, hy, 24, 3);
      px(c, '#ca8a04', hx - 3, hy, 22, 2);
      px(c, DARK, hx + 1, hy - 3, 14, 4);
      px(c, '#ca8a04', hx + 2, hy - 2, 12, 2);
      px(c, '#fde047', hx + 5, hy - 3, 6, 1);
      break;
    case 'hood':
      px(c, DARK, hx - 2, hy - 2, 20, 8);
      px(c, L.coat, hx - 1, hy - 1, 18, 6);
      px(c, L.coatLight, hx + 1, hy - 1, 10, 1);
      px(c, DARK, hx + 4, hy - 4, 7, 3);
      px(c, L.coat, hx + 5, hy - 3, 5, 2);
      px(c, DARK, hx - 2, hy + 4, 4, 9);
      px(c, L.coat, hx - 1, hy + 4, 3, 8);
      if (!backView) px(c, 'rgba(9,11,18,0.45)', hx + 5, hy + 5, 10, 2);
      break;
    case 'wingHelm':
      px(c, DARK, hx, hy - 2, 16, 5);
      px(c, '#e2e8f0', hx + 1, hy - 1, 14, 3);
      px(c, '#5eead4', hx + 7, hy - 1, 2, 2);
      px(c, '#ffffff', hx - 3, hy - 4, 4, 2); px(c, '#ffffff', hx - 5, hy - 6, 3, 2);
      px(c, '#ffffff', hx + 14, hy - 4, 3, 2); px(c, '#ffffff', hx + 16, hy - 6, 2, 2);
      break;
    case 'crestHelm':
      px(c, DARK, hx - 1, hy - 3, 18, 6);
      px(c, '#f59e0b', hx, hy - 2, 16, 4);
      px(c, '#fde047', hx + 1, hy - 2, 10, 1);
      px(c, '#fde047', hx + 12, hy - 5, 2, 3); px(c, '#fde047', hx + 14, hy - 7, 2, 2);
      px(c, '#22d3ee', hx + 7, hy - 1, 2, 2);
      if (!backView) {
        px(c, '#a855f7', hx + 8, hy + 7, 8, 2);
        px(c, '#ffffff', hx + 12, hy + 7, 2, 1);
      }
      break;
    case 'zHelm':
      px(c, DARK, hx - 1, hy - 2, 18, 6);
      px(c, '#dc2626', hx, hy - 1, 16, 4);
      px(c, '#f87171', hx + 1, hy - 1, 9, 1);
      px(c, DARK, hx + 11, hy - 5, 5, 4); px(c, '#dc2626', hx + 12, hy - 4, 3, 3);
      px(c, '#22d3ee', hx + 7, hy, 3, 2);
      break;
    case 'plateBand':
      px(c, '#1e3a8a', hx, hy + 3, 16, 2);
      px(c, '#1e3a8a', hx - 3, hy + 3 + (frame % 2), 4, 2);
      if (!backView) {
        box(c, '#cbd5e1', hx + 7, hy + 2, 6, 3);
        px(c, '#475569', hx + 9, hy + 3, 2, 1);
      }
      break;
    case 'blindfold':
      if (!backView) px(c, '#0b0e16', hx + 4, hy + 6, 12, 3);
      px(c, '#0b0e16', hx, hy + 6, 4, 2);
      break;
    case 'tiara':
      if (!backView) {
        px(c, '#facc15', hx + 5, hy + 3, 10, 1);
        px(c, '#facc15', hx + 9, hy + 2, 2, 1);
        px(c, '#dc2626', hx + 9, hy + 3, 2, 1);
      }
      break;
    case 'horns':
      px(c, DARK, hx + 1, hy - 4, 3, 5); px(c, '#e7e5e4', hx + 2, hy - 3, 1, 4);
      px(c, DARK, hx + 12, hy - 4, 3, 5); px(c, '#e7e5e4', hx + 13, hy - 3, 1, 4);
      px(c, '#e7e5e4', hx + 1, hy - 5, 1, 1); px(c, '#e7e5e4', hx + 15, hy - 5, 1, 1);
      break;
    case 'crown':
      px(c, DARK, hx + 3, hy - 3, 11, 4);
      px(c, '#facc15', hx + 4, hy - 2, 9, 2);
      px(c, '#facc15', hx + 4, hy - 4, 1, 2); px(c, '#facc15', hx + 8, hy - 5, 1, 3); px(c, '#facc15', hx + 12, hy - 4, 1, 2);
      px(c, '#16a34a', hx + 8, hy - 1, 1, 1);
      break;
    case 'topHat':
      px(c, DARK, hx - 1, hy + 1, 18, 2);
      px(c, DARK, hx + 3, hy - 7, 10, 9);
      px(c, '#111827', hx + 4, hy - 6, 8, 7);
      px(c, '#dc2626', hx + 4, hy - 1, 8, 1);
      break;
    case 'headband':
      px(c, '#e2e8f0', hx + 1, hy + 4, 15, 1);
      px(c, '#e2e8f0', hx - 3, hy + 4 + (frame % 2), 4, 1);
      px(c, '#e2e8f0', hx - 5, hy + 5, 3, 1);
      break;
    default:
      break;
  }

  if (form === 4) {
    const bob = frame % 2;
    px(c, '#fde047', hx + 3, hy - 7 - bob, 10, 1);
    px(c, '#fef9c3', hx + 5, hy - 8 - bob, 6, 1);
    px(c, '#fde047', hx + 2, hy - 6 - bob, 1, 1);
    px(c, '#fde047', hx + 13, hy - 6 - bob, 1, 1);
  }
}

/**
 * Extra parts an evolved form brings. 'back' parts sit behind the body (anchored at the feet, rx/ry); 'front' parts
 * are anchored at the head (hx/hy). Pixels only, no filters.
 */
function drawFormParts(c: Ctx, parts: readonly FormPart[], layer: 'back' | 'front', L: WarriorLook, ax: number, ay: number, frame: number) {
  const f = frame % 6;
  for (const part of parts) {
    if (layer === 'back' && part === 'shadowArmy') {
      // Two ranks of shadow soldiers standing behind the hero, eyes lit.
      for (const [dx, dy, h] of [[-12, 0, 12], [-19, -2, 10], [-7, -5, 9]] as const) {
        const x = ax + dx;
        const y = ay + dy;
        px(c, '#12002e', x, y - h, 5, h);
        px(c, '#12002e', x + 1, y - h - 4, 3, 4);
        px(c, L.capeLight ?? L.aura, x, y - h + 3, 1, 1);
        px(c, L.aura, x + 1 + (f % 2), y - h - 3, 1, 1);
        px(c, L.aura, x + 3, y - h - 3, 1, 1);
      }
    } else if (layer === 'back' && part === 'orbs') {
      // Six Paths spheres orbiting behind the shoulders.
      for (let k = 0; k < 3; k++) {
        const a = frame * 0.55 + k * 2.09;
        const x = Math.round(ax - 3 + Math.cos(a) * 12);
        const y = Math.round(ay - 22 + Math.sin(a) * 6);
        box(c, DARK, x - 1, y - 1, 5, 5);
        px(c, k % 2 ? '#ffffff' : L.aura, x, y, 3, 3);
      }
    } else if (layer === 'front' && part === 'hairFlame') {
      // Hair burning upward off the crown.
      for (let k = 0; k < 6; k++) {
        const h = 3 + ((frame + k * 2) % 3) * 2;
        px(c, k % 2 ? '#ffffff' : L.aura, ax + 2 + k * 2, ay - h, 2, h);
      }
    } else if (layer === 'front' && part === 'steam') {
      // Gear Second steam / Gear Fifth clouds rising off the body.
      for (let k = 0; k < 5; k++) {
        const rise = (frame * 2 + k * 3) % 14;
        px(c, k % 2 ? '#ffffff' : L.aura, ax - 4 + k * 4, ay + 8 - rise, 2, 2);
      }
    } else if (layer === 'front' && part === 'halo') {
      px(c, L.aura, ax + 3, ay - 5, 10, 1);
      px(c, '#ffffff', ax + 5, ay - 6, 6, 1);
      px(c, L.aura, ax + 2, ay - 4, 1, 1);
      px(c, L.aura, ax + 13, ay - 4, 1, 1);
    }
  }
}

function drawSmear(
  c: Ctx,
  L: WarriorLook,
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  smear: NonNullable<Rig['smear']>,
  light: string,
) {
  const from = smear.full ? 0 : smear.from;
  const to = smear.full ? Math.PI * 2 : smear.to;
  const span = to - from;
  const steps = Math.max(2, Math.ceil(Math.abs(span) / 0.07));
  c.save();
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const a = from + span * k;
    const alpha = smear.alpha * (smear.full ? 0.75 : 0.15 + 0.85 * k);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    c.globalAlpha = alpha * 0.55;
    line(c, L.blade, cx + ca * r0, cy + sa * r0, cx + ca * (r1 - 1), cy + sa * (r1 - 1), 1);
    c.globalAlpha = alpha;
    px(c, light, cx + ca * r1, cy + sa * r1, 2, 2);
    px(c, '#ffffff', cx + ca * (r1 - 1), cy + sa * (r1 - 1), 1, 1);
  }
  c.restore();
}

function drawWeapon(
  c: Ctx,
  L: WarriorLook,
  kind: WeaponKind,
  hand: Pt,
  angle: number,
  ext: number,
  form: number,
  colors?: readonly [string, string, string],
) {
  const [hxp, hyp] = hand;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const nx = -dy;
  const ny = dx;
  const blade = colors?.[0] ?? L.blade;
  const bladeLight = colors?.[1] ?? L.bladeLight;
  const core = colors?.[2] ?? L.bladeCore;
  const len = WEAPON_LEN[kind] * ext;
  const glow = form >= 2 || ext > 1.15 || kind === 'zsaber';

  if (kind === 'lance' || kind === 'spear') {
    outlinedLine(c, L.hilt, hxp - dx * 6, hyp - dy * 6, hxp + dx * len, hyp + dy * len, 1);
    const tx = hxp + dx * len;
    const ty = hyp + dy * len;
    for (let i = 0; i < 6; i++) {
      const w = Math.max(1, Math.round((6 - i) * 0.7));
      line(c, i === 0 ? DARK : blade, tx + dx * i - nx * w, ty + dy * i - ny * w, tx + dx * i + nx * w, ty + dy * i + ny * w, 1);
    }
    line(c, core, tx, ty, tx + dx * 5, ty + dy * 5, 1);
    px(c, L.guard, tx - dx * 3 + nx * 2, ty - dy * 3 + ny * 2, 2, 2);
    if (glow) {
      c.save();
      c.globalAlpha = 0.45;
      line(c, bladeLight, hxp, hyp, tx + dx * 6, ty + dy * 6, 3);
      c.restore();
      line(c, core, hxp + dx * 4, hyp + dy * 4, tx, ty, 1);
    }
    return;
  }

  if (kind === 'scythe') {
    outlinedLine(c, '#475569', hxp - dx * 7, hyp - dy * 7, hxp + dx * len, hyp + dy * len, 1);
    const tx = hxp + dx * len;
    const ty = hyp + dy * len;
    const pts: Pt[] = [];
    for (let k = 0; k <= 11; k++) pts.push([tx + nx * k - dx * (k * k * 0.07), ty + ny * k - dy * (k * k * 0.07)]);
    for (let i = 1; i < pts.length; i++) line(c, DARK, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 4);
    for (let i = 1; i < pts.length; i++) line(c, blade, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2);
    for (let i = 1; i < pts.length; i++) line(c, bladeLight, pts[i - 1][0] - dx, pts[i - 1][1] - dy, pts[i][0] - dx, pts[i][1] - dy, 1);
    px(c, core, pts[11][0], pts[11][1], 1, 1);
    return;
  }

  if (kind === 'pincer' || kind === 'battleaxe') {
    outlinedLine(c, L.hilt, hxp - dx * 4, hyp - dy * 4, hxp + dx * len, hyp + dy * len, 2);
    const tx = hxp + dx * len;
    const ty = hyp + dy * len;
    const spread = kind === 'battleaxe' ? 7 : 5;
    for (const side of [-1, 1]) {
      outlinedLine(c, blade, tx, ty, tx + nx * spread * side - dx * 3, ty + ny * spread * side - dy * 3, 2);
      px(c, bladeLight, tx + nx * spread * side, ty + ny * spread * side, 2, 2);
    }
    return;
  }

  if (isHandWeapon(kind)) return;

  if (kind === 'staff') {
    // Long pole held near the middle, gold caps on both ends.
    const bx = hxp - dx * len * 0.45;
    const by = hyp - dy * len * 0.45;
    const tx = hxp + dx * len;
    const ty = hyp + dy * len;
    outlinedLine(c, L.blade, bx, by, tx, ty, 2);
    line(c, L.bladeLight, bx - nx, by - ny, tx - nx, ty - ny, 1);
    px(c, L.guard, tx - 1, ty - 1, 3, 3);
    px(c, L.guard, bx - 1, by - 1, 3, 3);
    if (glow) px(c, '#ffffff', tx, ty, 1, 1);
    return;
  }

  if (kind === 'mic' || kind === 'brush' || kind === 'vine' || kind === 'ladle' || kind === 'book' || kind === 'talisman' || kind === 'blueprint' || kind === 'throwingstar' || kind === 'hoe' || kind === 'chainsaw') {
    outlinedLine(c, L.hilt, hxp - dx * 2, hyp - dy * 2, hxp + dx * len, hyp + dy * len, 1);
    const tx = Math.round(hxp + dx * len);
    const ty = Math.round(hyp + dy * len);
    if (kind === 'blueprint') {
      box(c, bladeLight, tx - 4, ty - 2, 8, 5);
      px(c, blade, tx - 2, ty, 5, 1);
    } else if (kind === 'throwingstar') {
      for (let i = -2; i <= 2; i++) line(c, blade, tx - i * 2, ty - 4, tx + i * 2, ty + 4, 1);
    } else if (kind === 'hoe') {
      outlinedLine(c, blade, tx - 4, ty - 4, tx + 4, ty + 4, 2);
    } else if (kind === 'chainsaw') {
      outlinedLine(c, blade, hxp, hyp, tx, ty, 4);
      for (let i = 2; i < len; i += 3) px(c, bladeLight, hxp + dx * i, hyp + dy * i, 2, 2);
    } else if (kind === 'book') {
      box(c, blade, tx - 3, ty - 2, 7, 5);
      px(c, bladeLight, tx, ty - 2, 1, 5);
    } else if (kind === 'talisman') {
      box(c, bladeLight, tx - 2, ty - 3, 4, 7);
      px(c, blade, tx - 1, ty - 1, 2, 3);
    } else if (kind === 'mic' || kind === 'ladle') {
      px(c, DARK, tx - 2, ty - 2, 5, 5);
      px(c, blade, tx - 1, ty - 1, 3, 3);
      px(c, bladeLight, tx - 1, ty - 1, 1, 1);
    } else {
      // Ink-soaked brush tip.
      line(c, DARK, tx, ty, tx + dx * 4, ty + dy * 4, 3);
      line(c, core, tx + dx * 3, ty + dy * 3, tx + dx * 5, ty + dy * 5, 1);
    }
    if (glow) px(c, '#ffffff', tx - 2, ty - 3, 1, 1);
    return;
  }

  if (kind === 'fan') {
    // Open war fan: ribs spread from the hand.
    for (let i = -3; i <= 3; i++) {
      const a = angle + i * 0.2;
      line(c, i % 2 ? blade : bladeLight, hxp, hyp, hxp + Math.cos(a) * len, hyp + Math.sin(a) * len, 1);
    }
    for (let i = -3; i < 3; i++) {
      const a0 = angle + i * 0.2;
      const a1 = a0 + 0.2;
      line(c, DARK, hxp + Math.cos(a0) * len, hyp + Math.sin(a0) * len, hxp + Math.cos(a1) * len, hyp + Math.sin(a1) * len, 1);
    }
    if (glow) px(c, core, hxp + dx * len - 1, hyp + dy * len - 1, 2, 2);
    return;
  }

  if (kind === 'wand') {
    outlinedLine(c, L.hilt, hxp - dx * 2, hyp - dy * 2, hxp + dx * len, hyp + dy * len, 1);
    const tx = Math.round(hxp + dx * len);
    const ty = Math.round(hyp + dy * len);
    // crescent head with a gem
    px(c, DARK, tx - 3, ty - 3, 6, 6);
    px(c, L.guard, tx - 2, ty - 2, 4, 4);
    px(c, DARK, tx, ty - 2, 2, 3);
    px(c, blade, tx - 1, ty - 1, 1, 2);
    if (glow) px(c, '#ffffff', tx - 2, ty - 3, 1, 1);
    return;
  }

  if (kind === 'buster') {
    outlinedLine(c, L.armor, hxp - dx * 2, hyp - dy * 2, hxp + dx * 5, hyp + dy * 5, 4);
    line(c, L.armorLight, hxp - dx * 2 - nx, hyp - dy * 2 - ny, hxp + dx * 4 - nx, hyp + dy * 4 - ny, 1);
    px(c, ext > 1.1 ? '#fde047' : '#22d3ee', hxp + dx * 6 - 1, hyp + dy * 6 - 1, 2, 2);
    return;
  }

  const w = kind === 'cleaver' || kind === 'demonblade' ? 4
    : kind === 'greatsword' || kind === 'zsaber' || kind === 'dragonblade' ? 3
    : kind === 'kunai' || kind === 'odm' || kind === 'dagger' || kind === 'rapier' || kind === 'jian' ? 1 : 2;
  // Hilt + guard
  line(c, DARK, hxp - dx * 4, hyp - dy * 4, hxp, hyp, 3);
  line(c, L.hilt, hxp - dx * 3, hyp - dy * 3, hxp, hyp, 1);
  outlinedLine(c, L.guard, hxp + dx - nx * 2, hyp + dy - ny * 2, hxp + dx + nx * 2, hyp + dy + ny * 2, 1);
  const bx0 = hxp + dx * 2;
  const by0 = hyp + dy * 2;
  const bx1 = hxp + dx * len;
  const by1 = hyp + dy * len;
  if (glow) {
    c.save();
    c.globalAlpha = 0.4;
    line(c, bladeLight, bx0, by0, bx1 + dx, by1 + dy, w + 3);
    c.restore();
  }
  line(c, DARK, bx0, by0, bx1, by1, w + 2);
  line(c, blade, bx0, by0, bx1, by1, w);
  line(c, bladeLight, bx0 - nx * Math.floor(w / 2), by0 - ny * Math.floor(w / 2), bx1 - nx * Math.floor(w / 2), by1 - ny * Math.floor(w / 2), 1);
  if (glow || kind === 'twin' || kind === 'katana' || kind === 'nichirin' || kind === 'chokuto' || kind === 'flamekatana') line(c, core, bx0 + dx * 2, by0 + dy * 2, bx1 - dx, by1 - dy, 1);
  if (kind === 'flamekatana') {
    // flame licks along the edge
    for (const k of [0.35, 0.6, 0.85]) px(c, form >= 1 ? '#fde047' : '#f97316', bx0 + (bx1 - bx0) * k + nx * 2, by0 + (by1 - by0) * k + ny * 2 - 1, 1, 2);
  }
  if (kind === 'cleaver') px(c, bladeLight, bx1 - dx * 3 + nx, by1 - dy * 3 + ny, 2, 2);
  if (kind === 'chainblade') {
    // Chain links trailing from the pommel.
    for (let i = 1; i <= 4; i++) px(c, i % 2 ? '#cbd5e1' : '#64748b', hxp - dx * (4 + i * 2) + (i % 2), hyp - dy * (4 + i * 2) + 2 + (i % 2), 2, 1);
  }
  if (kind === 'dragonblade' && form >= 1) {
    for (const k of [0.3, 0.55, 0.8]) px(c, '#16a34a', bx0 + (bx1 - bx0) * k - nx * 2, by0 + (by1 - by0) * k - ny * 2, 1, 1);
  }
  if (kind === 'demonblade') {
    for (const k of [0.4, 0.7]) px(c, '#ef4444', bx0 + (bx1 - bx0) * k + nx * 3, by0 + (by1 - by0) * k + ny * 3, 1, 2);
  }
  if (kind === 'rapier' || kind === 'jian') outlinedLine(c, L.guard, hxp - nx * 3, hyp - ny * 3, hxp + nx * 3, hyp + ny * 3, 1);
  if (kind === 'nodachi' && form >= 1) {
    // crackling sparks along the edge
    const k = 0.3 + ((Math.round(hxp * 7 + hyp * 3) % 5) / 10);
    px(c, '#fde047', bx0 + (bx1 - bx0) * k + nx * 2, by0 + (by1 - by0) * k + ny * 2, 1, 2);
  }
}

function drawDefeated(c: Ctx, L: WarriorLook, rx: number, ry: number) {
  box(c, L.coat, rx - 10, ry - 6, 13, 5);
  box(c, L.coatDark, rx - 15, ry - 5, 6, 3);
  box(c, L.boots, rx - 17, ry - 5, 3, 3);
  px(c, DARK, rx + 2, ry - 11, 12, 11);
  px(c, L.hair, rx + 3, ry - 10, 10, 9);
  px(c, L.skin, rx + 5, ry - 6, 7, 5);
  px(c, DARK, rx + 6, ry - 5, 1, 1); px(c, DARK, rx + 7, ry - 4, 1, 1); px(c, DARK, rx + 6, ry - 3, 1, 1);
  px(c, DARK, rx + 10, ry - 5, 1, 1); px(c, DARK, rx + 9, ry - 4, 1, 1); px(c, DARK, rx + 10, ry - 3, 1, 1);
  line(c, L.blade, rx + 14, ry - 1, rx + 26, ry - 1, 1);
}

// ---------------------------------------------------------------- public API

export interface DrawWarriorOptions {
  warriorId?: WarriorArchetypeId;
  form: number;
  pose: ChibiCombatPose;
  move?: HeroMove | null;
  moveT?: number;
  /** 0..1 backflip after the combo; rotates the whole sprite once. */
  flip?: number;
  frame?: number;
  /** Continuous clock (ms) for flicker; falls back to frame. */
  time?: number;
  look?: ChibiLookOverride;
  /** Eyes lit in the aura color (always on for form 4; on for any warrior during an ultimate). */
  glowEyes?: boolean;
}

function resolveLook(warriorId: WarriorArchetypeId | undefined, override?: ChibiLookOverride): WarriorLook {
  const base = warriorId ? applyLookFix(warriorId, LOOKS[warriorId] ?? DEFAULT_LOOK) : DEFAULT_LOOK;
  if (warriorId || !override) return base;
  return { ...base, ...Object.fromEntries(Object.entries(override).filter(([, v]) => Boolean(v))) } as WarriorLook;
}

const ROOT_X = 22;
const GROUND_Y = 44;

export interface HeroRigPoints {
  /** Front hand, sprite-canvas pixels (64x48). */
  hand: Pt;
  /** Back/left hand, sprite-canvas pixels (64x48). */
  handL: Pt;
  /** Anchor for Form 4 companion critter on 64x48 sprite canvas. */
  companionAnchor: Pt;
  /** Front weapon tip (= hand for fists). */
  tip: Pt;
  /** True while a swing smear is active: the VFX layer draws a blade trail. */
  swinging: boolean;
  jab: boolean;
  charge: number;
}

/** Where the blade is this frame, so the VFX canvas can draw trails that follow the real weapon. */
export function getHeroRigPoints(opts: DrawWarriorOptions): HeroRigPoints {
  const weapon: WeaponKind = opts.warriorId ? WARRIOR_WEAPON[opts.warriorId] ?? 'sword' : 'sword';
  const forgeBp = opts.warriorId ? HERO_WEAPON_FORGE[opts.warriorId] : undefined;
  const frame = Math.abs(Math.trunc(opts.frame ?? 0));
  const rig = computeRig(opts.pose, opts.move, opts.moveT ?? 0, weapon, frame);
  const rx = ROOT_X + rig.dx;
  const ry = GROUND_Y + rig.dy;
  const hand: Pt = [rx + rig.fh[0], ry + rig.fh[1]];
  const handL: Pt = [rx + rig.bh[0], ry + rig.bh[1]];
  const len = isHandWeapon(weapon)
    ? 2 * rig.fistScale
    : (forgeBp?.length ?? WEAPON_LEN[weapon]) * rig.ext + (weapon === 'lance' ? 5 : 0);
  return {
    hand,
    handL,
    companionAnchor: [6, 6],
    tip: [hand[0] + Math.cos(rig.wa) * len, hand[1] + Math.sin(rig.wa) * len],
    swinging: Boolean(rig.smear && rig.smear.alpha > 0.3) || opts.move === 'spinSlash' || opts.move === 'grappleSpin' || opts.move === 'tripleTornado',
    jab: rig.jab,
    charge: rig.charge,
  };
}

/** Draws an articulated chibi warrior on a 64x48 canvas. */
export function drawWarriorChibi(ctx: CanvasRenderingContext2D, opts: DrawWarriorOptions): void {
  const form = Math.max(0, Math.min(4, Math.trunc(opts.form)));
  const FL = formLookFor(opts.warriorId, form);
  const { weaponPalette, parts, scale: formScale, noWings, weapon: weaponMod, ...lookOverride } = FL ?? {};
  const L: WarriorLook = { ...resolveLook(opts.warriorId, opts.look), ...lookOverride };
  const weapon: WeaponKind = opts.warriorId ? WARRIOR_WEAPON[opts.warriorId] ?? 'sword' : 'sword';
  const forgeBp = opts.warriorId ? HERO_WEAPON_FORGE[opts.warriorId] : undefined;
  const frame = Math.abs(Math.trunc(opts.frame ?? 0));
  const time = opts.time ?? frame * 90;
  const flick = Math.floor(time / 70);
  const rig = computeRig(opts.pose, opts.move, opts.moveT ?? 0, weapon, frame);

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 48);

  const rx = ROOT_X + rig.dx;
  const ry = GROUND_Y + rig.dy;
  const airborne = rig.legs === 'air' || rig.legs === 'kickHigh' || opts.move === 'aerialRave' || opts.move === 'heelDrop' || opts.move === 'grappleSpin';
  const hands = isHandWeapon(weapon);

  const off = getOffscreen();
  const c = off?.getContext('2d') ?? ctx;
  if (off) {
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, 64, 48);
  }

  if (opts.pose === 'defeated') {
    drawDefeated(c, L, rx, ry);
  } else {
    const ux = Math.round(rig.lean * 0.6);
    const headX = rx - 8 + rig.lean;
    const headY = ry - 30 + (rig.legs === 'crouch' ? 1 : 0);
    const sF: Pt = [rx + SHOULDER_F[0] + ux, ry + SHOULDER_F[1]];
    const sB: Pt = [rx - 3 + ux, ry - 15];
    const fh: Pt = forgeBp?.archetype === 'flame_kick_gear' && opts.pose === 'idle'
      ? [rx - 1, ry - 10]
      : [rx + rig.fh[0], ry + rig.fh[1]];
    const bh: Pt = forgeBp?.archetype === 'flame_kick_gear' && opts.pose === 'idle'
      ? [rx - 4, ry - 10]
      : [rx + rig.bh[0], ry + rig.bh[1]];
    const wind = opts.pose === 'dash' ? 1 : airborne ? 0.6 : opts.move ? 0.35 : 0;

    // Legendary wings behind everything
    if (form === 4 && !noWings) {
      const flap = frame % 2;
      for (let k = 0; k < 5; k++) {
        const col = k % 2 === 0 ? L.aura : '#ffffff';
        line(c, DARK, rx - 3 + ux, ry - 17, rx - 13 - k, ry - 27 + k * 3 + flap, 3);
        line(c, col, rx - 3 + ux, ry - 17, rx - 13 - k, ry - 27 + k * 3 + flap, 1);
      }
    }

    if (parts) drawFormParts(c, parts, 'back', L, rx, ry, frame);
    drawCape(c, L, rx, ry, ux, wind, frame);

    // Back weapon + back arm
    if (!forgeBp && isDual(weapon)) drawWeapon(c, L, weapon === 'buster' ? 'zsaber' : weapon, bh, rig.wa2, Math.min(rig.ext, 1.2), form, L.blade2);
    drawArm(c, L, sB[0], sB[1], bh, hands ? 1.2 : 1);

    drawLegs(c, L, rig.legs, rx, ry);
    drawTorso(c, L, rx, ry, ux, form, L.aura, rig.backView);
    // An evolved form brings its own crown and wings (as parts); the generic ★4 ones step aside but keep the lit eyes.
    drawHead(c, L, headX, headY, rig.expr, noWings ? Math.min(form, 3) : form, rig.backView, frame, opts.glowEyes || (noWings && form === 4));
    if (parts) drawFormParts(c, parts, 'front', L, headX, headY, frame);

    // Smear behind the front arm so the blade reads on top of it
    if (rig.smear && !hands) {
      const r1 = (forgeBp?.length ?? WEAPON_LEN[weapon]) * rig.ext + 6;
      drawSmear(c, L, sF[0], sF[1], Math.max(4, r1 * 0.45), r1, rig.smear, L.bladeLight);
    }

    if (form >= 2) drawPauldron(c, L, sF[0], sF[1]);
    const fistFlame = weapon === 'fist' && forgeBp?.archetype !== 'flame_kick_gear' && (rig.fistScale > 1.1 || form >= 1);
    drawArm(c, L, sF[0], sF[1], fh, hands ? Math.max(1.2, rig.fistScale) : 1, fistFlame && flick % 2 === 0);
    if (forgeBp && opts.warriorId) {
      drawForgedWeapon(c, {
        warriorId: opts.warriorId,
        hand: fh,
        backHand: bh,
        angle: rig.wa,
        angle2: rig.wa2,
        ext: rig.ext,
        form,
        frame,
        time,
        pose: opts.pose,
        move: opts.move,
        legs: rig.legs,
        rx,
        ry,
        headX,
        headY,
        backView: rig.backView,
        fistScale: rig.fistScale,
        charge: rig.charge,
        jab: rig.jab,
        palette: weaponPalette,
        mod: killed('glow') ? undefined : weaponMod,
      });
    } else {
      drawWeapon(c, L, weapon, fh, rig.wa, rig.ext, form);
      if (weapon === 'triple' && !rig.backView && opts.pose !== 'hit') {
        // Third sword clenched in the teeth.
        const mx = headX + 12;
        const my = headY + 11;
        line(c, DARK, mx - 2, my, mx + 9, my - 1, 3);
        line(c, '#e2e8f0', mx, my, mx + 9, my - 1, 1);
        px(c, '#111827', mx - 3, my - 1, 3, 2);
      }
    }
    const glowCol = PALM_GLOW[weapon];
    if (glowCol && (rig.charge > 0.05 || rig.fistScale > 1.25 || rig.jab)) {
      // Glowing energy in the palms: ki, cursed energy, lightning, ice, star light.
      const r = Math.round(2 + Math.max(rig.charge * 3, rig.fistScale > 1.25 ? 2 : 1));
      c.save();
      c.globalAlpha = 0.45;
      px(c, glowCol, fh[0] - r - 1, fh[1] - r - 1, r * 2 + 3, r * 2 + 3);
      // Half-cold half-hot: the back hand burns.
      if (weapon === 'frostfire') px(c, '#f97316', bh[0] - r, bh[1] - r, r * 2 + 1, r * 2 + 1);
      c.restore();
      px(c, '#ffffff', fh[0] - 1, fh[1] - 1, 3, 3);
      if (weapon === 'claw') {
        // three claw tips
        for (const oy of [-2, 0, 2]) px(c, '#e0f2fe', fh[0] + 2, fh[1] + oy, 3, 1);
      }
    }
    if ((weapon === 'fist' || weapon === 'glove') && forgeBp?.archetype !== 'flame_kick_gear' && rig.fistScale > 1.25) {
      // Giant flaming energy fist (haki-style) for heavy punches.
      const s = Math.round(3 * rig.fistScale);
      const gx = Math.round(fh[0] - 1);
      const gy = Math.round(fh[1] - s / 2);
      c.save();
      c.globalAlpha = 0.5;
      px(c, '#fde047', gx - 2, gy - 2, s + 4, s + 4);
      c.restore();
      box(c, weapon === 'glove' ? '#dc2626' : form >= 3 ? '#1e1b24' : '#f97316', gx, gy, s, s);
      px(c, '#fde047', gx + 1, gy + 1, s - 2, 1);
      for (let k = 1; k < 4; k++) px(c, DARK, gx + s - 2, gy + Math.round((k * s) / 4), 2, 1);
      if (flick % 2 === 0) px(c, '#fef08a', gx - 3, gy + 1, 2, s - 2);
    }

    // Speed lines ahead of jabs / kicks
    if (rig.jab) {
      const [jx, jy] = rig.legs === 'kick' ? [rx + 14, ry - 10] : rig.legs === 'kickHigh' ? [rx + 13, ry - 18] : fh;
      c.save();
      c.globalAlpha = 0.85;
      for (const [oy, len] of [[-3, 6], [0, 9], [3, 5]] as const) px(c, '#ffffff', jx + 3, jy + oy, len, 1);
      c.restore();
    }

    // Charge sparkles around the hands during a finisher windup
    if (rig.charge > 0.05) {
      for (let k = 0; k < 4; k++) {
        const a = flick * 0.9 + (k * Math.PI) / 2;
        const r = 7 - rig.charge * 4;
        px(c, k % 2 ? '#ffffff' : L.aura, fh[0] + Math.cos(a) * r, fh[1] + Math.sin(a) * r, 1, 1);
      }
    }
  }

  // Hit flash: white silhouette
  if (off && opts.pose === 'hit' && frame % 2 === 0) {
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(255,255,255,0.65)';
    c.fillRect(0, 0, 64, 48);
    c.restore();
  }

  // Form 3+: flickering flame aura behind the body
  if (form >= 3 && opts.pose !== 'defeated') {
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const rise = (flick * 2 + k * 3) % 6;
      const fx = rx + Math.cos(a) * 12;
      const fy = ry - 16 + Math.sin(a) * 15 - rise;
      ctx.fillStyle = k % 3 === 0 ? '#ffffff' : L.aura;
      ctx.globalAlpha = 0.35 + (k % 2) * 0.25;
      ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2 + (k % 2));
    }
    ctx.globalAlpha = 1;
  }

  if (off) {
    ctx.save();
    if (formScale && formScale > 1) {
      // About the feet; nearest-neighbour (smoothing is off), capped to keep the head inside the 64x48 canvas.
      const k = Math.min(1.2, formScale);
      ctx.translate(rx, ry);
      ctx.scale(k, k);
      ctx.translate(-rx, -ry);
    }
    const flip = clamp01(opts.flip ?? 0);
    if (flip > 0 && flip < 1 && !killed('flip')) {
      ctx.translate(rx, ry - 15);
      ctx.rotate(-flip * Math.PI * 2);
      ctx.translate(-rx, -(ry - 15));
    }
    // A one-pixel rim of aura light around the transformed hero. Drawing the sprite's silhouette four times is far
    // cheaper than a canvas blur, which phones render in software.
    const rim = form >= 1 && !(flip > 0 && flip < 1) && !killed('glow') ? silhouette(off, L.aura) : null;
    if (rim) {
      ctx.globalAlpha = 0.35 + 0.12 * form;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) ctx.drawImage(rim, dx, dy);
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(off, 0, 0);
    ctx.restore();
  }

  if (opts.pose === 'stunned') {
    const a = (frame % 4) * 3;
    const b = ((frame + 2) % 4) * 3;
    px(ctx, '#fde047', rx - 6 + a, ry - 34, 3, 2);
    px(ctx, '#38bdf8', rx + 4 - b, ry - 33, 3, 2);
  }
}
