import type { TierSheet } from './tier-gear';
import { G } from './tier-gear-dsl';

// #17-#36: Edward … DIO
export const TIER_GEAR_D: TierSheet = {
  // Edward Elric: red coat & braid → automail + Flamel cross → Gate of Truth black coat → golden Equivalent Exchange
  steel_alchemist: G({ style: 'robe', main: '#b91c1c', trim: '#111827', accent: '#fbbf24', el: 'gear', unarmed: true },
    { headgear: 'none', kit: { cape: { style: 'cloak', color: '#b91c1c', trim: '#111827', len: 0.85 }, emblem: { shape: 'cross', color: '#facc15' }, gauntlets: '#f8fafc', collar: { style: 'high', color: '#111827' } } },
    { kit: { cape: { style: 'cloak', color: '#b91c1c', trim: '#111827', len: 1 }, emblem: { shape: 'cross', color: '#facc15' }, collar: { style: 'high', color: '#111827' }, bracers: '#94a3b8' }, weapon: { enchant: 'gear', enchantColor: '#94a3b8', enchantColor2: '#e2e8f0' } },
    { kit: { cape: { style: 'cloak', color: '#7f1d1d', trim: '#facc15', len: 1.15 }, emblem: { shape: 'cross', color: '#facc15' }, shoulders: { style: 'plate', color: '#475569', trim: '#e2e8f0' } }, weapon: { enchant: 'orbit', enchantColor: '#fbbf24', enchantColor2: '#ffffff' } },
    { eyeColor: '#fde047', kit: { cape: { style: 'cloak', color: '#fbbf24', trim: '#7f1d1d', len: 1.3 }, emblem: { shape: 'star', color: '#ffffff' }, armor: { kind: 'plate', color: '#b45309', trim: '#fde047' }, shoulders: { style: 'plate', color: '#fbbf24', trim: '#ffffff' }, gauntlets: '#fbbf24', glow: 0.8 }, backColor: '#fbbf24' }),

  // Usagi: Sailor Moon sera-fuku → Super (wings, crystal brooch) → Eternal (angelic wings) → Silver Crystal princess
  moon_sailor: G({ style: 'mage', main: '#f8fafc', trim: '#1d4ed8', accent: '#f472b6', el: 'holy' },
    { headgear: 'tiara', gearColor: '#facc15', kit: { collar: { style: 'scarf', color: '#1d4ed8' }, emblem: { shape: 'heart', color: '#dc2626' }, tabard: ['#f8fafc', '#1d4ed8'], skirt: '#1d4ed8', belt: '#dc2626', bracers: '#f8fafc' } },
    { headgear: 'tiara', gearColor: '#fde047', kit: { collar: { style: 'scarf', color: '#f472b6' }, emblem: { shape: 'heart', color: '#f472b6' }, tabard: ['#f8fafc', '#f472b6'], skirt: '#f472b6', cape: { style: 'mantle', color: '#f8fafc', trim: '#f472b6' }, bracers: '#f472b6' }, backEffect: 'ribbons', backColor: '#f9a8d4', backColor2: '#ffffff' },
    { headgear: 'crescent', gearColor: '#fde047', kit: { emblem: { shape: 'moon', color: '#fde047' }, tabard: ['#f8fafc', '#a78bfa'], skirt: '#a78bfa', cape: { style: 'twin', color: '#f8fafc', trim: '#fde047', len: 1.15 }, shoulders: { style: 'flower', color: '#fbcfe8', trim: '#fde047' }, bracers: '#fde047' }, backEffect: 'wings-feather', backColor: '#fbcfe8', backColor2: '#ffffff' },
    { headgear: 'crescent', gearColor: '#ffffff', hairColor: '#fef9c3', kit: { emblem: { shape: 'moon', color: '#ffffff' }, tabard: ['#ffffff', '#fde047'], skirt: '#fef9c3', cape: { style: 'twin', color: '#ffffff', trim: '#fde047', len: 1.35 }, shoulders: { style: 'flower', color: '#ffffff', trim: '#fde047' }, gauntlets: '#fde047', glow: 0.9 }, backEffect: 'wings-feather', backColor: '#ffffff', backColor2: '#fde047' }),

  // Rengoku: Flame Hashira — flame-pattern haori with blazing hair
  flame_pillar: G({ style: 'robe', main: '#f8fafc', trim: '#ea580c', accent: '#f97316', el: 'flame' },
    { kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#ea580c', len: 0.95 }, pattern: { kind: 'flames', a: '#f8fafc', b: '#ea580c', on: 'cape' }, collar: { style: 'high', color: '#111827' }, belt: '#f8fafc', bracers: '#111827' } },
    { kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#ea580c', len: 1.1 }, pattern: { kind: 'flames', a: '#f8fafc', b: '#f97316', on: 'cape' }, armor: { kind: 'light', color: '#111827', trim: '#f97316' }, collar: { style: 'high', color: '#111827' }, belt: '#f8fafc' } },
    { kit: { cape: { style: 'haori', color: '#fff7ed', trim: '#dc2626', len: 1.2 }, pattern: { kind: 'flames', a: '#fff7ed', b: '#f97316', on: 'cape' }, armor: { kind: 'plate', color: '#111827', trim: '#fb923c' }, shoulders: { style: 'flame', color: '#f97316', trim: '#fde047' }, collar: { style: 'high', color: '#111827' }, glow: 0.5 }, backEffect: 'flames', backColor: '#f97316', backColor2: '#fde047' },
    { kit: { cape: { style: 'haori', color: '#ffffff', trim: '#b91c1c', len: 1.35 }, pattern: { kind: 'flames', a: '#ffffff', b: '#fb923c', on: 'cape' }, armor: { kind: 'full', color: '#7f1d1d', trim: '#fde047' }, shoulders: { style: 'flame', color: '#fb923c', trim: '#ffffff' }, emblem: { shape: 'flame', color: '#fde047' }, glow: 0.9 }, backEffect: 'dragon-coil', backColor: '#fb923c', backColor2: '#fde047', weapon: { enchant: 'flame', enchantColor: '#fde047', enchantColor2: '#ffffff' } }),

  // Killua: black Zoldyck tunic → yo-yo/claws → electric Nen → Godspeed (white spikes, lightning)
  godspeed_kid: G({ style: 'ninja', main: '#1f2937', trim: '#e2e8f0', accent: '#38bdf8', el: 'bolt', unarmed: true },
    { kit: { armor: { kind: 'light', color: '#1f2937', trim: '#e2e8f0' }, collar: { style: 'high', color: '#1f2937' }, bracers: '#94a3b8' } },
    { kit: { armor: { kind: 'light', color: '#111827', trim: '#38bdf8' }, bracers: '#94a3b8', legguards: '#94a3b8', scarf: '#38bdf8' } },
    { kit: { armor: { kind: 'plate', color: '#111827', trim: '#38bdf8' }, shoulders: { style: 'spike', color: '#1f2937', trim: '#7dd3fc' }, gauntlets: '#1f2937', glow: 0.5 }, backEffect: 'bolts', backColor: '#38bdf8', backColor2: '#ffffff' },
    { eyeColor: '#7dd3fc', kit: { armor: { kind: 'full', color: '#0f172a', trim: '#e0f2fe' }, shoulders: { style: 'spike', color: '#0f172a', trim: '#ffffff' }, gauntlets: '#0f172a', legguards: '#0f172a', emblem: { shape: 'bolt', color: '#ffffff' }, glow: 1 }, backEffect: 'bolts', backColor: '#ffffff', backColor2: '#7dd3fc' }),

  // Sasuke: Team 7 blue shirt & Uchiha crest → Hebi rope belt → Akatsuki-style black cloak (Mangekyo) → Rinnegan & Susanoo
  storm_avenger: G({ style: 'ninja', main: '#1e3a8a', trim: '#e2e8f0', accent: '#818cf8', el: 'bolt' },
    { eyeStyle: 'sharp', expression: 'smirk', kit: { collar: { style: 'high', color: '#1e3a8a' }, emblem: { shape: 'crest', color: '#ef4444' }, bracers: '#e2e8f0', belt: '#e2e8f0', legguards: '#e2e8f0', armor: { kind: 'light', color: '#1e3a8a', trim: '#e2e8f0' } }, weapon: { enchant: 'bolt', enchantColor: '#60a5fa' } },
    { headgear: 'plateBand', gearColor: '#94a3b8', eyeStyle: 'sharp', expression: 'smirk', kit: { collar: { style: 'high', color: '#e2e8f0' }, tabard: ['#e2e8f0', '#1e3a8a'], sash: '#a78bfa', belt: '#a78bfa', bracers: '#e2e8f0', legguards: '#e2e8f0' } },
    { headgear: 'none', eyeColor: '#ef4444', eyeStyle: 'sharp', expression: 'fierce', kit: { cape: { style: 'cloak', color: '#0b0e16', trim: '#dc2626', len: 1.2 }, pattern: { kind: 'clouds', a: '#0b0e16', b: '#dc2626', on: 'cape' }, collar: { style: 'high', color: '#0b0e16' }, armor: { kind: 'plate', color: '#1e293b', trim: '#818cf8' }, shoulders: { style: 'plate', color: '#0b0e16', trim: '#dc2626' }, glow: 0.4 }, backEffect: 'bolts', backColor: '#818cf8', backColor2: '#ffffff' },
    { eyeColor: '#c084fc', eyeColorL: '#dc2626', eyeColorR: '#a855f7', eyeStyle: 'sharp', expression: 'awakened', kit: { cape: { style: 'cloak', color: '#1e1b4b', trim: '#a78bfa', len: 1.3 }, collar: { style: 'high', color: '#0b0e16' }, armor: { kind: 'full', color: '#312e81', trim: '#e9d5ff' }, shoulders: { style: 'spike', color: '#312e81', trim: '#e9d5ff' }, emblem: { shape: 'eye', color: '#c084fc' }, glow: 0.8 }, backEffect: 'susanoo', backColor: '#a78bfa', backColor2: '#e9d5ff' }),

  // Saitama: yellow jumpsuit, white cape, red gloves — it never changes much (that is the joke); the aura does
  caped_puncher: G({ style: 'martial', main: '#eab308', trim: '#f8fafc', accent: '#fde047', el: 'orbit', unarmed: true },
    { kit: { cape: { style: 'cloak', color: '#f8fafc', trim: '#e2e8f0', len: 1 }, gauntlets: '#dc2626', belt: '#111827', legguards: '#111827' }, weapon: { enchant: undefined } },
    { kit: { cape: { style: 'cloak', color: '#f8fafc', trim: '#e2e8f0', len: 1 }, gauntlets: '#dc2626', belt: '#111827', legguards: '#111827' } },
    { kit: { cape: { style: 'cloak', color: '#ffffff', trim: '#fde047', len: 1.1 }, gauntlets: '#ef4444', belt: '#111827', legguards: '#111827', emblem: { shape: 'circle', color: '#111827' }, glow: 0.4 } },
    { kit: { cape: { style: 'cloak', color: '#ffffff', trim: '#fde047', len: 1.25 }, gauntlets: '#ef4444', belt: '#111827', legguards: '#111827', emblem: { shape: 'circle', color: '#111827' }, glow: 0.9 }, backEffect: 'sun-disc', backColor: '#fde047', backColor2: '#ffffff' }),

  // Todoroki: gym kit → hero costume (half ice, half fire) → Endeavor-style flame suit → Perfect Annihilation
  frost_flame: G({ style: 'armor', main: '#e2e8f0', trim: '#38bdf8', accent: '#f97316', el: 'frost', unarmed: true },
    { eyeColorL: '#334155', eyeColorR: '#38bdf8', marks: 'burnScar', expression: 'normal', kit: { collar: { style: 'high', color: '#e2e8f0' }, tabard: ['#f8fafc', '#38bdf8'], belt: '#38bdf8', bracers: '#e2e8f0' }, weapon: { enchant: 'frost', enchantColor: '#7dd3fc', enchantColor2: '#ffffff' } },
    { eyeColorL: '#334155', eyeColorR: '#38bdf8', marks: 'burnScar', expression: 'fierce', kit: { armor: { kind: 'light', color: '#f8fafc', trim: '#38bdf8' }, bracers: '#38bdf8', shoulders: { style: 'plate', color: '#7dd3fc', trim: '#ffffff' }, collar: { style: 'high', color: '#f8fafc' } }, weapon: { enchant: 'frost', enchantColor: '#7dd3fc', enchantColor2: '#f97316' } },
    { eyeColorL: '#334155', eyeColorR: '#38bdf8', marks: 'burnScar', expression: 'fierce', kit: { armor: { kind: 'plate', color: '#f8fafc', trim: '#f97316' }, shoulders: { style: 'flame', color: '#f97316', trim: '#7dd3fc' }, cape: { style: 'twin', color: '#bae6fd', trim: '#f97316', len: 1 }, gauntlets: '#38bdf8', glow: 0.5 }, weapon: { enchant: 'flame', enchantColor: '#f97316', enchantColor2: '#7dd3fc' }, backEffect: 'snow', backColor: '#7dd3fc', backColor2: '#f97316' },
    { eyeColorL: '#334155', eyeColorR: '#38bdf8', marks: 'burnScar', expression: 'awakened', kit: { armor: { kind: 'full', color: '#f8fafc', trim: '#f97316' }, shoulders: { style: 'flame', color: '#ef4444', trim: '#bae6fd' }, cape: { style: 'twin', color: '#7dd3fc', trim: '#ef4444', len: 1.25 }, gauntlets: '#ef4444', legguards: '#38bdf8', emblem: { shape: 'flame', color: '#f97316' }, glow: 1 }, weapon: { enchant: 'flame', enchantColor: '#ef4444', enchantColor2: '#7dd3fc' }, backEffect: 'flames', backColor: '#ef4444', backColor2: '#7dd3fc' }),

  // Seiya: Bronze Pegasus Cloth → wings spread → God Cloth (gold, white) → Seventh Sense
  pegasus_knight: G({ style: 'armor', main: '#b45309', trim: '#fde68a', accent: '#fbbf24', el: 'orbit', unarmed: true },
    { headgear: 'wingHelm', gearColor: '#fde68a', kit: { armor: { kind: 'plate', color: '#b45309', trim: '#fde68a' }, shoulders: { style: 'plate', color: '#92400e', trim: '#fde68a' }, bracers: '#b45309', legguards: '#b45309' } },
    { headgear: 'wingHelm', gearColor: '#fef3c7', kit: { armor: { kind: 'plate', color: '#d97706', trim: '#fef3c7' }, shoulders: { style: 'plate', color: '#b45309', trim: '#fef3c7' }, bracers: '#d97706', legguards: '#d97706' }, backEffect: 'wings-mech', backColor: '#fbbf24', backColor2: '#fef3c7' },
    { headgear: 'wingHelm', gearColor: '#ffffff', kit: { armor: { kind: 'full', color: '#f8fafc', trim: '#fbbf24' }, shoulders: { style: 'plate', color: '#fbbf24', trim: '#ffffff' }, cape: { style: 'cloak', color: '#f8fafc', trim: '#fbbf24', len: 1.1 }, gauntlets: '#fbbf24', legguards: '#f8fafc', glow: 0.6 }, backEffect: 'wings-feather', backColor: '#fbbf24', backColor2: '#ffffff' },
    { headgear: 'wingHelm', gearColor: '#ffffff', kit: { armor: { kind: 'full', color: '#ffffff', trim: '#fde047' }, shoulders: { style: 'plate', color: '#fde047', trim: '#ffffff' }, cape: { style: 'twin', color: '#ffffff', trim: '#fde047', len: 1.3 }, gauntlets: '#fde047', legguards: '#ffffff', emblem: { shape: 'star', color: '#fde047' }, glow: 1 }, backEffect: 'wings-feather', backColor: '#ffffff', backColor2: '#fde047' }),

  // Megumi: school jacket → Divine Dogs → Mahoraga's wheel → Chimera Shadow Garden
  shadow_summoner: G({ style: 'mage', main: '#0f172a', trim: '#1e293b', accent: '#64748b', el: 'shadow' },
    { kit: { collar: { style: 'high', color: '#0f172a' }, tabard: ['#0f172a', '#1e293b'], bracers: '#1e293b', belt: '#334155' }, weapon: { enchant: 'shadow', enchantColor: '#475569' } },
    { kit: { collar: { style: 'high', color: '#0f172a' }, tabard: ['#0f172a', '#334155'], emblem: { shape: 'x', color: '#94a3b8' }, bracers: '#1e293b' }, backEffect: 'wolf-spirit', backColor: '#0f172a', backColor2: '#e2e8f0' },
    { kit: { collar: { style: 'high', color: '#0f172a' }, cape: { style: 'tattered', color: '#020617', trim: '#475569', len: 1.15 }, emblem: { shape: 'eye', color: '#e2e8f0' }, shoulders: { style: 'spike', color: '#0f172a', trim: '#94a3b8' }, glow: 0.4 }, backEffect: 'halo-double', backColor: '#e2e8f0', backColor2: '#475569' },
    { kit: { collar: { style: 'high', color: '#020617' }, cape: { style: 'tattered', color: '#020617', trim: '#94a3b8', len: 1.35 }, emblem: { shape: 'eye', color: '#ffffff' }, shoulders: { style: 'spike', color: '#020617', trim: '#e2e8f0' }, glow: 0.7 }, backEffect: 'shadow-hands', backColor: '#0f172a', backColor2: '#94a3b8' }),

  // Cu Chulainn: Ulster hero's blue bodysuit → red Gae Bolg → Lancer armour → Crimson curse
  tower_climber: G({ style: 'armor', main: '#1d4ed8', trim: '#0f172a', accent: '#ef4444', el: 'blood' },
    { headgear: 'headband', gearColor: '#0f172a', kit: { armor: { kind: 'light', color: '#1d4ed8', trim: '#0f172a' }, bracers: '#0f172a', belt: '#0f172a' } },
    { headgear: 'headband', gearColor: '#7f1d1d', kit: { armor: { kind: 'plate', color: '#1e40af', trim: '#7f1d1d' }, shoulders: { style: 'pad', color: '#0f172a', trim: '#ef4444' } } },
    { headgear: 'none', kit: { armor: { kind: 'plate', color: '#1e3a8a', trim: '#ef4444' }, shoulders: { style: 'spike', color: '#0f172a', trim: '#ef4444' }, cape: { style: 'tattered', color: '#450a0a', trim: '#ef4444', len: 1 } } },
    { headgear: 'none', eyeColor: '#fca5a5', kit: { armor: { kind: 'full', color: '#172554', trim: '#ef4444' }, shoulders: { style: 'spike', color: '#0f172a', trim: '#fca5a5' }, cape: { style: 'tattered', color: '#450a0a', trim: '#ef4444', len: 1.3 }, emblem: { shape: 'x', color: '#ef4444' }, glow: 0.8 }, backEffect: 'wings-bat', backColor: '#dc2626', backColor2: '#fecaca' }),

  // Netero: old man's white gi → Association Chairman's robe → Guanyin → Zero Hand (golden)
  iron_monk: G({ style: 'robe', main: '#f8fafc', trim: '#78350f', accent: '#fbbf24', el: 'holy', unarmed: true },
    { kit: { tabard: ['#f8fafc', '#78350f'], sash: '#78350f', belt: '#78350f', bracers: '#e2e8f0' } },
    { headgear: 'none', kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#78350f', len: 1 }, collar: { style: 'open', color: '#78350f' }, sash: '#78350f' } },
    { kit: { cape: { style: 'haori', color: '#fff7ed', trim: '#d97706', len: 1.15 }, pattern: { kind: 'clouds', a: '#fff7ed', b: '#fbbf24', on: 'cape' }, shoulders: { style: 'epaulette', color: '#fbbf24', trim: '#fff7ed' }, glow: 0.5 }, backEffect: 'sun-disc', backColor: '#fbbf24', backColor2: '#fff7ed' },
    { kit: { cape: { style: 'haori', color: '#fef3c7', trim: '#fbbf24', len: 1.3 }, pattern: { kind: 'clouds', a: '#fef3c7', b: '#fbbf24', on: 'cape' }, shoulders: { style: 'plate', color: '#fbbf24', trim: '#ffffff' }, gauntlets: '#fbbf24', emblem: { shape: 'spiral', color: '#fbbf24' }, glow: 1 }, backEffect: 'halo-double', backColor: '#fbbf24', backColor2: '#ffffff' }),

  // Yu Iseol: Plum Blossom swordswoman: dark robe → petals fall → snow-white → heavenly plum
  plum_swordsman: G({ style: 'robe', main: '#1c1917', trim: '#be185d', accent: '#f472b6', el: 'petal' },
    { kit: { collar: { style: 'open', color: '#be185d' }, tabard: ['#1c1917', '#be185d'], sash: '#be185d' } },
    { headgear: 'hairpin', gearColor: '#f472b6', kit: { cape: { style: 'haori', color: '#1c1917', trim: '#f472b6', len: 1 }, sash: '#f472b6' } },
    { headgear: 'hairpin', gearColor: '#fbcfe8', kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#f472b6', len: 1.1 }, pattern: { kind: 'dots', a: '#f8fafc', b: '#f9a8d4', on: 'cape' }, shoulders: { style: 'flower', color: '#f9a8d4', trim: '#fde047' } }, backEffect: 'petals', backColor: '#f9a8d4', backColor2: '#ffffff' },
    { headgear: 'hairpin', gearColor: '#fbcfe8', kit: { cape: { style: 'haori', color: '#ffffff', trim: '#ec4899', len: 1.3 }, pattern: { kind: 'dots', a: '#ffffff', b: '#f9a8d4', on: 'cape' }, shoulders: { style: 'flower', color: '#fbcfe8', trim: '#fde047' }, emblem: { shape: 'star', color: '#ec4899' }, glow: 0.7 }, backEffect: 'petals', backColor: '#f9a8d4', backColor2: '#ffffff' }),

  // Hisoka: jester magician → card sorcerer → Texture Surprise clown → Magician Show
  card_magician: G({ style: 'mage', main: '#7e22ce', trim: '#facc15', accent: '#fb7185', el: 'orbit' },
    { hairColor: '#fb7185', hairStyle: 'slicked', eyeStyle: 'slit', expression: 'smirk', marks: 'hisokaMarks', kit: { collar: { style: 'ruff', color: '#f8fafc' }, emblem: { shape: 'heart', color: '#dc2626' }, tabard: ['#7e22ce', '#facc15'], bracers: '#facc15' } },
    { headgear: 'masquerade', gearColor: '#facc15', hairStyle: 'slicked', eyeStyle: 'slit', expression: 'smirk', marks: 'hisokaMarks', kit: { collar: { style: 'ruff', color: '#f8fafc' }, emblem: { shape: 'diamond', color: '#facc15' }, tabard: ['#be123c', '#facc15'], cape: { style: 'mantle', color: '#7e22ce', trim: '#facc15' } } },
    { headgear: 'masquerade', gearColor: '#fb7185', hairStyle: 'slicked', eyeStyle: 'slit', expression: 'menace', marks: 'hisokaMarks', kit: { collar: { style: 'ruff', color: '#fda4af' }, emblem: { shape: 'heart', color: '#f43f5e' }, tabard: ['#9d174d', '#facc15'], cape: { style: 'twin', color: '#6b21a8', trim: '#facc15', len: 1.1 }, shoulders: { style: 'epaulette', color: '#facc15', trim: '#7e22ce' } }, backEffect: 'blades-floating', backColor: '#fb7185', backColor2: '#fef08a' },
    { headgear: 'masquerade', gearColor: '#facc15', hairStyle: 'slicked', eyeStyle: 'slit', expression: 'menace', marks: 'hisokaMarks', kit: { collar: { style: 'ruff', color: '#ffffff' }, emblem: { shape: 'star', color: '#facc15' }, tabard: ['#be123c', '#fde047'], cape: { style: 'twin', color: '#581c87', trim: '#fde047', len: 1.3 }, shoulders: { style: 'spike', color: '#facc15', trim: '#be123c' }, glow: 0.8 }, backEffect: 'blades-floating', backColor: '#fde047', backColor2: '#fb7185' }),

  // Juuzou Suzuya: investigator's coat & stitches → Jason scythe → Special-Class → "Kakuja" red-black
  chain_hunter: G({ style: 'casual', main: '#111827', trim: '#f8fafc', accent: '#ef4444', el: 'chain' },
    { expression: 'grin', marks: 'stitches', kit: { cape: { style: 'mantle', color: '#111827', trim: '#f8fafc' }, collar: { style: 'open', color: '#f8fafc' }, belt: '#f8fafc', bracers: '#111827' } },
    { expression: 'grin', marks: 'stitches', kit: { cape: { style: 'cloak', color: '#111827', trim: '#ef4444', len: 1 }, collar: { style: 'open', color: '#f8fafc' }, emblem: { shape: 'x', color: '#ef4444' } } },
    { eyeColor: '#ef4444', expression: 'menace', marks: 'stitches', kit: { cape: { style: 'cloak', color: '#09090b', trim: '#ef4444', len: 1.15 }, shoulders: { style: 'spike', color: '#111827', trim: '#ef4444' }, emblem: { shape: 'x', color: '#ef4444' } }, backEffect: 'chains', backColor: '#ef4444', backColor2: '#e2e8f0' },
    { eyeColor: '#fecaca', expression: 'menace', marks: 'stitches', kit: { cape: { style: 'tattered', color: '#09090b', trim: '#ef4444', len: 1.3 }, shoulders: { style: 'spike', color: '#18181b', trim: '#ef4444' }, emblem: { shape: 'eye', color: '#ef4444' }, glow: 0.8 }, backEffect: 'chains', backColor: '#ef4444', backColor2: '#fecaca' }),

  // Kiba: grey hooded jacket + Akamaru → fang marks → two-headed wolf → Moon wolf
  beast_tamer: G({ style: 'beast', main: '#78716c', trim: '#f8fafc', accent: '#ef4444', el: 'wind', unarmed: true },
    { headgear: 'hood', gearColor: '#78716c', expression: 'grin', marks: 'fangMarks', kit: { collar: { style: 'fur', color: '#f8fafc' }, bracers: '#44403c' } },
    { headgear: 'beastEars', gearColor: '#78716c', expression: 'grin', marks: 'fangMarks', kit: { collar: { style: 'fur', color: '#f8fafc' }, shoulders: { style: 'fur', color: '#78716c', trim: '#f8fafc' } } },
    { headgear: 'beastEars', gearColor: '#a8a29e', expression: 'fierce', marks: 'fangMarks', kit: { collar: { style: 'fur', color: '#f8fafc' }, shoulders: { style: 'spike', color: '#78716c', trim: '#ef4444' }, gauntlets: '#57534e' }, backEffect: 'wolf-spirit', backColor: '#a8a29e', backColor2: '#f8fafc' },
    { headgear: 'beastEars', gearColor: '#e7e5e4', expression: 'fierce', marks: 'fangMarks', kit: { collar: { style: 'fur', color: '#ffffff' }, shoulders: { style: 'spike', color: '#a8a29e', trim: '#ef4444' }, gauntlets: '#78716c', cape: { style: 'tattered', color: '#57534e', trim: '#ef4444', len: 1.2 }, glow: 0.7 }, backEffect: 'wolf-spirit', backColor: '#e7e5e4', backColor2: '#ef4444' }),

  // Simon: goggles & drill pendant → Gurren coat → Lagann merge → Tengen Toppa spiral
  mecha_pilot: G({ style: 'armor', main: '#dc2626', trim: '#111827', accent: '#22c55e', el: 'gear' },
    { headgear: 'goggles', gearColor: '#fbbf24', kit: { collar: { style: 'open', color: '#111827' }, belt: '#111827', bracers: '#111827', emblem: { shape: 'spiral', color: '#22c55e' } } },
    { headgear: 'goggles', gearColor: '#22c55e', kit: { cape: { style: 'cloak', color: '#dc2626', trim: '#111827', len: 1 }, emblem: { shape: 'spiral', color: '#22c55e' }, armor: { kind: 'light', color: '#111827', trim: '#22c55e' } } },
    { headgear: 'goggles', gearColor: '#4ade80', kit: { cape: { style: 'cloak', color: '#dc2626', trim: '#111827', len: 1.2 }, emblem: { shape: 'spiral', color: '#4ade80' }, shoulders: { style: 'gear', color: '#166534', trim: '#4ade80' }, glow: 0.5 }, backEffect: 'gears', backColor: '#22c55e', backColor2: '#e2e8f0' },
    { headgear: 'goggles', gearColor: '#ffffff', kit: { cape: { style: 'cloak', color: '#ef4444', trim: '#111827', len: 1.4 }, emblem: { shape: 'spiral', color: '#ffffff' }, shoulders: { style: 'gear', color: '#16a34a', trim: '#bbf7d0' }, armor: { kind: 'full', color: '#14532d', trim: '#bbf7d0' }, glow: 1 }, backEffect: 'gears', backColor: '#4ade80', backColor2: '#ffffff', weapon: { enchant: 'orbit', enchantColor: '#4ade80', enchantColor2: '#ffffff' } }),

  // Hatsune Miku: headset & tie → stage gown → World-is-Mine crown → global diva
  idol_mage: G({ style: 'mage', main: '#1f2937', trim: '#22d3ee', accent: '#22d3ee', el: 'sound' },
    { headgear: 'headphones', gearColor: '#22d3ee', kit: { collar: { style: 'scarf', color: '#22d3ee' }, tabard: ['#e2e8f0', '#22d3ee'], bracers: '#22d3ee', skirt: '#1f2937' } },
    { headgear: 'headphones', gearColor: '#22d3ee', kit: { collar: { style: 'scarf', color: '#22d3ee' }, tabard: ['#1f2937', '#22d3ee'], emblem: { shape: 'diamond', color: '#22d3ee' }, bracers: '#22d3ee', skirt: '#0f172a' }, backEffect: 'ribbons', backColor: '#22d3ee', backColor2: '#e0f2fe' },
    { headgear: 'tiara', gearColor: '#fde047', kit: { collar: { style: 'ruff', color: '#e0f2fe' }, tabard: ['#0f172a', '#22d3ee'], cape: { style: 'twin', color: '#0e7490', trim: '#fde047', len: 1.1 }, emblem: { shape: 'star', color: '#fde047' }, skirt: '#0e7490', bracers: '#fde047' }, backEffect: 'ribbons', backColor: '#22d3ee', backColor2: '#fde047' },
    { headgear: 'tiara', gearColor: '#ffffff', kit: { collar: { style: 'ruff', color: '#ffffff' }, tabard: ['#ffffff', '#22d3ee'], cape: { style: 'twin', color: '#a5f3fc', trim: '#ffffff', len: 1.4 }, emblem: { shape: 'star', color: '#ffffff' }, skirt: '#67e8f9', gauntlets: '#ffffff', glow: 1 }, backEffect: 'wings-mech', backColor: '#22d3ee', backColor2: '#ffffff' }),

  // Sai: pale shinobi with ink scroll → beast scroll → ink dragons → master of brush
  ink_painter: G({ style: 'ninja', main: '#111827', trim: '#e2e8f0', accent: '#94a3b8', el: 'ink' },
    { headgear: 'none', kit: { armor: { kind: 'light', color: '#111827', trim: '#e2e8f0' }, bracers: '#e2e8f0', belt: '#e2e8f0' } },
    { headgear: 'headband', gearColor: '#111827', kit: { armor: { kind: 'light', color: '#111827', trim: '#94a3b8' }, bracers: '#e2e8f0', scarf: '#e2e8f0' }, backEffect: 'scrolls', backColor: '#e2e8f0', backColor2: '#111827' },
    { headgear: 'kasa', gearColor: '#e2e8f0', kit: { armor: { kind: 'plate', color: '#111827', trim: '#e2e8f0' }, cape: { style: 'haori', color: '#111827', trim: '#e2e8f0', len: 1.1 }, pattern: { kind: 'waves', a: '#111827', b: '#e2e8f0', on: 'cape' } }, backEffect: 'scrolls', backColor: '#f8fafc', backColor2: '#111827' },
    { headgear: 'kasa', gearColor: '#ffffff', kit: { armor: { kind: 'full', color: '#0b0e16', trim: '#ffffff' }, cape: { style: 'haori', color: '#0b0e16', trim: '#ffffff', len: 1.3 }, pattern: { kind: 'waves', a: '#0b0e16', b: '#ffffff', on: 'cape' }, emblem: { shape: 'wave', color: '#ffffff' }, glow: 0.7 }, backEffect: 'dragon-coil', backColor: '#111827', backColor2: '#ffffff' }),

  // Shiryu: Bronze Dragon Cloth (green) → rising dragons → God Cloth → Excalibur arm
  dragon_emperor: G({ style: 'armor', main: '#15803d', trim: '#e2e8f0', accent: '#00c48c', el: 'water' },
    { headgear: 'dragonHorns', gearColor: '#16a34a', kit: { armor: { kind: 'plate', color: '#15803d', trim: '#e2e8f0' }, shoulders: { style: 'plate', color: '#166534', trim: '#e2e8f0' }, bracers: '#e2e8f0' } },
    { headgear: 'dragonHorns', gearColor: '#22c55e', kit: { armor: { kind: 'plate', color: '#16a34a', trim: '#e2e8f0' }, shoulders: { style: 'spike', color: '#15803d', trim: '#e2e8f0' }, bracers: '#e2e8f0', legguards: '#166534' }, backEffect: 'dragon-coil', backColor: '#22c55e', backColor2: '#bbf7d0' },
    { headgear: 'dragonHorns', gearColor: '#bbf7d0', kit: { armor: { kind: 'full', color: '#f0fdf4', trim: '#16a34a' }, shoulders: { style: 'spike', color: '#bbf7d0', trim: '#15803d' }, cape: { style: 'cloak', color: '#f0fdf4', trim: '#16a34a', len: 1.1 }, gauntlets: '#16a34a', glow: 0.6 }, backEffect: 'dragon-coil', backColor: '#4ade80', backColor2: '#ecfdf5' },
    { headgear: 'dragonHorns', gearColor: '#ffffff', kit: { armor: { kind: 'full', color: '#ffffff', trim: '#fde047' }, shoulders: { style: 'spike', color: '#fde047', trim: '#16a34a' }, cape: { style: 'twin', color: '#ffffff', trim: '#16a34a', len: 1.3 }, gauntlets: '#fde047', legguards: '#ffffff', emblem: { shape: 'diamond', color: '#16a34a' }, glow: 1 }, backEffect: 'dragon-coil', backColor: '#fde047', backColor2: '#16a34a' }),

  // DIO: green jumpsuit & cape → The World (gold) → time stop (knives) → Over Heaven
  time_sage: G({ style: 'armor', main: '#ca8a04', trim: '#15803d', accent: '#facc15', el: 'orbit' },
    { hairStyle: 'slicked', eyeStyle: 'sharp', expression: 'smirk', headgear: 'headband', gearColor: '#15803d', kit: { armor: { kind: 'light', color: '#15803d', trim: '#facc15' }, collar: { style: 'high', color: '#facc15' }, emblem: { shape: 'heart', color: '#15803d' }, cape: { style: 'cloak', color: '#facc15', trim: '#15803d', len: 0.9 } } },
    { hairStyle: 'slicked', eyeStyle: 'sharp', expression: 'smirk', headgear: 'headband', gearColor: '#15803d', kit: { armor: { kind: 'plate', color: '#15803d', trim: '#facc15' }, collar: { style: 'high', color: '#facc15' }, emblem: { shape: 'heart', color: '#facc15' }, cape: { style: 'cloak', color: '#facc15', trim: '#15803d', len: 1.1 }, gauntlets: '#facc15' }, backEffect: 'gears', backColor: '#facc15', backColor2: '#fefce8' },
    { hairStyle: 'slicked', eyeStyle: 'sharp', expression: 'menace', headgear: 'circlet', gearColor: '#ffffff', eyeColor: '#ef4444', kit: { armor: { kind: 'plate', color: '#854d0e', trim: '#fde047' }, collar: { style: 'high', color: '#fde047' }, cape: { style: 'cloak', color: '#fde047', trim: '#854d0e', len: 1.2 }, shoulders: { style: 'spike', color: '#fde047', trim: '#15803d' }, glow: 0.5 }, backEffect: 'blades-floating', backColor: '#e2e8f0', backColor2: '#fde047' },
    { hairStyle: 'slicked', eyeStyle: 'sharp', expression: 'menace', headgear: 'circlet', gearColor: '#ffffff', eyeColor: '#ef4444', kit: { armor: { kind: 'full', color: '#fde047', trim: '#15803d' }, collar: { style: 'high', color: '#ffffff' }, cape: { style: 'tattered', color: '#fde047', trim: '#7f1d1d', len: 1.4 }, shoulders: { style: 'spike', color: '#ffffff', trim: '#15803d' }, emblem: { shape: 'heart', color: '#7f1d1d' }, glow: 1 }, backEffect: 'sun-disc', backColor: '#fde047', backColor2: '#ffffff' }),
};
