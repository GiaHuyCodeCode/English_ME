import type { TierSheet } from './tier-gear';
import { G } from './tier-gear-dsl';

// #37-#52: Ikki … Bell
export const TIER_GEAR_E: TierSheet = {
  // Ikki: Bronze Phoenix Cloth → fiery wings → God Cloth → Phoenix Rebirth
  phoenix_saint: G({ style: 'armor', main: '#c2410c', trim: '#fde68a', accent: '#fb923c', el: 'flame', unarmed: true },
    { headgear: 'tiara', gearColor: '#fde68a', kit: { armor: { kind: 'plate', color: '#c2410c', trim: '#fde68a' }, shoulders: { style: 'plate', color: '#9a3412', trim: '#fde68a' }, bracers: '#c2410c' } },
    { headgear: 'wingHelm', gearColor: '#fb923c', kit: { armor: { kind: 'plate', color: '#ea580c', trim: '#fde68a' }, shoulders: { style: 'flame', color: '#ea580c', trim: '#fde68a' } }, backEffect: 'wings-feather', backColor: '#fb923c', backColor2: '#fde047' },
    { headgear: 'wingHelm', gearColor: '#fde047', kit: { armor: { kind: 'full', color: '#dc2626', trim: '#fde047' }, shoulders: { style: 'flame', color: '#f97316', trim: '#fde047' }, cape: { style: 'cloak', color: '#7f1d1d', trim: '#fde047', len: 1.1 }, gauntlets: '#ea580c', glow: 0.6 }, backEffect: 'wings-feather', backColor: '#f97316', backColor2: '#fde047' },
    { headgear: 'wingHelm', gearColor: '#ffffff', kit: { armor: { kind: 'full', color: '#fef3c7', trim: '#f97316' }, shoulders: { style: 'flame', color: '#fb923c', trim: '#ffffff' }, cape: { style: 'twin', color: '#fed7aa', trim: '#f97316', len: 1.3 }, gauntlets: '#fb923c', emblem: { shape: 'flame', color: '#f97316' }, glow: 1 }, backEffect: 'flames', backColor: '#f97316', backColor2: '#fef08a' }),

  // Sukuna: vessel's plain robe → ten fingers, black-and-white kimono → cleave → Malevolent Shrine
  abyss_king: G({ style: 'robe', main: '#f8fafc', trim: '#111827', accent: '#dc2626', el: 'blood', unarmed: true },
    { weaponR: undefined, weaponL: undefined, expression: 'smirk', skin: '#f0c8b0', hairStyle: 'slicked', eyeColor: '#dc2626', eyeStyle: 'sharp', marks: 'sukunaMarks', kit: { tabard: ['#f8fafc', '#111827'], collar: { style: 'open', color: '#111827' }, sash: '#111827', bracers: '#111827' } },
    { weaponR: 'curse-claws', weaponL: 'curse-claws', expression: 'fierce', skin: '#f0c8b0', hairStyle: 'slicked', eyeColor: '#dc2626', eyeStyle: 'fourEyes', marks: 'sukunaMarks', kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#111827', len: 1.1 }, pattern: { kind: 'stripes', a: '#f8fafc', b: '#111827', on: 'cape' }, sash: '#111827', emblem: { shape: 'x', color: '#dc2626' } } },
    { weaponR: 'cleave-arcs', weaponL: 'cleave-arcs', expression: 'menace', skin: '#f0c8b0', hairStyle: 'slicked', eyeColor: '#ef4444', eyeStyle: 'fourEyes', marks: 'sukunaMarks', kit: { cape: { style: 'haori', color: '#111827', trim: '#dc2626', len: 1.2 }, pattern: { kind: 'flames', a: '#111827', b: '#dc2626', on: 'cape' }, shoulders: { style: 'spike', color: '#f8fafc', trim: '#dc2626' }, emblem: { shape: 'eye', color: '#dc2626' }, glow: 0.5 } },
    { weaponR: 'shrine-flame', weaponL: 'shrine-flame', expression: 'menace', headgear: 'curseHalfMask', backEffect: 'curse-gate', skin: '#ebd0c4', hairStyle: 'slicked', eyeColor: '#ef4444', eyeStyle: 'fourEyes', marks: 'sukunaMarks', kit: { cape: { style: 'haori', color: '#0b0e16', trim: '#ef4444', len: 1.35 }, pattern: { kind: 'flames', a: '#0b0e16', b: '#ef4444', on: 'cape' }, shoulders: { style: 'spike', color: '#f8fafc', trim: '#ef4444' }, armor: { kind: 'full', color: '#18181b', trim: '#ef4444' }, emblem: { shape: 'eye', color: '#ef4444' }, glow: 1 }, backColor: '#ef4444', backColor2: '#f8fafc' }),

  // Hashirama: Senju armour → Sage Mode (red markings) → Wood Golem → thousand hands
  sprout_guardian: G({ style: 'armor', main: '#991b1b', trim: '#1e3a8a', accent: '#7ddf64', el: 'leaf' },
    { expression: 'normal', kit: { armor: { kind: 'plate', color: '#991b1b', trim: '#1e3a8a' }, shoulders: { style: 'plate', color: '#7f1d1d', trim: '#e2e8f0' }, cape: { style: 'mantle', color: '#e2e8f0', trim: '#1e3a8a' }, bracers: '#1e3a8a', belt: '#e2e8f0' } },
    { eyeColor: '#f97316', marks: 'sageMarks', expression: 'fierce', kit: { armor: { kind: 'plate', color: '#7f1d1d', trim: '#1e3a8a' }, cape: { style: 'cloak', color: '#7f1d1d', trim: '#7ddf64', len: 1.05 }, shoulders: { style: 'plate', color: '#991b1b', trim: '#7ddf64' } } },
    { eyeColor: '#f97316', marks: 'sageMarks', expression: 'fierce', kit: { armor: { kind: 'full', color: '#78350f', trim: '#7ddf64' }, cape: { style: 'tattered', color: '#365314', trim: '#7ddf64', len: 1.15 }, shoulders: { style: 'flower', color: '#7ddf64', trim: '#fde047' }, glow: 0.4 }, backEffect: 'petals', backColor: '#7ddf64', backColor2: '#fde047' },
    { eyeColor: '#fde047', marks: 'sageMarks', expression: 'awakened', kit: { armor: { kind: 'full', color: '#365314', trim: '#bef264' }, cape: { style: 'tattered', color: '#14532d', trim: '#bef264', len: 1.35 }, shoulders: { style: 'flower', color: '#bef264', trim: '#fde047' }, emblem: { shape: 'spiral', color: '#bef264' }, glow: 0.8 }, backEffect: 'shadow-hands', backColor: '#65a30d', backColor2: '#d9f99d' }),

  // Sanji: black suit & curly brow → Raid Suit → Raid Suit awakened → Ifrit Jambe
  dumpling_chef: G({ style: 'casual', main: '#111827', trim: '#f8fafc', accent: '#fb923c', el: 'flame', unarmed: true },
    { hairStyle: 'eyeCover', marks: 'curlyBrow', expression: 'smirk', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#111827', '#f8fafc'], legguards: '#1f2937', belt: '#111827' } },
    { hairStyle: 'eyeCover', marks: 'curlyBrow', expression: 'smirk', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#111827', '#f8fafc'], legguards: '#fb923c', armor: { kind: 'light', color: '#111827', trim: '#fb923c' } } },
    { hairColor: '#facc15', hairStyle: 'eyeCover', marks: 'curlyBrow', expression: 'fierce', kit: { collar: { style: 'high', color: '#111827' }, armor: { kind: 'plate', color: '#0f172a', trim: '#38bdf8' }, shoulders: { style: 'plate', color: '#0f172a', trim: '#38bdf8' }, legguards: '#38bdf8', glow: 0.5 }, backEffect: 'wind-ring', backColor: '#38bdf8', backColor2: '#e0f2fe' },
    { hairColor: '#facc15', hairStyle: 'eyeCover', marks: 'curlyBrow', expression: 'fierce', kit: { collar: { style: 'high', color: '#111827' }, armor: { kind: 'full', color: '#7f1d1d', trim: '#fb923c' }, shoulders: { style: 'flame', color: '#ef4444', trim: '#fde047' }, legguards: '#ef4444', gauntlets: '#111827', glow: 1 }, backEffect: 'flames', backColor: '#ef4444', backColor2: '#fde047' }),

  // Noelle: Black Bulls cloak → Valkyrie armour → Sea Dragon → Saint Stage
  story_reader: G({ style: 'armor', main: '#1d4ed8', trim: '#f8fafc', accent: '#38bdf8', el: 'water' },
    { headgear: 'hairband', gearColor: '#1d4ed8', kit: { cape: { style: 'cloak', color: '#111827', trim: '#dc2626', len: 0.95 }, collar: { style: 'open', color: '#f8fafc' }, tabard: ['#1e3a8a', '#f8fafc'], skirt: '#1e3a8a' } },
    { headgear: 'circlet', gearColor: '#e0f2fe', kit: { armor: { kind: 'plate', color: '#bae6fd', trim: '#1d4ed8' }, shoulders: { style: 'plate', color: '#7dd3fc', trim: '#f8fafc' }, skirt: '#1d4ed8', cape: { style: 'twin', color: '#1d4ed8', trim: '#e0f2fe', len: 0.9 } } },
    { headgear: 'tiara', gearColor: '#e0f2fe', kit: { armor: { kind: 'full', color: '#e0f2fe', trim: '#1d4ed8' }, shoulders: { style: 'plate', color: '#bae6fd', trim: '#1d4ed8' }, skirt: '#2563eb', cape: { style: 'twin', color: '#1d4ed8', trim: '#e0f2fe', len: 1.2 }, gauntlets: '#bae6fd', glow: 0.5 }, backEffect: 'water-ring', backColor: '#38bdf8', backColor2: '#e0f2fe' },
    { headgear: 'tiara', gearColor: '#ffffff', kit: { armor: { kind: 'full', color: '#ffffff', trim: '#38bdf8' }, shoulders: { style: 'flower', color: '#bae6fd', trim: '#ffffff' }, skirt: '#38bdf8', cape: { style: 'twin', color: '#e0f2fe', trim: '#38bdf8', len: 1.35 }, gauntlets: '#ffffff', emblem: { shape: 'wave', color: '#38bdf8' }, glow: 0.9 }, backEffect: 'wings-feather', backColor: '#7dd3fc', backColor2: '#ffffff' }),

  // Miroku: wandering monk → Kazaana wind-tunnel hand wraps → Sutra barrier → absolute vacuum
  spirit_medium: G({ style: 'robe', main: '#5b21b6', trim: '#111827', accent: '#ffd166', el: 'holy' },
    { kit: { tabard: ['#5b21b6', '#111827'], collar: { style: 'open', color: '#e9d5ff' }, sash: '#111827', bracers: '#e2e8f0' } },
    { kit: { cape: { style: 'haori', color: '#5b21b6', trim: '#111827', len: 1 }, sash: '#facc15', gauntlets: '#e2e8f0', emblem: { shape: 'circle', color: '#facc15' } }, backEffect: 'orbs', backColor: '#facc15', backColor2: '#e9d5ff' },
    { kit: { cape: { style: 'haori', color: '#4c1d95', trim: '#facc15', len: 1.15 }, pattern: { kind: 'clouds', a: '#4c1d95', b: '#c4b5fd', on: 'cape' }, shoulders: { style: 'epaulette', color: '#facc15', trim: '#4c1d95' }, gauntlets: '#e2e8f0', glow: 0.4 }, backEffect: 'orbs', backColor: '#facc15', backColor2: '#c4b5fd' },
    { eyeColor: '#fde047', kit: { cape: { style: 'haori', color: '#2e1065', trim: '#fde047', len: 1.3 }, pattern: { kind: 'clouds', a: '#2e1065', b: '#a78bfa', on: 'cape' }, shoulders: { style: 'plate', color: '#fde047', trim: '#2e1065' }, gauntlets: '#fde047', emblem: { shape: 'spiral', color: '#fde047' }, glow: 0.9 }, backEffect: 'halo-double', backColor: '#fde047', backColor2: '#c4b5fd' }),

  // Yoruichi: black-cat shihakusho → orange jacket → Shunko (lightning armour) → Shunko Ultra
  electric_cat: G({ style: 'martial', main: '#7e22ce', trim: '#fb923c', accent: '#facc15', el: 'bolt', unarmed: true },
    { headgear: 'none', kit: { sash: '#fb923c', belt: '#fb923c', bracers: '#fb923c', collar: { style: 'open', color: '#fb923c' } } },
    { headgear: 'beastEars', gearColor: '#3b1c3b', kit: { sash: '#fb923c', belt: '#fb923c', bracers: '#fb923c', armor: { kind: 'light', color: '#3b1c3b', trim: '#fb923c' } } },
    { headgear: 'beastEars', gearColor: '#3b1c3b', kit: { armor: { kind: 'plate', color: '#3b1c3b', trim: '#facc15' }, shoulders: { style: 'spike', color: '#facc15', trim: '#ffffff' }, gauntlets: '#facc15', legguards: '#facc15', glow: 0.7 }, backEffect: 'bolts', backColor: '#facc15', backColor2: '#ffffff' },
    { headgear: 'beastEars', gearColor: '#facc15', kit: { armor: { kind: 'full', color: '#facc15', trim: '#7e22ce' }, shoulders: { style: 'spike', color: '#fde047', trim: '#ffffff' }, gauntlets: '#fde047', legguards: '#fde047', cape: { style: 'twin', color: '#fb923c', trim: '#facc15', len: 1.1 }, glow: 1 }, backEffect: 'bolts', backColor: '#fde047', backColor2: '#ffffff' }),

  // Lloyd: young lord's tunic → noble architect coat & blueprints → grand estate crest
  estate_engineer: G({ style: 'casual', main: '#0e7490', trim: '#fbbf24', accent: '#22d3ee', el: 'gear' },
    { kit: { collar: { style: 'open', color: '#fbbf24' }, tabard: ['#0e7490', '#fbbf24'], belt: '#78350f', bracers: '#78350f' } },
    { headgear: 'none', gearColor: '#fbbf24', kit: { collar: { style: 'open', color: '#fbbf24' }, tabard: ['#0e7490', '#fbbf24'], belt: '#78350f', armor: { kind: 'light', color: '#78350f', trim: '#fbbf24' }, bracers: '#78350f' }, backEffect: 'scrolls', backColor: '#f8fafc', backColor2: '#fbbf24' },
    { headgear: 'none', gearColor: '#fbbf24', kit: { cape: { style: 'mantle', color: '#0e7490', trim: '#fbbf24' }, shoulders: { style: 'epaulette', color: '#fbbf24', trim: '#0e7490' }, armor: { kind: 'plate', color: '#78350f', trim: '#fbbf24' } }, backEffect: 'books', backColor: '#22d3ee', backColor2: '#fbbf24' },
    { headgear: 'circlet', gearColor: '#fbbf24', kit: { cape: { style: 'cloak', color: '#155e75', trim: '#fbbf24', len: 1.25 }, shoulders: { style: 'epaulette', color: '#fbbf24', trim: '#155e75' }, armor: { kind: 'full', color: '#92400e', trim: '#fde68a' }, emblem: { shape: 'crest', color: '#fbbf24' }, glow: 0.8 }, backEffect: 'scrolls', backColor: '#fbbf24', backColor2: '#67e8f9' }),

  // Shino: hooded coat & dark shades → insect swarm → insect sphere → black-sky swarm
  insect_shifter: G({ style: 'ninja', main: '#365314', trim: '#a3e635', accent: '#d9f99d', el: 'poison' },
    { headgear: 'hood', gearColor: '#365314', kit: { collar: { style: 'high', color: '#1a2e05' }, armor: { kind: 'light', color: '#365314', trim: '#a3e635' }, bracers: '#1a2e05' } },
    { headgear: 'visor', gearColor: '#a3e635', kit: { collar: { style: 'high', color: '#1a2e05' }, armor: { kind: 'plate', color: '#365314', trim: '#a3e635' }, bracers: '#1a2e05' }, backEffect: 'butterflies', backColor: '#a3e635', backColor2: '#1a2e05' },
    { headgear: 'visor', gearColor: '#d9f99d', kit: { collar: { style: 'high', color: '#1a2e05' }, cape: { style: 'haori', color: '#365314', trim: '#d9f99d', len: 1.1 }, shoulders: { style: 'pad', color: '#365314', trim: '#d9f99d' } }, backEffect: 'butterflies', backColor: '#d9f99d', backColor2: '#365314' },
    { headgear: 'visor', gearColor: '#ffffff', kit: { collar: { style: 'high', color: '#0f1a02' }, cape: { style: 'haori', color: '#1a2e05', trim: '#d9f99d', len: 1.3 }, shoulders: { style: 'spike', color: '#365314', trim: '#d9f99d' }, armor: { kind: 'full', color: '#1a2e05', trim: '#d9f99d' }, emblem: { shape: 'eye', color: '#d9f99d' }, glow: 0.6 }, backEffect: 'butterflies', backColor: '#bef264', backColor2: '#0f1a02' }),

  // Aizen: captain's white haori & glasses → Kyoka Suigetsu → Hogyoku fusion → final form
  dream_swordsman: G({ style: 'robe', main: '#f8fafc', trim: '#a78bfa', accent: '#e9ffd6', el: 'orbit' },
    { expression: 'normal', kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#a78bfa', len: 1 }, tabard: ['#111827', '#a78bfa'], sash: '#a78bfa', belt: '#a78bfa' } },
    { hairStyle: 'slicked', eyeStyle: 'sharp', expression: 'smirk', kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#a78bfa', len: 1.1 }, tabard: ['#111827', '#a78bfa'], armor: { kind: 'light', color: '#111827', trim: '#a78bfa' }, sash: '#a78bfa' } },
    { hairColor: '#4c1d95', hairStyle: 'slicked', eyeColor: '#e9d5ff', eyeStyle: 'sharp', expression: 'smirk', kit: { cape: { style: 'haori', color: '#e9d5ff', trim: '#7c3aed', len: 1.2 }, armor: { kind: 'plate', color: '#312e81', trim: '#e9d5ff' }, shoulders: { style: 'spike', color: '#4c1d95', trim: '#e9d5ff' }, glow: 0.5 }, backEffect: 'butterflies', backColor: '#e9d5ff', backColor2: '#4c1d95' },
    { hairColor: '#1e1b4b', hairStyle: 'slicked', eyeColor: '#fde68a', eyeStyle: 'sharp', expression: 'menace', kit: { cape: { style: 'haori', color: '#ffffff', trim: '#8b5cf6', len: 1.35 }, armor: { kind: 'full', color: '#e9d5ff', trim: '#7c3aed' }, shoulders: { style: 'spike', color: '#ffffff', trim: '#8b5cf6' }, emblem: { shape: 'crest', color: '#8b5cf6' }, glow: 1 }, backEffect: 'halo-double', backColor: '#c4b5fd', backColor2: '#ffffff' }),

  // Kenpachi: ragged black uniform & eye-patch → captain's sleeveless haori → bells & reiatsu → Nozarashi
  saw_berserker: G({ style: 'armor', main: '#7f1d1d', trim: '#f8fafc', accent: '#ef4444', el: 'blood' },
    { headgear: 'eyepatch', gearColor: '#111827', marks: 'longEyeScar', eyeStyle: 'sharp', expression: 'menace', kit: { armor: { kind: 'light', color: '#111827', trim: '#7f1d1d' }, bracers: '#e2e8f0', belt: '#7f1d1d' } },
    { headgear: 'eyepatch', gearColor: '#111827', marks: 'longEyeScar', eyeStyle: 'sharp', expression: 'menace', kit: { cape: { style: 'cloak', color: '#f8fafc', trim: '#7f1d1d', len: 1.1 }, armor: { kind: 'light', color: '#111827', trim: '#7f1d1d' }, shoulders: { style: 'plate', color: '#f8fafc', trim: '#7f1d1d' } } },
    { headgear: 'none', eyeColor: '#fca5a5', marks: 'longEyeScar', eyeStyle: 'sharp', expression: 'menace', kit: { cape: { style: 'tattered', color: '#f8fafc', trim: '#dc2626', len: 1.2 }, armor: { kind: 'plate', color: '#7f1d1d', trim: '#fca5a5' }, shoulders: { style: 'spike', color: '#e2e8f0', trim: '#dc2626' }, glow: 0.5 } },
    { headgear: 'none', eyeColor: '#fecaca', marks: 'longEyeScar', eyeStyle: 'sharp', expression: 'menace', kit: { cape: { style: 'tattered', color: '#e2e8f0', trim: '#ef4444', len: 1.4 }, armor: { kind: 'full', color: '#450a0a', trim: '#ef4444' }, shoulders: { style: 'spike', color: '#e2e8f0', trim: '#ef4444' }, emblem: { shape: 'x', color: '#ef4444' }, glow: 1 }, backEffect: 'vasto-ring', backColor: '#ef4444' }),

  // Ippo: trainee gym shorts & red gloves → peek-a-boo gauntlets → Dempsey roll → champion belt
  boxer_ghost: G({ style: 'martial', main: '#dc2626', trim: '#f8fafc', accent: '#fbbf24', el: 'orbit', unarmed: true },
    { headgear: 'none', kit: { belt: '#f8fafc', gauntlets: '#dc2626', legguards: '#f8fafc', collar: { style: 'open', color: '#f8fafc' } } },
    { headgear: 'headband', gearColor: '#f8fafc', kit: { belt: '#fbbf24', gauntlets: '#dc2626', legguards: '#f8fafc', sash: '#f8fafc' } },
    { headgear: 'headband', gearColor: '#fbbf24', kit: { belt: '#fbbf24', gauntlets: '#b91c1c', legguards: '#fbbf24', cape: { style: 'mantle', color: '#dc2626', trim: '#fbbf24' }, glow: 0.4 }, backEffect: 'stars', backColor: '#fbbf24', backColor2: '#ffffff' },
    { headgear: 'laurel', gearColor: '#fbbf24', kit: { belt: '#fbbf24', gauntlets: '#fbbf24', legguards: '#fbbf24', cape: { style: 'cloak', color: '#dc2626', trim: '#fbbf24', len: 1.1 }, emblem: { shape: 'crest', color: '#fbbf24' }, shoulders: { style: 'epaulette', color: '#fbbf24', trim: '#dc2626' }, glow: 0.9 }, backEffect: 'sun-disc', backColor: '#fbbf24', backColor2: '#ffffff' }),

  // Thorkell: Jomsviking fur vest → mail & helm → berserker horns → London Bridge raider
  barbarian_survivor: G({ style: 'beast', main: '#78350f', trim: '#e7e5e4', accent: '#38bdf8', el: 'frost' },
    { headgear: 'headband', gearColor: '#78350f', kit: { collar: { style: 'fur', color: '#e7e5e4' }, shoulders: { style: 'fur', color: '#a8a29e', trim: '#e7e5e4' }, bracers: '#44403c' } },
    { headgear: 'hornHelm', gearColor: '#94a3b8', kit: { collar: { style: 'fur', color: '#e7e5e4' }, armor: { kind: 'plate', color: '#64748b', trim: '#e7e5e4' }, shoulders: { style: 'fur', color: '#a8a29e', trim: '#e7e5e4' }, bracers: '#44403c' } },
    { headgear: 'hornHelm', gearColor: '#cbd5e1', kit: { collar: { style: 'fur', color: '#ffffff' }, armor: { kind: 'plate', color: '#475569', trim: '#38bdf8' }, shoulders: { style: 'spike', color: '#78350f', trim: '#e7e5e4' }, cape: { style: 'tattered', color: '#78350f', trim: '#e7e5e4', len: 1 }, gauntlets: '#44403c' } },
    { headgear: 'hornHelm', gearColor: '#e2e8f0', eyeColor: '#fca5a5', kit: { collar: { style: 'fur', color: '#ffffff' }, armor: { kind: 'full', color: '#334155', trim: '#38bdf8' }, shoulders: { style: 'spike', color: '#e7e5e4', trim: '#38bdf8' }, cape: { style: 'tattered', color: '#451a03', trim: '#e7e5e4', len: 1.3 }, gauntlets: '#475569', emblem: { shape: 'x', color: '#38bdf8' }, glow: 0.6 } }),

  // Lucy: cropped jacket & short shorts → netrunner visor → cyberware limbs → Sandevistan
  nano_murim: G({ style: 'casual', main: '#1e293b', trim: '#f8fafc', accent: '#22d3ee', el: 'gear' },
    { kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#f8fafc', '#1e293b'], belt: '#f472b6', bracers: '#1e293b' } },
    { headgear: 'cyberEar', gearColor: '#22d3ee', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#1e293b', '#22d3ee'], belt: '#f472b6', bracers: '#22d3ee', armor: { kind: 'light', color: '#0f172a', trim: '#22d3ee' } } },
    { headgear: 'cyberEar', gearColor: '#f472b6', kit: { collar: { style: 'high', color: '#0f172a' }, cape: { style: 'mantle', color: '#f8fafc', trim: '#22d3ee' }, armor: { kind: 'plate', color: '#0f172a', trim: '#f472b6' }, gauntlets: '#22d3ee', legguards: '#22d3ee', glow: 0.5 }, backEffect: 'gears', backColor: '#22d3ee', backColor2: '#f472b6' },
    { headgear: 'cyberEar', gearColor: '#ffffff', eyeColor: '#f472b6', kit: { collar: { style: 'high', color: '#0f172a' }, cape: { style: 'twin', color: '#ffffff', trim: '#f472b6', len: 1.25 }, armor: { kind: 'full', color: '#111827', trim: '#22d3ee' }, gauntlets: '#22d3ee', legguards: '#f472b6', emblem: { shape: 'bolt', color: '#22d3ee' }, glow: 1 }, backEffect: 'bolts', backColor: '#22d3ee', backColor2: '#f472b6' }),

  // Garou: gi & scarf → Monster (horns, fur) → Cosmic Fear (black, star-lit)
  hero_hunter: G({ style: 'martial', main: '#a8a29e', trim: '#111827', accent: '#ef4444', el: 'void', unarmed: true },
    { eyeStyle: 'sharp', expression: 'smirk', kit: { sash: '#111827', belt: '#111827', bracers: '#111827', collar: { style: 'open', color: '#e7e5e4' } } },
    { eyeColor: '#fbbf24', eyeStyle: 'sharp', expression: 'smirk', kit: { armor: { kind: 'light', color: '#44403c', trim: '#ef4444' }, sash: '#111827', gauntlets: '#292524', legguards: '#292524', collar: { style: 'fur', color: '#44403c' } } },
    { headgear: 'dragonHorns', gearColor: '#44403c', eyeColor: '#fbbf24', eyeStyle: 'sharp', expression: 'menace', kit: { armor: { kind: 'plate', color: '#292524', trim: '#ef4444' }, shoulders: { style: 'spike', color: '#292524', trim: '#ef4444' }, gauntlets: '#1c1917', legguards: '#1c1917', collar: { style: 'fur', color: '#1c1917' }, glow: 0.4 }, backEffect: 'shadow-hands', backColor: '#44403c', backColor2: '#ef4444' },
    { headgear: 'dragonHorns', gearColor: '#111827', eyeColor: '#ffffff', eyeStyle: 'sharp', expression: 'menace', kit: { armor: { kind: 'full', color: '#09090b', trim: '#a78bfa' }, shoulders: { style: 'spike', color: '#09090b', trim: '#a78bfa' }, gauntlets: '#09090b', legguards: '#09090b', collar: { style: 'fur', color: '#09090b' }, emblem: { shape: 'star', color: '#e9d5ff' }, glow: 0.9 }, backEffect: 'stars', backColor: '#a78bfa', backColor2: '#ffffff' }),

  // Bell: rookie light armour & knife → Argonaut gauntlet → white-lightning mantle → hero's wish
  dungeon_farmer: G({ style: 'armor', main: '#f8fafc', trim: '#dc2626', accent: '#bae6fd', el: 'holy' },
    { kit: { armor: { kind: 'light', color: '#e2e8f0', trim: '#dc2626' }, bracers: '#dc2626', belt: '#78350f', collar: { style: 'open', color: '#e2e8f0' } } },
    { kit: { armor: { kind: 'plate', color: '#e2e8f0', trim: '#dc2626' }, bracers: '#e2e8f0', gauntlets: '#94a3b8', shoulders: { style: 'pad', color: '#e2e8f0', trim: '#dc2626' } } },
    { eyeColor: '#fca5a5', kit: { armor: { kind: 'plate', color: '#f8fafc', trim: '#bae6fd' }, cape: { style: 'mantle', color: '#f8fafc', trim: '#bae6fd' }, shoulders: { style: 'plate', color: '#bae6fd', trim: '#ffffff' }, gauntlets: '#bae6fd', glow: 0.5 }, backEffect: 'bolts', backColor: '#bae6fd', backColor2: '#ffffff' },
    { eyeColor: '#fecaca', kit: { armor: { kind: 'full', color: '#ffffff', trim: '#7dd3fc' }, cape: { style: 'cloak', color: '#ffffff', trim: '#7dd3fc', len: 1.25 }, shoulders: { style: 'plate', color: '#e0f2fe', trim: '#ffffff' }, gauntlets: '#7dd3fc', legguards: '#e0f2fe', emblem: { shape: 'bolt', color: '#7dd3fc' }, glow: 1 }, backEffect: 'halo-double', backColor: '#7dd3fc', backColor2: '#ffffff' }),
};
