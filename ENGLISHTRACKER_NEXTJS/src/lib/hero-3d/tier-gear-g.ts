import type { TierSheet } from './tier-gear';
import { G } from './tier-gear-dsl';

// #71-#85: Tatsumaki … Sung Jinwoo
export const TIER_GEAR_G: TierSheet = {
  // Tatsumaki: black slit dress → floating pebbles → rank-S esper → maximum Tornado
  esper_child: G({ style: 'mage', main: '#111827', trim: '#22c55e', accent: '#86efac', el: 'wind', unarmed: true },
    { kit: { collar: { style: 'high', color: '#111827' }, tabard: ['#111827', '#22c55e'], skirt: '#111827', belt: '#22c55e' } },
    { kit: { collar: { style: 'high', color: '#111827' }, tabard: ['#111827', '#22c55e'], skirt: '#111827', bracers: '#22c55e' }, backEffect: 'orbs', backColor: '#86efac', backColor2: '#22c55e' },
    { kit: { collar: { style: 'high', color: '#111827' }, cape: { style: 'mantle', color: '#14532d', trim: '#86efac' }, tabard: ['#111827', '#4ade80'], skirt: '#14532d', shoulders: { style: 'epaulette', color: '#22c55e', trim: '#bbf7d0' }, glow: 0.4 }, backEffect: 'rods', backColor: '#86efac', backColor2: '#ffffff' },
    { eyeColor: '#bbf7d0', kit: { collar: { style: 'ruff', color: '#86efac' }, cape: { style: 'twin', color: '#14532d', trim: '#bbf7d0', len: 1.25 }, tabard: ['#052e16', '#86efac'], skirt: '#14532d', shoulders: { style: 'plate', color: '#4ade80', trim: '#ffffff' }, emblem: { shape: 'spiral', color: '#bbf7d0' }, glow: 0.9 }, backEffect: 'wind-ring', backColor: '#86efac', backColor2: '#ffffff' }),

  // Denji: hunter shirt & tie → Chainsaw Man → Hero of Hell → Chainsaw Devil
  chainsaw_heart: G({ style: 'casual', main: '#111827', trim: '#f8fafc', accent: '#f97316', el: 'blood' },
    { kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#f8fafc', '#111827'], belt: '#111827', bracers: '#111827' } },
    { kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#111827', '#f97316'], emblem: { shape: 'x', color: '#f97316' }, bracers: '#f97316' } },
    { kit: { collar: { style: 'fur', color: '#7c2d12' }, armor: { kind: 'plate', color: '#7c2d12', trim: '#fb923c' }, shoulders: { style: 'spike', color: '#f97316', trim: '#e2e8f0' }, gauntlets: '#c2410c', glow: 0.4 } },
    { kit: { collar: { style: 'fur', color: '#9a3412' }, armor: { kind: 'full', color: '#9a3412', trim: '#fb923c' }, shoulders: { style: 'spike', color: '#fb923c', trim: '#ffffff' }, gauntlets: '#ea580c', legguards: '#9a3412', emblem: { shape: 'x', color: '#ffffff' }, glow: 0.9 } }),

  // Reze: café blouse & choker → bomb devil pin → flower burst → Typhoon of fire
  bomb_devil: G({ style: 'mage', main: '#f8fafc', trim: '#581c87', accent: '#ef4444', el: 'flame', unarmed: true },
    { kit: { collar: { style: 'scarf', color: '#7e22ce' }, tabard: ['#f8fafc', '#581c87'], skirt: '#1f2937', belt: '#581c87' } },
    { kit: { collar: { style: 'scarf', color: '#ef4444' }, tabard: ['#f8fafc', '#ef4444'], skirt: '#1f2937', emblem: { shape: 'circle', color: '#ef4444' }, bracers: '#e2e8f0' } },
    { kit: { collar: { style: 'ruff', color: '#ef4444' }, tabard: ['#7f1d1d', '#facc15'], skirt: '#7f1d1d', shoulders: { style: 'flame', color: '#ef4444', trim: '#facc15' }, gauntlets: '#7f1d1d', glow: 0.5 }, backEffect: 'flames', backColor: '#ef4444', backColor2: '#facc15' },
    { kit: { collar: { style: 'ruff', color: '#facc15' }, tabard: ['#450a0a', '#fb923c'], skirt: '#450a0a', shoulders: { style: 'flame', color: '#fb923c', trim: '#fde047' }, cape: { style: 'twin', color: '#7f1d1d', trim: '#fde047', len: 1.2 }, gauntlets: '#7f1d1d', emblem: { shape: 'flame', color: '#fde047' }, glow: 1 }, backEffect: 'flames', backColor: '#f97316', backColor2: '#fde047' }),

  // Yami: black bulls cloak & bandana → dimension slash → black mist → beyond the limit
  devil_hunter: G({ style: 'armor', main: '#111827', trim: '#a78bfa', accent: '#c084fc', el: 'shadow' },
    { headgear: 'bandana', gearColor: '#111827', kit: { cape: { style: 'cloak', color: '#111827', trim: '#dc2626', len: 0.95 }, collar: { style: 'open', color: '#1f2937' }, armor: { kind: 'light', color: '#1f2937', trim: '#a78bfa' }, belt: '#a78bfa' } },
    { headgear: 'bandana', gearColor: '#111827', kit: { cape: { style: 'cloak', color: '#09090b', trim: '#a78bfa', len: 1.1 }, armor: { kind: 'plate', color: '#1f2937', trim: '#a78bfa' }, bracers: '#09090b' }, weapon: { enchant: 'void', enchantColor: '#a78bfa', enchantColor2: '#ede9fe' } },
    { headgear: 'bandana', gearColor: '#a78bfa', kit: { cape: { style: 'tattered', color: '#09090b', trim: '#c084fc', len: 1.25 }, armor: { kind: 'plate', color: '#18181b', trim: '#c084fc' }, shoulders: { style: 'spike', color: '#18181b', trim: '#c084fc' }, gauntlets: '#18181b', glow: 0.5 }, backEffect: 'shadow-hands', backColor: '#7c3aed', backColor2: '#e9d5ff' },
    { headgear: 'horns', gearColor: '#c084fc', eyeColor: '#e9d5ff', kit: { cape: { style: 'tattered', color: '#09090b', trim: '#e9d5ff', len: 1.4 }, armor: { kind: 'full', color: '#09090b', trim: '#c084fc' }, shoulders: { style: 'spike', color: '#09090b', trim: '#e9d5ff' }, gauntlets: '#09090b', emblem: { shape: 'x', color: '#c084fc' }, glow: 0.9 }, backEffect: 'shadow-hands', backColor: '#a855f7', backColor2: '#ffffff' }),

  // Rin: True Cross uniform → exorcist coat → devil's tail & pointed ears → Satan's blue flame
  blue_exorcist: G({ style: 'armor', main: '#1e3a8a', trim: '#f8fafc', accent: '#38bdf8', el: 'flame' },
    { kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#111827', '#f8fafc'], belt: '#1e3a8a', bracers: '#111827' } },
    { kit: { collar: { style: 'high', color: '#f8fafc' }, cape: { style: 'cloak', color: '#111827', trim: '#38bdf8', len: 1 }, armor: { kind: 'light', color: '#1e3a8a', trim: '#f8fafc' }, emblem: { shape: 'cross', color: '#facc15' } }, weapon: { enchant: 'flame', enchantColor: '#38bdf8', enchantColor2: '#e0f2fe' } },
    { headgear: 'beastEars', gearColor: '#f1d5b8', eyeColor: '#38bdf8', kit: { cape: { style: 'cloak', color: '#111827', trim: '#38bdf8', len: 1.1 }, armor: { kind: 'plate', color: '#1e3a8a', trim: '#38bdf8' }, shoulders: { style: 'flame', color: '#38bdf8', trim: '#e0f2fe' }, glow: 0.6 }, backEffect: 'tail-single', backColor: '#1e3a8a', backColor2: '#38bdf8', weapon: { enchant: 'flame', enchantColor: '#38bdf8', enchantColor2: '#ffffff' } },
    { headgear: 'dragonHorns', gearColor: '#1e3a8a', eyeColor: '#7dd3fc', kit: { cape: { style: 'tattered', color: '#0b1020', trim: '#38bdf8', len: 1.3 }, armor: { kind: 'full', color: '#172554', trim: '#7dd3fc' }, shoulders: { style: 'flame', color: '#7dd3fc', trim: '#ffffff' }, emblem: { shape: 'flame', color: '#7dd3fc' }, gauntlets: '#172554', glow: 1 }, backEffect: 'flames', backColor: '#38bdf8', backColor2: '#e0f2fe', weapon: { enchant: 'flame', enchantColor: '#7dd3fc', enchantColor2: '#ffffff' } }),

  // Mustang: officer's blue coat → colonel epaulettes & ignition gloves → Brigadier → Full Oxygen
  alchemist_flame: G({ style: 'casual', main: '#1e3a8a', trim: '#facc15', accent: '#ef4444', el: 'flame', unarmed: true },
    { kit: { collar: { style: 'high', color: '#1e3a8a' }, tabard: ['#1e3a8a', '#facc15'], belt: '#78350f', gauntlets: '#f8fafc' } },
    { kit: { collar: { style: 'high', color: '#1e3a8a' }, tabard: ['#1e3a8a', '#facc15'], shoulders: { style: 'epaulette', color: '#facc15', trim: '#1e3a8a' }, gauntlets: '#f8fafc', belt: '#78350f', emblem: { shape: 'circle', color: '#ef4444' } } },
    { kit: { collar: { style: 'high', color: '#1e3a8a' }, cape: { style: 'mantle', color: '#172554', trim: '#facc15' }, armor: { kind: 'plate', color: '#1e3a8a', trim: '#facc15' }, shoulders: { style: 'epaulette', color: '#facc15', trim: '#ef4444' }, gauntlets: '#f8fafc', glow: 0.4 }, backEffect: 'flames', backColor: '#ef4444', backColor2: '#fde047' },
    { kit: { collar: { style: 'high', color: '#172554' }, cape: { style: 'cloak', color: '#7f1d1d', trim: '#facc15', len: 1.2 }, armor: { kind: 'full', color: '#1e3a8a', trim: '#fde047' }, shoulders: { style: 'flame', color: '#facc15', trim: '#ef4444' }, gauntlets: '#ffffff', emblem: { shape: 'flame', color: '#ef4444' }, glow: 0.9 }, backEffect: 'flames', backColor: '#fde047', backColor2: '#ef4444' }),

  // Senku: leather stone-age tunic → lab coat & goggles → science-kingdom mech vest → 10 billion percent
  stone_scientist: G({ style: 'casual', main: '#84cc16', trim: '#f8fafc', accent: '#bef264', el: 'gear' },
    { expression: 'normal', eyeStyle: 'standard', weaponR: 'stone-mallet', marks: 'stoneCracks', kit: { collar: { style: 'fur', color: '#78350f' }, tabard: ['#a16207', '#78350f'], belt: '#78350f', bracers: '#78350f' } },
    { expression: 'fierce', eyeStyle: 'sharp', weaponR: 'lab-flask', headgear: 'goggles', gearColor: '#bef264', marks: 'stoneCracks', kit: { cape: { style: 'mantle', color: '#f8fafc', trim: '#84cc16' }, collar: { style: 'open', color: '#f8fafc' }, tabard: ['#f8fafc', '#84cc16'], belt: '#78350f', gauntlets: '#78350f' }, backEffect: 'books', backColor: '#a16207', backColor2: '#bef264' },
    { expression: 'fierce', eyeStyle: 'sharp', weaponR: 'coil-dynamo', eyeColor: '#84cc16', headgear: 'goggles', gearColor: '#d9f99d', marks: 'stoneCracks', kit: { cape: { style: 'cloak', color: '#f8fafc', trim: '#84cc16', len: 1 }, armor: { kind: 'plate', color: '#4d7c0f', trim: '#bef264' }, shoulders: { style: 'gear', color: '#4d7c0f', trim: '#bef264' }, gauntlets: '#365314', glow: 0.4 }, backEffect: 'gears', backColor: '#84cc16', backColor2: '#d9f99d' },
    { expression: 'awakened', eyeStyle: 'sharp', weaponR: 'hand-rocket', eyeColor: '#bef264', headgear: 'loupeRig', backEffect: 'molecule-lattice', gearColor: '#ffffff', marks: 'stoneCracks', kit: { cape: { style: 'cloak', color: '#ffffff', trim: '#84cc16', len: 1.25 }, armor: { kind: 'full', color: '#365314', trim: '#d9f99d' }, shoulders: { style: 'gear', color: '#a3e635', trim: '#ffffff' }, gauntlets: '#a3e635', emblem: { shape: 'diamond', color: '#d9f99d' }, glow: 0.9 }, backColor: '#84cc16', backColor2: '#ffffff' }),

  // Mei Chang: Xingese princess dress → alkahestry circle → dragon pulse → dragon throne
  alchemy_princess: G({ style: 'robe', main: '#fbbf24', trim: '#dc2626', accent: '#fde047', el: 'gear' },
    { headgear: 'hairpin', gearColor: '#fbbf24', kit: { cape: { style: 'haori', color: '#fbbf24', trim: '#dc2626', len: 0.8 }, collar: { style: 'high', color: '#dc2626' }, belt: '#dc2626' } },
    { headgear: 'hairpin', gearColor: '#fde047', kit: { cape: { style: 'haori', color: '#fbbf24', trim: '#dc2626', len: 0.95 }, pattern: { kind: 'clouds', a: '#fbbf24', b: '#dc2626', on: 'cape' }, collar: { style: 'high', color: '#dc2626' } }, backEffect: 'orbs', backColor: '#fde047', backColor2: '#dc2626' },
    { headgear: 'circlet', gearColor: '#fde047', kit: { cape: { style: 'haori', color: '#f59e0b', trim: '#dc2626', len: 1.1 }, pattern: { kind: 'clouds', a: '#f59e0b', b: '#fde047', on: 'cape' }, armor: { kind: 'light', color: '#b91c1c', trim: '#fde047' }, shoulders: { style: 'flower', color: '#dc2626', trim: '#fde047' }, glow: 0.4 }, backEffect: 'dragon-coil', backColor: '#fbbf24', backColor2: '#dc2626' },
    { headgear: 'crown', gearColor: '#fde047', kit: { cape: { style: 'haori', color: '#b45309', trim: '#fde047', len: 1.25 }, pattern: { kind: 'clouds', a: '#b45309', b: '#fde047', on: 'cape' }, armor: { kind: 'plate', color: '#b91c1c', trim: '#fde047' }, shoulders: { style: 'flower', color: '#fde047', trim: '#dc2626' }, emblem: { shape: 'spiral', color: '#fde047' }, glow: 0.9 }, backEffect: 'dragon-coil', backColor: '#fde047', backColor2: '#dc2626' }),

  // Rimuru: simple slime tunic → Demon Lord coat & horns → true demon lord → Wisdom King
  slime_king: G({ style: 'mage', main: '#0e7490', trim: '#38bdf8', accent: '#a78bfa', el: 'water' },
    { expression: 'normal', eyeStyle: 'standard', weaponR: 'plain-sabre', kit: { collar: { style: 'open', color: '#38bdf8' }, tabard: ['#0e7490', '#38bdf8'], belt: '#78350f', bracers: '#0e7490' } },
    { expression: 'fierce', eyeStyle: 'sharp', weaponR: 'night-sabre', headgear: 'horns', gearColor: '#c4b5fd', kit: { cape: { style: 'cloak', color: '#111827', trim: '#a78bfa', len: 1.05 }, collar: { style: 'high', color: '#111827' }, armor: { kind: 'light', color: '#1e293b', trim: '#a78bfa' }, belt: '#a78bfa' }, weapon: { enchant: 'water', enchantColor: '#38bdf8', enchantColor2: '#e0f2fe' } },
    { expression: 'fierce', eyeStyle: 'sharp', weaponR: 'storm-sabre', eyeColor: '#c4b5fd', headgear: 'horns', gearColor: '#a78bfa', kit: { cape: { style: 'tattered', color: '#111827', trim: '#c4b5fd', len: 1.2 }, collar: { style: 'high', color: '#111827' }, armor: { kind: 'plate', color: '#1e1b4b', trim: '#c4b5fd' }, shoulders: { style: 'spike', color: '#1e1b4b', trim: '#c4b5fd' }, glow: 0.5 }, backEffect: 'orbs', backColor: '#a78bfa', backColor2: '#38bdf8' },
    { expression: 'awakened', eyeStyle: 'sharp', weaponR: 'wisdom-sabre', eyeColor: '#fde047', headgear: 'dropletHorns', backEffect: 'devour-vortex', gearColor: '#ffffff', kit: { cape: { style: 'twin', color: '#4c1d95', trim: '#fde047', len: 1.4 }, collar: { style: 'ruff', color: '#ffffff' }, armor: { kind: 'full', color: '#312e81', trim: '#fde047' }, shoulders: { style: 'spike', color: '#e9d5ff', trim: '#fde047' }, emblem: { shape: 'crest', color: '#fde047' }, glow: 1 }, backColor: '#a78bfa', backColor2: '#fde047' }),

  // Naofumi: adventurer cloak & shield → Shield of Wrath → Shield of Connection → hope
  shield_hero: G({ style: 'armor', main: '#166534', trim: '#e2e8f0', accent: '#4ade80', el: 'holy', unarmed: true },
    { kit: { cape: { style: 'cloak', color: '#1c1917', trim: '#166534', len: 1 }, armor: { kind: 'light', color: '#1c1917', trim: '#4ade80' }, collar: { style: 'high', color: '#1c1917' }, bracers: '#44403c' } },
    { eyeColor: '#ef4444', kit: { cape: { style: 'tattered', color: '#09090b', trim: '#dc2626', len: 1.1 }, armor: { kind: 'plate', color: '#18181b', trim: '#dc2626' }, shoulders: { style: 'spike', color: '#18181b', trim: '#dc2626' }, bracers: '#450a0a', glow: 0.4 } },
    { eyeColor: '#4ade80', kit: { cape: { style: 'cloak', color: '#14532d', trim: '#4ade80', len: 1.15 }, armor: { kind: 'plate', color: '#166534', trim: '#bbf7d0' }, shoulders: { style: 'plate', color: '#22c55e', trim: '#ffffff' }, bracers: '#166534', glow: 0.5 }, backEffect: 'halo-double', backColor: '#4ade80', backColor2: '#ffffff' },
    { eyeColor: '#fde047', kit: { cape: { style: 'twin', color: '#14532d', trim: '#fde047', len: 1.3 }, armor: { kind: 'full', color: '#16a34a', trim: '#fde047' }, shoulders: { style: 'plate', color: '#bbf7d0', trim: '#fde047' }, emblem: { shape: 'crest', color: '#fde047' }, gauntlets: '#22c55e', glow: 1 }, backEffect: 'halo-double', backColor: '#fde047', backColor2: '#4ade80' }),

  // Motoyasu: noble knight-prince tabard → blue cape → Brionac gold armour → crowned
  spear_hero: G({ style: 'armor', main: '#facc15', trim: '#1e3a8a', accent: '#60a5fa', el: 'bolt' },
    { kit: { cape: { style: 'mantle', color: '#1e3a8a', trim: '#facc15' }, tabard: ['#f8fafc', '#1e3a8a'], armor: { kind: 'light', color: '#e2e8f0', trim: '#facc15' }, belt: '#1e3a8a' } },
    { headgear: 'circlet', gearColor: '#facc15', kit: { cape: { style: 'cloak', color: '#1e3a8a', trim: '#facc15', len: 1 }, armor: { kind: 'plate', color: '#e2e8f0', trim: '#facc15' }, shoulders: { style: 'plate', color: '#facc15', trim: '#1e3a8a' } } },
    { headgear: 'circlet', gearColor: '#fde047', kit: { cape: { style: 'cloak', color: '#1e40af', trim: '#fde047', len: 1.15 }, armor: { kind: 'plate', color: '#facc15', trim: '#1e3a8a' }, shoulders: { style: 'plate', color: '#fde047', trim: '#1e3a8a' }, gauntlets: '#facc15', glow: 0.5 }, backEffect: 'bolts', backColor: '#60a5fa', backColor2: '#fde047' },
    { headgear: 'crown', gearColor: '#ffffff', kit: { cape: { style: 'twin', color: '#1e3a8a', trim: '#fde047', len: 1.3 }, armor: { kind: 'full', color: '#fde047', trim: '#1e3a8a' }, shoulders: { style: 'plate', color: '#ffffff', trim: '#1e3a8a' }, gauntlets: '#fde047', legguards: '#fde047', emblem: { shape: 'crest', color: '#1e3a8a' }, glow: 1 }, backEffect: 'wings-feather', backColor: '#fde047', backColor2: '#ffffff' }),

  // Rudeus: apprentice mage robe → wizard hat → King-class water mage → Cumulonimbus
  reincarnated_mage: G({ style: 'mage', main: '#1e3a8a', trim: '#fbbf24', accent: '#67e8f9', el: 'water' },
    { kit: { cape: { style: 'mantle', color: '#78350f', trim: '#fbbf24' }, collar: { style: 'open', color: '#fbbf24' }, tabard: ['#1e3a8a', '#fbbf24'] } },
    { headgear: 'wizardHat', gearColor: '#1e3a8a', kit: { cape: { style: 'cloak', color: '#1e3a8a', trim: '#fbbf24', len: 1 }, collar: { style: 'high', color: '#1e3a8a' }, emblem: { shape: 'star', color: '#fbbf24' } } },
    { headgear: 'wizardHat', gearColor: '#172554', kit: { cape: { style: 'cloak', color: '#172554', trim: '#67e8f9', len: 1.15 }, shoulders: { style: 'epaulette', color: '#fbbf24', trim: '#1e3a8a' }, emblem: { shape: 'wave', color: '#67e8f9' }, glow: 0.4 }, backEffect: 'water-ring', backColor: '#67e8f9', backColor2: '#ffffff' },
    { headgear: 'wizardHat', gearColor: '#0f172a', kit: { cape: { style: 'twin', color: '#0f172a', trim: '#67e8f9', len: 1.3 }, shoulders: { style: 'plate', color: '#e0f2fe', trim: '#67e8f9' }, collar: { style: 'ruff', color: '#e0f2fe' }, emblem: { shape: 'wave', color: '#ffffff' }, glow: 0.9 }, backEffect: 'water-ring', backColor: '#e0f2fe', backColor2: '#67e8f9' }),

  // Cid: school uniform → Shadow's black coat & mask → Shadow Garden mantle → I AM ATOMIC
  shadow_atomic: G({ style: 'mage', main: '#1e1b4b', trim: '#a78bfa', accent: '#c4b5fd', el: 'void' },
    { headgear: 'none', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#334155', '#f8fafc'], belt: '#111827', bracers: '#334155' } },
    { headgear: 'eyeVeil', gearColor: '#a78bfa', kit: { cape: { style: 'cloak', color: '#0f0a1e', trim: '#a78bfa', len: 1.05 }, collar: { style: 'high', color: '#0f0a1e' }, tabard: ['#0f0a1e', '#a78bfa'], bracers: '#0f0a1e' } },
    { headgear: 'hood', gearColor: '#0f0a1e', kit: { cape: { style: 'tattered', color: '#0f0a1e', trim: '#c4b5fd', len: 1.2 }, collar: { style: 'high', color: '#0f0a1e' }, shoulders: { style: 'plate', color: '#1e1b4b', trim: '#c4b5fd' }, glow: 0.5 }, backEffect: 'shadow-hands', backColor: '#7c3aed', backColor2: '#e9d5ff' },
    { headgear: 'hood', gearColor: '#ffffff', eyeColor: '#e9d5ff', kit: { cape: { style: 'tattered', color: '#1e1b4b', trim: '#ffffff', len: 1.4 }, collar: { style: 'ruff', color: '#e9d5ff' }, armor: { kind: 'full', color: '#312e81', trim: '#e9d5ff' }, shoulders: { style: 'plate', color: '#e9d5ff', trim: '#312e81' }, emblem: { shape: 'circle', color: '#ffffff' }, glow: 1 }, backEffect: 'halo-double', backColor: '#c4b5fd', backColor2: '#ffffff' }),

  // Subaru: tracksuit → unseen hand shadow → spirit-bound → Return by Death clock
  time_leaper: G({ style: 'casual', main: '#111827', trim: '#f97316', accent: '#c084fc', el: 'shadow' },
    { expression: 'normal', eyeStyle: 'standard', weaponR: 'short-lash', kit: { collar: { style: 'high', color: '#f97316' }, tabard: ['#111827', '#f97316'], belt: '#111827', bracers: '#f97316' } },
    { expression: 'fierce', eyeStyle: 'sharp', weaponR: 'weighted-chain', kit: { collar: { style: 'high', color: '#f97316' }, tabard: ['#111827', '#f97316'], armor: { kind: 'light', color: '#1f2937', trim: '#c084fc' }, bracers: '#f97316' }, backEffect: 'shadow-hands', backColor: '#7e22ce', backColor2: '#e9d5ff' },
    { expression: 'fierce', eyeStyle: 'sharp', weaponR: 'thorn-whip', eyeColor: '#a855f7', kit: { collar: { style: 'high', color: '#f97316' }, cape: { style: 'mantle', color: '#312e81', trim: '#c084fc' }, armor: { kind: 'plate', color: '#1e1b4b', trim: '#c084fc' }, shoulders: { style: 'pad', color: '#111827', trim: '#f97316' }, glow: 0.4 }, backEffect: 'butterflies', backColor: '#a78bfa', backColor2: '#fb923c' },
    { expression: 'awakened', eyeStyle: 'sharp', weaponR: 'unseen-hand', eyeColor: '#c084fc', headgear: 'rewindBand', backEffect: 'return-loop', kit: { collar: { style: 'high', color: '#c084fc' }, cape: { style: 'tattered', color: '#1e1b4b', trim: '#c084fc', len: 1.2 }, armor: { kind: 'full', color: '#2e1065', trim: '#e9d5ff' }, shoulders: { style: 'spike', color: '#2e1065', trim: '#e9d5ff' }, emblem: { shape: 'circle', color: '#e9d5ff' }, glow: 0.9 }, backColor: '#c084fc', backColor2: '#e9d5ff' }),

  // Sung Jinwoo: E-rank hunter's plain gear → Player's black coat → Shadow Sovereign mantle → Shadow Monarch
  solo_monarch: G({ style: 'armor', main: '#111827', trim: '#7c3aed', accent: '#a855f7', el: 'shadow' },
    { kit: { collar: { style: 'open', color: '#475569' }, armor: { kind: 'light', color: '#475569', trim: '#94a3b8' }, bracers: '#334155', belt: '#334155' }, weapon: { palette: ['#334155', '#64748b', '#cbd5e1', '#ffffff'], enchant: undefined } },
    { kit: { collar: { style: 'high', color: '#111827' }, cape: { style: 'cloak', color: '#0b0e16', trim: '#7c3aed', len: 1 }, armor: { kind: 'light', color: '#111827', trim: '#7c3aed' }, bracers: '#1e1b4b' }, weapon: { enchant: 'shadow', enchantColor: '#7c3aed', enchantColor2: '#e9d5ff' } },
    { kit: { collar: { style: 'high', color: '#0b0e16' }, cape: { style: 'tattered', color: '#09090b', trim: '#a855f7', len: 1.2 }, armor: { kind: 'plate', color: '#0f0a1e', trim: '#a855f7' }, shoulders: { style: 'spike', color: '#0f0a1e', trim: '#a855f7' }, gauntlets: '#1e1b4b', glow: 0.6 } },
    { kit: { collar: { style: 'ruff', color: '#a855f7' }, cape: { style: 'tattered', color: '#09090b', trim: '#c084fc', len: 1.45 }, armor: { kind: 'full', color: '#09090b', trim: '#c084fc' }, shoulders: { style: 'spike', color: '#09090b', trim: '#e9d5ff' }, gauntlets: '#0f0a1e', legguards: '#0f0a1e', emblem: { shape: 'crest', color: '#c084fc' }, glow: 1 }, backEffect: 'shadow-hands', backColor: '#7c3aed', backColor2: '#e9d5ff' }),
};
