import type { TierSheet } from './tier-gear';
import { S, wp } from './tier-gear-dsl';

// #1-#16: Kirito, Uzui, Ace, Guts, Kokushibo, Escanor, Sanemi, Zenitsu, Maka, Asuna, Minato, Vegeta, Giyu, Zoro, Levi, Gojo
export const TIER_GEAR_B: TierSheet = {
  // Kirito: Beater (plain sword, black coat) → Black Swordsman dual-wield → Spriggan (green) → Star-King (white-gold)
  azure_blade: S({}, {
    kit: { collar: { style: 'high', color: '#111827' }, armor: { kind: 'light', color: '#475569', trim: '#94a3b8' }, sash: '#475569', belt: '#334155', bracers: '#1f2937' },
    weapon: wp(['#334155', '#94a3b8', '#e2e8f0', '#ffffff']),
  }, {
    kit: { collar: { style: 'high', color: '#0b0e16' }, armor: { kind: 'light', color: '#1f2937', trim: '#38bdf8' }, cape: { style: 'cloak', color: '#0b0e16', trim: '#38bdf8', len: 1.1 }, belt: '#0ea5e9', bracers: '#0b0e16', legguards: '#0b0e16' },
    weapon: wp(['#1e293b', '#0284c7', '#7dd3fc', '#ffffff'], { enchant: 'wind', enchantColor: '#38bdf8' }),
  }, {
    hairColor: '#052e16', hairHighlight: '#22c55e',
    kit: { collar: { style: 'high', color: '#052e16' }, armor: { kind: 'plate', color: '#064e3b', trim: '#4ade80' }, cape: { style: 'tattered', color: '#022c22', trim: '#22c55e', len: 1.1 }, shoulders: { style: 'spike', color: '#064e3b', trim: '#4ade80' }, bracers: '#064e3b', legguards: '#064e3b', glow: 0.3 },
    weapon: wp(['#052e16', '#16a34a', '#86efac', '#ffffff'], { enchant: 'leaf', enchantColor: '#4ade80', enchantColor2: '#bbf7d0', len: 1.08 }),
  }, {
    hairColor: '#f8fafc', hairHighlight: '#e0f2fe',
    kit: { collar: { style: 'high', color: '#f8fafc' }, armor: { kind: 'full', color: '#e0f2fe', trim: '#facc15' }, cape: { style: 'twin', color: '#f8fafc', trim: '#facc15', len: 1.2 }, shoulders: { style: 'plate', color: '#e0f2fe', trim: '#facc15' }, emblem: { shape: 'star', color: '#facc15' }, gauntlets: '#e0f2fe', legguards: '#e0f2fe', glow: 0.6 },
    weapon: wp(['#1e293b', '#38bdf8', '#e0f2fe', '#ffffff'], { enchant: 'holy', enchantColor: '#7dd3fc', enchantColor2: '#fde047', len: 1.15, wid: 1.2, glowing: true }),
    backColor: '#7dd3fc', backColor2: '#fde047',
  }),

  // Uzui Tengen: shinobi peacock (headband, jewels) → Sound Hashira flashy gems → Marks, full jewel armour
  crimson_moon: S({ headgear: 'headband', gearColor: '#fde047', marks: 'tengenPaint', expression: 'smirk', eyeStyle: 'sharp' }, {
    kit: { collar: { style: 'high', color: '#e2e8f0' }, armor: { kind: 'light', color: '#1f2937', trim: '#e2e8f0' }, bracers: '#e2e8f0', belt: '#fde047' },
    weapon: wp(['#475569', '#64748b', '#cbd5e1', '#ffffff']),
  }, {
    kit: { collar: { style: 'high', color: '#e2e8f0' }, armor: { kind: 'plate', color: '#1f2937', trim: '#fde047' }, shoulders: { style: 'plate', color: '#fde047', trim: '#ef4444' }, bracers: '#fde047', belt: '#fde047', glow: 0.3 },
    weapon: wp(['#7f1d1d', '#475569', '#e2e8f0', '#fecaca'], { enchant: 'sound', enchantColor: '#fb7185', enchantColor2: '#fde047', len: 1.08 }),
    backEffect: 'orbs', backColor: '#fb7185', backColor2: '#fde047',
  }, {
    headgear: 'sunCrown', gearColor: '#fde047',
    kit: { collar: { style: 'high', color: '#fde047' }, armor: { kind: 'plate', color: '#9d174d', trim: '#fde047' }, shoulders: { style: 'spike', color: '#fde047', trim: '#ef4444' }, cape: { style: 'twin', color: '#be123c', trim: '#fde047', len: 0.9 }, bracers: '#fde047', legguards: '#fde047', glow: 0.5 },
    weapon: wp(['#7f1d1d', '#be123c', '#fda4af', '#fef08a'], { enchant: 'sound', enchantColor: '#fda4af', enchantColor2: '#fde047', len: 1.15, wid: 1.2 }),
    backEffect: 'orbs', backColor: '#fda4af', backColor2: '#fde047',
  }, {
    headgear: 'sunCrown', gearColor: '#ffffff',
    kit: { collar: { style: 'fur', color: '#fde047' }, armor: { kind: 'full', color: '#fde047', trim: '#be123c' }, shoulders: { style: 'gear', color: '#fde047', trim: '#be123c' }, cape: { style: 'twin', color: '#fef3c7', trim: '#fbbf24', len: 1.05 }, emblem: { shape: 'diamond', color: '#be123c' }, gauntlets: '#fde047', legguards: '#fde047', glow: 0.8 },
    weapon: wp(['#fde047', '#fbbf24', '#ffffff', '#fffbeb'], { enchant: 'sound', enchantColor: '#ffffff', enchantColor2: '#fbbf24', len: 1.25, wid: 1.4, glowing: true }),
    backEffect: 'halo-double', backColor: '#fbbf24', backColor2: '#ffffff',
  }),

  // Ace: cowboy hat + orange shorts pirate → Mera Mera fire fists → Whitebeard commander → Entei sun
  flame_brawler: S({}, {
    kit: { collar: { style: 'open', color: '#dc2626' }, belt: '#facc15', sash: '#facc15', bracers: '#f97316' },
    weapon: wp(['#7c2d12', '#f97316', '#fde047', '#ffffff'], { enchant: 'flame', enchantColor: '#f97316', enchantColor2: '#fde047' }),
  }, {
    kit: { belt: '#facc15', bracers: '#7c2d12', shoulders: { style: 'flame', color: '#f97316', trim: '#fde047' }, glow: 0.2 },
    weapon: wp(['#7c2d12', '#f97316', '#fde047', '#ffffff'], { enchant: 'flame', enchantColor: '#fb923c', enchantColor2: '#fef08a' }),
  }, {
    kit: { belt: '#facc15', bracers: '#7f1d1d', shoulders: { style: 'flame', color: '#ef4444', trim: '#fde047' }, cape: { style: 'mantle', color: '#7f1d1d', trim: '#fde047' }, emblem: { shape: 'flame', color: '#fde047' }, glow: 0.4 },
    weapon: wp(['#7c2d12', '#ef4444', '#fde047', '#ffffff'], { enchant: 'flame', enchantColor: '#ef4444', enchantColor2: '#fde047' }),
  }, {
    kit: { belt: '#fde047', gauntlets: '#f97316', shoulders: { style: 'flame', color: '#fb923c', trim: '#ffffff' }, cape: { style: 'tattered', color: '#c2410c', trim: '#fde047', len: 0.9 }, emblem: { shape: 'flame', color: '#ffffff' }, glow: 0.8 },
    weapon: wp(['#7c2d12', '#fb923c', '#ffffff', '#ffffff'], { enchant: 'sun', enchantColor: '#fde047', enchantColor2: '#ffffff', glowing: true }),
    backColor: '#fb923c', backColor2: '#fde047',
  }),

  // Guts: mercenary → Black Swordsman (cloak, prosthetic arm) → Dragonslayer → Berserker armour
  steel_vanguard: S({}, {
    kit: { armor: { kind: 'light', color: '#78350f', trim: '#a8a29e' }, belt: '#451a03', bracers: '#57534e' },
    weapon: wp(['#451a03', '#a8a29e', '#e7e5e4', '#ffffff'], { len: 1, wid: 1 }),
  }, {
    kit: { armor: { kind: 'plate', color: '#1c1917', trim: '#78716c' }, cape: { style: 'tattered', color: '#0c0a09', trim: '#44403c', len: 1.1 }, shoulders: { style: 'plate', color: '#292524', trim: '#78716c' }, bracers: '#1c1917', gauntlets: '#57534e' },
    weapon: wp(['#292524', '#52525b', '#d4d4d8', '#ffffff'], { len: 1.05, wid: 1.1 }),
  }, {
    kit: { armor: { kind: 'plate', color: '#1c1917', trim: '#a8a29e' }, cape: { style: 'tattered', color: '#09090b', trim: '#44403c', len: 1.2 }, shoulders: { style: 'spike', color: '#292524', trim: '#a8a29e' }, gauntlets: '#44403c', legguards: '#292524' },
    weapon: wp(['#292524', '#3f3f46', '#fca5a5', '#ef4444'], { len: 1.1, wid: 1.15, enchant: 'blood', enchantColor: '#dc2626', enchantColor2: '#fecaca' }),
  }, {
    kit: { armor: { kind: 'full', color: '#18181b', trim: '#dc2626' }, cape: { style: 'tattered', color: '#450a0a', trim: '#7f1d1d', len: 1.25 }, shoulders: { style: 'spike', color: '#18181b', trim: '#dc2626' }, gauntlets: '#18181b', legguards: '#18181b', emblem: { shape: 'eye', color: '#dc2626' }, glow: 0.5 },
    weapon: wp(['#18181b', '#27272a', '#ef4444', '#fecaca'], { len: 1.2, wid: 1.25, enchant: 'blood', enchantColor: '#ef4444', enchantColor2: '#fecaca', glowing: true }),
    backColor: '#ef4444', backColor2: '#7f1d1d',
  }),

  // Kokushibo: samurai of the Moon → six-eyed Upper Moon One → crescent moon blade → demon-king moon
  lunar_samurai: S({ marks: 'kokushiboMarks' }, {
    eyeStyle: 'sharp', expression: 'fierce',
    kit: { armor: { kind: 'light', color: '#334155', trim: '#cbd5e1' }, sash: '#475569', belt: '#22d3ee', bracers: '#1e293b' },
    weapon: wp(['#1e1b4b', '#cbd5e1', '#e2e8f0', '#ffffff']),
  }, {
    headgear: 'none', eyeColor: '#facc15', eyeStyle: 'sixEyes', expression: 'menace',
    kit: { armor: { kind: 'plate', color: '#312e81', trim: '#c4b5fd' }, cape: { style: 'twin', color: '#1e1b4b', trim: '#8b5cf6', len: 1.1 }, shoulders: { style: 'plate', color: '#4338ca', trim: '#c4b5fd' }, pattern: { kind: 'clouds', a: '#312e81', b: '#8b5cf6', on: 'cape' }, bracers: '#312e81' },
    weapon: wp(['#1e1b4b', '#4c1d95', '#a78bfa', '#ede9fe'], { enchant: 'void', enchantColor: '#a78bfa', enchantColor2: '#e9d5ff', len: 1.1 }),
  }, {
    hairColor: '#1e1b4b', eyeColor: '#facc15', eyeStyle: 'sixEyes', expression: 'menace',
    kit: { armor: { kind: 'plate', color: '#312e81', trim: '#e9d5ff' }, cape: { style: 'tattered', color: '#1e1b4b', trim: '#a78bfa', len: 1.25 }, shoulders: { style: 'spike', color: '#4338ca', trim: '#e9d5ff' }, emblem: { shape: 'moon', color: '#e9d5ff' }, gauntlets: '#312e81', glow: 0.4 },
    weapon: wp(['#1e1b4b', '#4338ca', '#c4b5fd', '#ffffff'], { enchant: 'void', enchantColor: '#c4b5fd', enchantColor2: '#ffffff', len: 1.25, wid: 1.4 }),
    backEffect: 'moon-disc', backColor: '#c4b5fd', backColor2: '#ffffff',
  }, {
    hairColor: '#0f0a1e', eyeColor: '#ef4444', eyeStyle: 'sixEyes', expression: 'menace', headgear: 'dragonHorns', gearColor: '#c4b5fd',
    kit: { armor: { kind: 'full', color: '#1e1b4b', trim: '#fef08a' }, cape: { style: 'tattered', color: '#0f0a1e', trim: '#8b5cf6', len: 1.35 }, shoulders: { style: 'spike', color: '#312e81', trim: '#fef08a' }, emblem: { shape: 'moon', color: '#fef08a' }, gauntlets: '#1e1b4b', legguards: '#1e1b4b', glow: 0.7 },
    weapon: wp(['#0f0a1e', '#312e81', '#e9d5ff', '#fef08a'], { enchant: 'void', enchantColor: '#e9d5ff', enchantColor2: '#fef08a', len: 1.4, wid: 1.6, glowing: true }),
    backEffect: 'moon-disc', backColor: '#fef08a', backColor2: '#c4b5fd',
  }),

  // Escanor: pudgy sinner → Pride, noon sun lion → The One, sun god
  solar_flux: S({}, {
    kit: { shoulders: { style: 'fur', color: '#78350f', trim: '#fcd34d' }, belt: '#78350f', bracers: '#92400e' },
    weapon: wp(['#78350f', '#92400e', '#fcd34d', '#fef3c7'], { enchant: 'sun', enchantColor: '#fbbf24', enchantColor2: '#fef3c7' }),
  }, {
    headgear: 'crestHelm', gearColor: '#fbbf24',
    kit: { armor: { kind: 'plate', color: '#d97706', trim: '#fde047' }, shoulders: { style: 'spike', color: '#fbbf24', trim: '#fff7ed' }, cape: { style: 'cloak', color: '#7c2d12', trim: '#fbbf24', len: 1.1 }, emblem: { shape: 'flame', color: '#fff7ed' }, gauntlets: '#d97706', glow: 0.5 },
    weapon: wp(['#7c2d12', '#d97706', '#fde047', '#ffffff'], { enchant: 'sun', enchantColor: '#fb923c', enchantColor2: '#fff7ed', len: 1.25, wid: 1.4 }),
    backEffect: 'sun-disc', backColor: '#fbbf24', backColor2: '#fff7ed',
  }, {
    headgear: 'sunCrown', gearColor: '#fff7ed', hairColor: '#fde047',
    kit: { armor: { kind: 'full', color: '#f59e0b', trim: '#fffbeb' }, shoulders: { style: 'flame', color: '#fbbf24', trim: '#ffffff' }, cape: { style: 'tattered', color: '#b45309', trim: '#fffbeb', len: 1.3 }, emblem: { shape: 'flame', color: '#ffffff' }, gauntlets: '#f59e0b', legguards: '#f59e0b', glow: 0.8 },
    weapon: wp(['#78350f', '#f59e0b', '#fff7ed', '#ffffff'], { enchant: 'sun', enchantColor: '#fde047', enchantColor2: '#ffffff', len: 1.45, wid: 1.7, glowing: true }),
    backEffect: 'sun-disc', backColor: '#fde047', backColor2: '#ffffff',
  }, {
    headgear: 'sunCrown', gearColor: '#ffffff', hairColor: '#fff7ed',
    kit: { armor: { kind: 'full', color: '#fde68a', trim: '#ffffff' }, shoulders: { style: 'flame', color: '#ffffff', trim: '#fde047' }, cape: { style: 'tattered', color: '#fde68a', trim: '#ffffff', len: 1.4 }, emblem: { shape: 'star', color: '#ffffff' }, gauntlets: '#fde68a', legguards: '#fde68a', glow: 1 },
    weapon: wp(['#ffffff', '#fef3c7', '#ffffff', '#ffffff'], { enchant: 'sun', enchantColor: '#ffffff', enchantColor2: '#fde047', len: 1.6, wid: 2, glowing: true }),
    backEffect: 'halo-double', backColor: '#ffffff', backColor2: '#fde047',
  }),

  // Sanemi: scarred wind pillar (open uniform, no sleeves) → Wind breath mark → Transparent World gale
  emerald_saber: S({ hairColor: '#f1f5f9', marks: 'multiScars', eyeStyle: 'sharp' }, {
    expression: 'smirk',
    kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#059669', len: 0.9 }, pattern: { kind: 'stripes', a: '#f8fafc', b: '#059669', on: 'cape' }, collar: { style: 'open', color: '#111827' }, belt: '#f8fafc', legguards: '#e2e8f0' },
    weapon: wp(['#052e16', '#059669', '#6ee7b7', '#ffffff'], { enchant: 'wind', enchantColor: '#34d399' }),
  }, {
    expression: 'smirk',
    kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#047857', len: 1 }, pattern: { kind: 'clouds', a: '#f8fafc', b: '#10b981', on: 'cape' }, armor: { kind: 'light', color: '#064e3b', trim: '#6ee7b7' }, collar: { style: 'open', color: '#111827' }, bracers: '#064e3b', belt: '#f8fafc' },
    weapon: wp(['#052e16', '#047857', '#a7f3d0', '#ffffff'], { enchant: 'wind', enchantColor: '#6ee7b7', len: 1.1 }),
    backEffect: 'wind-ring', backColor: '#6ee7b7', backColor2: '#ffffff',
  }, {
    expression: 'menace',
    kit: { cape: { style: 'haori', color: '#ecfdf5', trim: '#10b981', len: 1.1 }, pattern: { kind: 'clouds', a: '#ecfdf5', b: '#34d399', on: 'cape' }, armor: { kind: 'plate', color: '#065f46', trim: '#a7f3d0' }, shoulders: { style: 'plate', color: '#34d399', trim: '#ecfdf5' }, collar: { style: 'open', color: '#111827' }, gauntlets: '#065f46', glow: 0.4 },
    weapon: wp(['#052e16', '#059669', '#d1fae5', '#ffffff'], { enchant: 'wind', enchantColor: '#a7f3d0', enchantColor2: '#ffffff', len: 1.2, wid: 1.2 }),
    backEffect: 'wind-ring', backColor: '#a7f3d0', backColor2: '#ffffff',
  }, {
    hairColor: '#ffffff', eyeColor: '#d1fae5', expression: 'menace',
    kit: { cape: { style: 'haori', color: '#ffffff', trim: '#34d399', len: 1.2 }, pattern: { kind: 'clouds', a: '#ffffff', b: '#a7f3d0', on: 'cape' }, armor: { kind: 'full', color: '#d1fae5', trim: '#10b981' }, shoulders: { style: 'plate', color: '#a7f3d0', trim: '#ffffff' }, emblem: { shape: 'cross', color: '#10b981' }, gauntlets: '#d1fae5', legguards: '#d1fae5', glow: 0.8 },
    weapon: wp(['#064e3b', '#a7f3d0', '#ffffff', '#ffffff'], { enchant: 'wind', enchantColor: '#ffffff', enchantColor2: '#6ee7b7', len: 1.35, wid: 1.4, glowing: true }),
    backEffect: 'wind-ring', backColor: '#ffffff', backColor2: '#6ee7b7',
  }),

  // Zenitsu: sleepy trainee (triangle haori, yellow hair) → Thunder Breathing → Thunder God (full lightning)
  thunder_ronin: S({ hairColor: '#facc15' }, {
    kit: { cape: { style: 'haori', color: '#f59e0b', trim: '#fde047', len: 0.9 }, pattern: { kind: 'triangles', a: '#f59e0b', b: '#fde047', on: 'both' }, belt: '#f8fafc', legguards: '#e2e8f0' },
    weapon: wp(['#422006', '#a16207', '#fde047', '#ffffff'], { enchant: 'bolt', enchantColor: '#facc15' }),
  }, {
    kit: { cape: { style: 'haori', color: '#f59e0b', trim: '#fde047', len: 1 }, pattern: { kind: 'triangles', a: '#f59e0b', b: '#fde047', on: 'both' }, armor: { kind: 'light', color: '#1f2937', trim: '#fde047' }, belt: '#f8fafc', bracers: '#e2e8f0' },
    weapon: wp(['#422006', '#ca8a04', '#fef08a', '#ffffff'], { enchant: 'bolt', enchantColor: '#fde047', enchantColor2: '#ffffff', len: 1.08 }),
    backEffect: 'bolts', backColor: '#fde047', backColor2: '#ffffff',
  }, {
    kit: { cape: { style: 'haori', color: '#fbbf24', trim: '#ffffff', len: 1.1 }, pattern: { kind: 'triangles', a: '#fbbf24', b: '#fffbeb', on: 'both' }, armor: { kind: 'plate', color: '#1c1917', trim: '#fde047' }, shoulders: { style: 'spike', color: '#fde047', trim: '#ffffff' }, gauntlets: '#78350f', glow: 0.5 },
    weapon: wp(['#422006', '#eab308', '#fef9c3', '#ffffff'], { enchant: 'bolt', enchantColor: '#fef08a', enchantColor2: '#ffffff', len: 1.18, wid: 1.2, glowing: true }),
    backEffect: 'bolts', backColor: '#fef08a', backColor2: '#ffffff',
  }, {
    hairColor: '#fde047', hairHighlight: '#ffffff', eyeColor: '#fef9c3',
    kit: { cape: { style: 'haori', color: '#fffbeb', trim: '#fbbf24', len: 1.2 }, pattern: { kind: 'flames', a: '#fffbeb', b: '#fbbf24', on: 'both' }, armor: { kind: 'full', color: '#fef08a', trim: '#ffffff' }, shoulders: { style: 'spike', color: '#ffffff', trim: '#fde047' }, emblem: { shape: 'bolt', color: '#ffffff' }, gauntlets: '#fde047', legguards: '#fde047', glow: 1 },
    weapon: wp(['#ffffff', '#fde047', '#ffffff', '#ffffff'], { enchant: 'bolt', enchantColor: '#ffffff', enchantColor2: '#fde047', len: 1.3, wid: 1.5, glowing: true }),
    backEffect: 'bolts', backColor: '#ffffff', backColor2: '#fde047',
  }),
};
