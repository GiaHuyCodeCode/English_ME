import type { TierSheet } from './tier-gear';
import { G } from './tier-gear-dsl';

// #53-#70: Naruto … Yor (Tanjiro #61 lives in tier-gear-a.ts)
export const TIER_GEAR_F: TierSheet = {
  // Naruto: orange tracksuit & forehead protector → Rasengan (jonin vest) → Sage cloak → Kurama chakra cloak
  nine_tails: G({ style: 'ninja', main: '#f97316', trim: '#1e3a8a', accent: '#fde047', el: 'wind' },
    { kit: { collar: { style: 'high', color: '#1e3a8a' }, armor: { kind: 'light', color: '#f97316', trim: '#1e3a8a' }, bracers: '#1e3a8a', legguards: '#e2e8f0' } },
    { kit: { collar: { style: 'high', color: '#1e3a8a' }, armor: { kind: 'plate', color: '#f97316', trim: '#1e3a8a' }, bracers: '#e2e8f0', scarf: '#f97316' }, weapon: { enchant: 'orbit', enchantColor: '#60a5fa', enchantColor2: '#ffffff' } },
    { kit: { cape: { style: 'haori', color: '#dc2626', trim: '#111827', len: 1.15 }, pattern: { kind: 'flames', a: '#dc2626', b: '#111827', on: 'cape' }, armor: { kind: 'plate', color: '#f97316', trim: '#111827' }, shoulders: { style: 'pad', color: '#7f1d1d', trim: '#facc15' }, glow: 0.4 }, backEffect: 'orbs', backColor: '#f59e0b', backColor2: '#111827' },
    { kit: { cape: { style: 'haori', color: '#facc15', trim: '#111827', len: 1.3 }, pattern: { kind: 'flames', a: '#facc15', b: '#f97316', on: 'cape' }, armor: { kind: 'full', color: '#f59e0b', trim: '#111827' }, shoulders: { style: 'flame', color: '#fde047', trim: '#ffffff' }, emblem: { shape: 'spiral', color: '#111827' }, glow: 1 } }),

  // Goku: orange gi & blue undershirt → Super Saiyan battle-torn gi → blue gi → Ultra Instinct
  sun_saiyan: G({ style: 'martial', main: '#f97316', trim: '#1d4ed8', accent: '#facc15', el: 'orbit', unarmed: true },
    { kit: { collar: { style: 'open', color: '#1d4ed8' }, tabard: ['#f97316', '#1d4ed8'], belt: '#1d4ed8', bracers: '#1d4ed8', legguards: '#1d4ed8' } },
    { kit: { collar: { style: 'open', color: '#1d4ed8' }, tabard: ['#ea580c', '#1d4ed8'], belt: '#1d4ed8', bracers: '#1d4ed8', legguards: '#1d4ed8', shoulders: { style: 'flame', color: '#facc15', trim: '#fff7ed' } }, backEffect: 'flames', backColor: '#facc15', backColor2: '#fff7ed' },
    { kit: { collar: { style: 'open', color: '#1d4ed8' }, tabard: ['#1d4ed8', '#e0f2fe'], belt: '#ea580c', bracers: '#ea580c', legguards: '#ea580c', shoulders: { style: 'flame', color: '#38bdf8', trim: '#e0f2fe' }, glow: 0.6 }, backEffect: 'flames', backColor: '#38bdf8', backColor2: '#e0f2fe' },
    { kit: { collar: { style: 'open', color: '#e2e8f0' }, tabard: ['#e2e8f0', '#1d4ed8'], belt: '#1d4ed8', gauntlets: '#e2e8f0', legguards: '#e2e8f0', shoulders: { style: 'flame', color: '#ffffff', trim: '#bae6fd' }, emblem: { shape: 'diamond', color: '#1d4ed8' }, glow: 1 }, backEffect: 'halo-double', backColor: '#e2e8f0', backColor2: '#ffffff' }),

  // Luffy: red vest & sandals → Gear 2 (steam) → Gear 4 haki-black → Gear 5 Nika white
  rubber_captain: G({ style: 'martial', main: '#dc2626', trim: '#facc15', accent: '#f8fafc', el: 'wind', unarmed: true },
    { kit: { sash: '#facc15', belt: '#facc15', legguards: '#78350f' } },
    { kit: { sash: '#facc15', belt: '#facc15', legguards: '#78350f', bracers: '#fda4af' }, weapon: { enchant: 'wind', enchantColor: '#fecaca', enchantColor2: '#ffffff' }, backEffect: 'snow', backColor: '#fecaca', backColor2: '#ffffff' },
    { kit: { sash: '#facc15', belt: '#facc15', gauntlets: '#1e1b4b', legguards: '#1e1b4b', shoulders: { style: 'plate', color: '#1e1b4b', trim: '#ef4444' } }, weapon: { enchant: 'void', enchantColor: '#4338ca', enchantColor2: '#ef4444' } },
    { kit: { sash: '#f8fafc', belt: '#f8fafc', gauntlets: '#f8fafc', legguards: '#f8fafc', scarf: '#f8fafc', shoulders: { style: 'fur', color: '#ffffff', trim: '#e0f2fe' }, glow: 0.9 }, weapon: { enchant: 'sound', enchantColor: '#ffffff', enchantColor2: '#a855f7' } }),

  // Ichigo: shihakusho → Bankai (tattered long coat) → Hollow mask → Vasto-Lorde white
  soul_swordsman: G({ style: 'robe', main: '#111827', trim: '#f8fafc', accent: '#ef4444', el: 'void' },
    { kit: { tabard: ['#111827', '#f8fafc'], collar: { style: 'open', color: '#f8fafc' }, sash: '#f8fafc' } },
    { kit: { tabard: ['#111827', '#dc2626'], cape: { style: 'tattered', color: '#09090b', trim: '#dc2626', len: 1.1 }, bracers: '#dc2626', collar: { style: 'open', color: '#f8fafc' } }, weapon: { enchant: 'void', enchantColor: '#dc2626', enchantColor2: '#fecaca' } },
    { kit: { tabard: ['#111827', '#ef4444'], cape: { style: 'tattered', color: '#09090b', trim: '#ef4444', len: 1.25 }, shoulders: { style: 'spike', color: '#111827', trim: '#ef4444' }, bracers: '#ef4444', glow: 0.5 }, weapon: { enchant: 'void', enchantColor: '#ef4444', enchantColor2: '#ffffff' } },
    { kit: { tabard: ['#f8fafc', '#ef4444'], cape: { style: 'tattered', color: '#f8fafc', trim: '#ef4444', len: 1.4 }, armor: { kind: 'full', color: '#f8fafc', trim: '#ef4444' }, shoulders: { style: 'spike', color: '#f8fafc', trim: '#ef4444' }, emblem: { shape: 'x', color: '#ef4444' }, glow: 1 }, weapon: { enchant: 'void', enchantColor: '#ffffff', enchantColor2: '#ef4444' } }),

  // Kakashi: mask & slanted headband → Sharingan → Mangekyo → perfect Susanoo
  scarlet_sharingan: G({ style: 'ninja', main: '#3f6212', trim: '#e2e8f0', accent: '#818cf8', el: 'bolt' },
    { headgear: 'faceMask', gearColor: '#1e293b', kit: { armor: { kind: 'light', color: '#3f6212', trim: '#e2e8f0' }, collar: { style: 'high', color: '#1e3a8a' }, bracers: '#1e293b', belt: '#1e293b' }, weapon: { enchant: 'bolt', enchantColor: '#60a5fa' } },
    { headgear: 'faceMask', gearColor: '#1e293b', eyeColor: '#dc2626', kit: { armor: { kind: 'plate', color: '#3f6212', trim: '#e2e8f0' }, collar: { style: 'high', color: '#1e3a8a' }, bracers: '#1e293b' }, weapon: { enchant: 'bolt', enchantColor: '#60a5fa', enchantColor2: '#ffffff' } },
    { headgear: 'faceMask', gearColor: '#1e293b', eyeColor: '#dc2626', kit: { armor: { kind: 'plate', color: '#1e293b', trim: '#818cf8' }, cape: { style: 'haori', color: '#1e293b', trim: '#818cf8', len: 1.1 }, shoulders: { style: 'pad', color: '#3f6212', trim: '#e2e8f0' }, glow: 0.4 }, backEffect: 'orbs', backColor: '#818cf8', backColor2: '#dc2626' },
    { headgear: 'faceMask', gearColor: '#1e293b', eyeColor: '#f43f5e', kit: { armor: { kind: 'full', color: '#312e81', trim: '#c7d2fe' }, cape: { style: 'haori', color: '#1e1b4b', trim: '#c7d2fe', len: 1.3 }, shoulders: { style: 'plate', color: '#4338ca', trim: '#c7d2fe' }, emblem: { shape: 'eye', color: '#f43f5e' }, glow: 0.8 }, backEffect: 'susanoo', backColor: '#818cf8', backColor2: '#e0e7ff' }),

  // Natsu: scaly white scarf & sleeveless vest → Dragon Force → Lightning Flame Dragon → E.N.D. (horns, black coat)
  fire_fairy: G({ style: 'martial', main: '#0f172a', trim: '#facc15', accent: '#f97316', el: 'flame', unarmed: true },
    { kit: { collar: { style: 'scarf', color: '#f8fafc' }, tabard: ['#0f172a', '#facc15'], sash: '#facc15', bracers: '#e2e8f0', legguards: '#e2e8f0' } },
    { kit: { collar: { style: 'scarf', color: '#f8fafc' }, tabard: ['#0f172a', '#facc15'], sash: '#facc15', gauntlets: '#e2e8f0', shoulders: { style: 'flame', color: '#f97316', trim: '#fde047' } }, backEffect: 'flames', backColor: '#f97316', backColor2: '#fde047' },
    { kit: { collar: { style: 'scarf', color: '#f8fafc' }, tabard: ['#0f172a', '#facc15'], shoulders: { style: 'spike', color: '#f97316', trim: '#facc15' }, gauntlets: '#7c2d12', glow: 0.6 }, backEffect: 'bolts', backColor: '#facc15', backColor2: '#f97316' },
    { headgear: 'dragonHorns', gearColor: '#111827', eyeColor: '#ef4444', kit: { collar: { style: 'scarf', color: '#1f2937' }, cape: { style: 'tattered', color: '#09090b', trim: '#dc2626', len: 1.3 }, armor: { kind: 'plate', color: '#111827', trim: '#dc2626' }, shoulders: { style: 'spike', color: '#111827', trim: '#ef4444' }, gauntlets: '#111827', emblem: { shape: 'flame', color: '#ef4444' }, glow: 1 }, backEffect: 'flames', backColor: '#ef4444', backColor2: '#111827' }),

  // Eren: Survey Corps jacket & ODM → Attack Titan (steam) → Founding Titan spine → The Rumbling
  titan_heir: G({ style: 'armor', main: '#166534', trim: '#78350f', accent: '#f97316', el: 'wind' },
    { kit: { cape: { style: 'cloak', color: '#166534', trim: '#e2e8f0', len: 0.9 }, emblem: { shape: 'cross', color: '#e2e8f0' }, armor: { kind: 'light', color: '#78350f', trim: '#a16207' }, collar: { style: 'scarf', color: '#f8fafc' } } },
    { kit: { cape: { style: 'cloak', color: '#166534', trim: '#e2e8f0', len: 1 }, emblem: { shape: 'cross', color: '#e2e8f0' }, armor: { kind: 'plate', color: '#78350f', trim: '#a16207' }, collar: { style: 'scarf', color: '#f8fafc' } }, backEffect: 'snow', backColor: '#fed7aa', backColor2: '#ffffff' },
    { eyeColor: '#fde047', kit: { cape: { style: 'tattered', color: '#14532d', trim: '#f97316', len: 1.15 }, armor: { kind: 'plate', color: '#44403c', trim: '#f97316' }, shoulders: { style: 'spike', color: '#57534e', trim: '#f97316' }, glow: 0.4 }, backEffect: 'rods', backColor: '#e7e5e4', backColor2: '#f97316' },
    { eyeColor: '#fde047', kit: { cape: { style: 'tattered', color: '#0c0a09', trim: '#dc2626', len: 1.4 }, armor: { kind: 'full', color: '#292524', trim: '#f97316' }, shoulders: { style: 'spike', color: '#44403c', trim: '#f97316' }, emblem: { shape: 'x', color: '#f97316' }, glow: 0.8 }, backEffect: 'dragon-coil', backColor: '#a8a29e', backColor2: '#f97316' }),

  // Kurapika: Kurta blue tabard → scarlet eyes → Chain Jail → Emperor Time
  hunters_chain: G({ style: 'mage', main: '#1d4ed8', trim: '#facc15', accent: '#ef4444', el: 'chain' },
    { kit: { tabard: ['#1d4ed8', '#f8fafc'], collar: { style: 'high', color: '#f8fafc' }, belt: '#facc15', bracers: '#facc15' } },
    { eyeColor: '#dc2626', kit: { tabard: ['#1d4ed8', '#facc15'], cape: { style: 'twin', color: '#1e3a8a', trim: '#facc15', len: 0.85 }, collar: { style: 'high', color: '#f8fafc' }, bracers: '#facc15' }, backEffect: 'chains', backColor: '#facc15', backColor2: '#e2e8f0' },
    { eyeColor: '#ef4444', kit: { tabard: ['#1e40af', '#facc15'], cape: { style: 'twin', color: '#1e3a8a', trim: '#facc15', len: 1.1 }, shoulders: { style: 'epaulette', color: '#facc15', trim: '#1d4ed8' }, emblem: { shape: 'cross', color: '#ef4444' }, glow: 0.4 }, backEffect: 'chains', backColor: '#ef4444', backColor2: '#facc15' },
    { eyeColor: '#fecaca', hairColor: '#fde047', kit: { tabard: ['#1e3a8a', '#fde047'], cape: { style: 'twin', color: '#172554', trim: '#fde047', len: 1.3 }, shoulders: { style: 'spike', color: '#fde047', trim: '#1d4ed8' }, emblem: { shape: 'eye', color: '#ef4444' }, glow: 0.9 }, backEffect: 'chains', backColor: '#ef4444', backColor2: '#fde047' }),

  // Muichiro: mist haori with cloud trim → Mist mark → Transparent World → memories returned
  mist_breath: G({ style: 'robe', main: '#e0f2fe', trim: '#164e63', accent: '#67e8f9', el: 'wind' },
    { kit: { cape: { style: 'haori', color: '#f0f9ff', trim: '#164e63', len: 0.95 }, pattern: { kind: 'clouds', a: '#f0f9ff', b: '#67e8f9', on: 'cape' }, collar: { style: 'high', color: '#111827' }, belt: '#f8fafc' }, weapon: { enchant: 'wind', enchantColor: '#a5f3fc' } },
    { kit: { cape: { style: 'haori', color: '#f0f9ff', trim: '#0e7490', len: 1.05 }, pattern: { kind: 'clouds', a: '#f0f9ff', b: '#67e8f9', on: 'cape' }, armor: { kind: 'light', color: '#111827', trim: '#67e8f9' }, collar: { style: 'high', color: '#111827' } }, backEffect: 'snow', backColor: '#a5f3fc', backColor2: '#ffffff' },
    { eyeColor: '#a5f3fc', kit: { cape: { style: 'haori', color: '#ecfeff', trim: '#22d3ee', len: 1.15 }, pattern: { kind: 'clouds', a: '#ecfeff', b: '#22d3ee', on: 'cape' }, armor: { kind: 'plate', color: '#164e63', trim: '#a5f3fc' }, shoulders: { style: 'pad', color: '#0e7490', trim: '#ecfeff' }, glow: 0.4 }, backEffect: 'wind-ring', backColor: '#67e8f9', backColor2: '#ffffff' },
    { eyeColor: '#ffffff', kit: { cape: { style: 'haori', color: '#ffffff', trim: '#67e8f9', len: 1.3 }, pattern: { kind: 'clouds', a: '#ffffff', b: '#a5f3fc', on: 'cape' }, armor: { kind: 'full', color: '#ecfeff', trim: '#22d3ee' }, shoulders: { style: 'plate', color: '#a5f3fc', trim: '#ffffff' }, emblem: { shape: 'moon', color: '#22d3ee' }, glow: 0.9 }, backEffect: 'wind-ring', backColor: '#ffffff', backColor2: '#67e8f9' }),

  // Shinobu: butterfly hairpin & haori → Wisteria poison → Dragonfly Hexagon → Wisteria Dance
  insect_breath: G({ style: 'robe', main: '#f8fafc', trim: '#7e22ce', accent: '#c084fc', el: 'poison' },
    { headgear: 'hairpin', gearColor: '#a855f7', kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#7e22ce', len: 0.85 }, pattern: { kind: 'clouds', a: '#f8fafc', b: '#d8b4fe', on: 'cape' }, collar: { style: 'high', color: '#111827' }, belt: '#f8fafc' } },
    { headgear: 'hairpin', gearColor: '#c084fc', kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#7e22ce', len: 0.95 }, pattern: { kind: 'clouds', a: '#f8fafc', b: '#c084fc', on: 'cape' }, armor: { kind: 'light', color: '#111827', trim: '#c084fc' }, collar: { style: 'high', color: '#111827' } }, backEffect: 'butterflies', backColor: '#c084fc', backColor2: '#f8fafc' },
    { headgear: 'hairpin', gearColor: '#e9d5ff', kit: { cape: { style: 'haori', color: '#faf5ff', trim: '#9333ea', len: 1.05 }, pattern: { kind: 'clouds', a: '#faf5ff', b: '#c084fc', on: 'cape' }, armor: { kind: 'plate', color: '#4c1d95', trim: '#e9d5ff' }, shoulders: { style: 'flower', color: '#c084fc', trim: '#fde047' }, glow: 0.4 }, backEffect: 'butterflies', backColor: '#a855f7', backColor2: '#fde047' },
    { headgear: 'hairpin', gearColor: '#ffffff', kit: { cape: { style: 'haori', color: '#ffffff', trim: '#a855f7', len: 1.2 }, pattern: { kind: 'clouds', a: '#ffffff', b: '#d8b4fe', on: 'cape' }, armor: { kind: 'full', color: '#581c87', trim: '#f3e8ff' }, shoulders: { style: 'flower', color: '#e9d5ff', trim: '#ffffff' }, emblem: { shape: 'star', color: '#e9d5ff' }, glow: 0.8 }, backEffect: 'butterflies', backColor: '#d8b4fe', backColor2: '#ffffff' }),

  // Mitsuri: pink braids & cut-out uniform → love marks → Cat-legged winding → Swaying Love
  love_breath: G({ style: 'robe', main: '#f9a8d4', trim: '#86efac', accent: '#f472b6', el: 'petal' },
    { kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#86efac', len: 0.8 }, collar: { style: 'open', color: '#86efac' }, belt: '#86efac', bracers: '#e2e8f0' } },
    { headgear: 'ribbon', gearColor: '#f472b6', kit: { cape: { style: 'haori', color: '#fdf2f8', trim: '#86efac', len: 0.95 }, armor: { kind: 'light', color: '#be185d', trim: '#fbcfe8' }, belt: '#86efac' }, backEffect: 'petals', backColor: '#f9a8d4', backColor2: '#86efac' },
    { headgear: 'flowerCrown', gearColor: '#f472b6', kit: { cape: { style: 'haori', color: '#fff1f2', trim: '#4ade80', len: 1.1 }, pattern: { kind: 'dots', a: '#fff1f2', b: '#f9a8d4', on: 'cape' }, armor: { kind: 'plate', color: '#be185d', trim: '#fbcfe8' }, shoulders: { style: 'flower', color: '#f472b6', trim: '#fde047' }, glow: 0.4 }, backEffect: 'petals', backColor: '#f472b6', backColor2: '#86efac' },
    { headgear: 'flowerCrown', gearColor: '#ffffff', kit: { cape: { style: 'haori', color: '#ffffff', trim: '#f472b6', len: 1.25 }, pattern: { kind: 'dots', a: '#ffffff', b: '#f9a8d4', on: 'cape' }, armor: { kind: 'full', color: '#9d174d', trim: '#fbcfe8' }, shoulders: { style: 'flower', color: '#fbcfe8', trim: '#ffffff' }, emblem: { shape: 'heart', color: '#f472b6' }, glow: 0.9 }, backEffect: 'petals', backColor: '#fbcfe8', backColor2: '#4ade80' }),

  // Asta: black-bulls tank & headband → Devil Union (black bandage arm) → Black Asta → Black Divider
  black_clover: G({ style: 'armor', main: '#1f2937', trim: '#f8fafc', accent: '#ef4444', el: 'void' },
    { headgear: 'headband', gearColor: '#111827', kit: { cape: { style: 'mantle', color: '#111827', trim: '#dc2626' }, collar: { style: 'open', color: '#f8fafc' }, bracers: '#e2e8f0', belt: '#111827' } },
    { headgear: 'headband', gearColor: '#111827', kit: { cape: { style: 'cloak', color: '#111827', trim: '#dc2626', len: 1 }, armor: { kind: 'light', color: '#111827', trim: '#ef4444' }, gauntlets: '#111827' }, weapon: { enchant: 'shadow', enchantColor: '#7f1d1d', enchantColor2: '#ef4444' } },
    { headgear: 'headband', gearColor: '#111827', hairColor: '#0b0e16', eyeColor: '#ef4444', kit: { cape: { style: 'tattered', color: '#09090b', trim: '#ef4444', len: 1.15 }, armor: { kind: 'plate', color: '#18181b', trim: '#ef4444' }, shoulders: { style: 'spike', color: '#18181b', trim: '#ef4444' }, gauntlets: '#09090b', glow: 0.5 }, backEffect: 'wings-bat', backColor: '#7f1d1d', backColor2: '#ef4444' },
    { headgear: 'horns', gearColor: '#111827', hairColor: '#0b0e16', eyeColor: '#fecaca', kit: { cape: { style: 'tattered', color: '#09090b', trim: '#ef4444', len: 1.35 }, armor: { kind: 'full', color: '#09090b', trim: '#ef4444' }, shoulders: { style: 'spike', color: '#09090b', trim: '#ef4444' }, gauntlets: '#09090b', emblem: { shape: 'x', color: '#ef4444' }, glow: 1 }, backEffect: 'wings-bat', backColor: '#450a0a', backColor2: '#ef4444' }),

  // Yuno: Golden Dawn green robe → Spirit Dive armour → Zephyr wind armour → Spirit of Zephyr
  wind_yuno: G({ style: 'mage', main: '#166534', trim: '#bbf7d0', accent: '#5cffb0', el: 'wind' },
    { kit: { cape: { style: 'cloak', color: '#166534', trim: '#facc15', len: 0.95 }, collar: { style: 'high', color: '#14532d' }, emblem: { shape: 'cross', color: '#bbf7d0' } } },
    { headgear: 'circlet', gearColor: '#5cffb0', kit: { cape: { style: 'cloak', color: '#14532d', trim: '#5cffb0', len: 1.05 }, armor: { kind: 'light', color: '#166534', trim: '#bbf7d0' }, collar: { style: 'high', color: '#14532d' }, emblem: { shape: 'cross', color: '#bbf7d0' } }, backEffect: 'wind-ring', backColor: '#5cffb0', backColor2: '#ffffff' },
    { headgear: 'circlet', gearColor: '#a7f3d0', kit: { cape: { style: 'twin', color: '#14532d', trim: '#a7f3d0', len: 1.15 }, armor: { kind: 'plate', color: '#15803d', trim: '#a7f3d0' }, shoulders: { style: 'plate', color: '#4ade80', trim: '#ffffff' }, glow: 0.5 }, backEffect: 'wings-feather', backColor: '#5cffb0', backColor2: '#ffffff' },
    { headgear: 'circlet', gearColor: '#ffffff', kit: { cape: { style: 'twin', color: '#bbf7d0', trim: '#ffffff', len: 1.3 }, armor: { kind: 'full', color: '#dcfce7', trim: '#22c55e' }, shoulders: { style: 'plate', color: '#86efac', trim: '#ffffff' }, emblem: { shape: 'cross', color: '#16a34a' }, gauntlets: '#bbf7d0', glow: 1 }, backEffect: 'wings-feather', backColor: '#86efac', backColor2: '#ffffff' }),

  // Izuku: hero suit w/ red shoes → Full Cowl cracks → Gearshift → One-For-All lightning
  hero_academy: G({ style: 'martial', main: '#166534', trim: '#f8fafc', accent: '#4ade80', el: 'bolt', unarmed: true },
    { kit: { tabard: ['#166534', '#f8fafc'], belt: '#f8fafc', gauntlets: '#f8fafc', legguards: '#dc2626', collar: { style: 'high', color: '#f8fafc' } } },
    { headgear: 'faceMask', gearColor: '#e2e8f0', kit: { tabard: ['#166534', '#f8fafc'], belt: '#f8fafc', gauntlets: '#f8fafc', legguards: '#dc2626', collar: { style: 'high', color: '#f8fafc' }, armor: { kind: 'light', color: '#166534', trim: '#4ade80' } }, backEffect: 'bolts', backColor: '#4ade80', backColor2: '#ffffff' },
    { headgear: 'faceMask', gearColor: '#e2e8f0', kit: { tabard: ['#14532d', '#4ade80'], belt: '#f8fafc', gauntlets: '#14532d', legguards: '#dc2626', collar: { style: 'high', color: '#f8fafc' }, shoulders: { style: 'pad', color: '#166534', trim: '#4ade80' }, scarf: '#f8fafc', glow: 0.6 }, backEffect: 'bolts', backColor: '#4ade80', backColor2: '#fde047' },
    { headgear: 'faceMask', gearColor: '#ffffff', eyeColor: '#bbf7d0', kit: { tabard: ['#14532d', '#bbf7d0'], armor: { kind: 'full', color: '#166534', trim: '#bbf7d0' }, belt: '#ffffff', gauntlets: '#4ade80', legguards: '#ef4444', collar: { style: 'high', color: '#ffffff' }, shoulders: { style: 'plate', color: '#4ade80', trim: '#ffffff' }, emblem: { shape: 'bolt', color: '#ffffff' }, glow: 1 }, backEffect: 'bolts', backColor: '#ffffff', backColor2: '#4ade80' }),

  // Bakugo: UA gym kit → grenade gauntlets → armoured costume → King Explosion Murder
  blast_hero: G({ style: 'armor', main: '#f97316', trim: '#111827', accent: '#fde047', el: 'flame' },
    { kit: { collar: { style: 'open', color: '#111827' }, tabard: ['#111827', '#f97316'], bracers: '#f97316', belt: '#111827' } },
    { headgear: 'masquerade', gearColor: '#111827', kit: { armor: { kind: 'light', color: '#111827', trim: '#f97316' }, gauntlets: '#f97316', shoulders: { style: 'plate', color: '#111827', trim: '#f97316' }, legguards: '#111827' }, weapon: { enchant: 'flame', enchantColor: '#f97316', enchantColor2: '#fde047' } },
    { headgear: 'masquerade', gearColor: '#111827', kit: { armor: { kind: 'plate', color: '#111827', trim: '#f97316' }, gauntlets: '#c2410c', shoulders: { style: 'spike', color: '#111827', trim: '#f97316' }, legguards: '#111827', emblem: { shape: 'x', color: '#f97316' }, glow: 0.5 }, backEffect: 'flames', backColor: '#f97316', backColor2: '#fde047' },
    { headgear: 'masquerade', gearColor: '#ffffff', kit: { armor: { kind: 'full', color: '#7c2d12', trim: '#fde047' }, gauntlets: '#c2410c', shoulders: { style: 'spike', color: '#f97316', trim: '#fde047' }, legguards: '#7c2d12', emblem: { shape: 'x', color: '#fde047' }, cape: { style: 'mantle', color: '#111827', trim: '#f97316' }, glow: 1 }, backEffect: 'flames', backColor: '#fde047', backColor2: '#ef4444' }),

  // Uraraka: P.E. kit → pink hero suit → Gravity Armor helm → zero gravity
  gravity_hero: G({ style: 'martial', main: '#f472b6', trim: '#111827', accent: '#fbcfe8', el: 'orbit', unarmed: true },
    { kit: { tabard: ['#f472b6', '#111827'], belt: '#111827', gauntlets: '#f8fafc', collar: { style: 'open', color: '#f8fafc' } } },
    { headgear: 'cap', gearColor: '#111827', kit: { armor: { kind: 'light', color: '#111827', trim: '#f472b6' }, gauntlets: '#f472b6', belt: '#f472b6', legguards: '#f472b6' } },
    { headgear: 'visor', gearColor: '#f472b6', kit: { armor: { kind: 'plate', color: '#111827', trim: '#f472b6' }, shoulders: { style: 'plate', color: '#f472b6', trim: '#111827' }, gauntlets: '#f472b6', legguards: '#f472b6', glow: 0.4 }, backEffect: 'orbs', backColor: '#f472b6', backColor2: '#ffffff' },
    { headgear: 'visor', gearColor: '#ffffff', kit: { armor: { kind: 'full', color: '#831843', trim: '#fbcfe8' }, shoulders: { style: 'plate', color: '#fbcfe8', trim: '#831843' }, gauntlets: '#fbcfe8', legguards: '#fbcfe8', cape: { style: 'twin', color: '#f9a8d4', trim: '#ffffff', len: 1.1 }, glow: 0.9 }, backEffect: 'stars', backColor: '#fbcfe8', backColor2: '#ffffff' }),

  // Yor: black dress & gold hairband → Thorn Princess assassin → silent night → twilight queen
  spy_thorn: G({ style: 'mage', main: '#111827', trim: '#dc2626', accent: '#ef4444', el: 'blood' },
    { headgear: 'hairband', gearColor: '#facc15', kit: { collar: { style: 'open', color: '#dc2626' }, tabard: ['#111827', '#dc2626'], skirt: '#111827', belt: '#facc15' } },
    { headgear: 'hairband', gearColor: '#facc15', kit: { collar: { style: 'high', color: '#111827' }, tabard: ['#111827', '#dc2626'], armor: { kind: 'light', color: '#111827', trim: '#dc2626' }, skirt: '#111827', bracers: '#dc2626' } },
    { headgear: 'hairband', gearColor: '#fde047', kit: { collar: { style: 'high', color: '#111827' }, cape: { style: 'twin', color: '#09090b', trim: '#dc2626', len: 1.1 }, armor: { kind: 'plate', color: '#111827', trim: '#ef4444' }, skirt: '#7f1d1d', shoulders: { style: 'spike', color: '#111827', trim: '#ef4444' }, glow: 0.4 }, backEffect: 'petals', backColor: '#dc2626', backColor2: '#111827' },
    { headgear: 'spikeCrown', gearColor: '#dc2626', kit: { collar: { style: 'ruff', color: '#dc2626' }, cape: { style: 'twin', color: '#09090b', trim: '#ef4444', len: 1.35 }, armor: { kind: 'full', color: '#18181b', trim: '#ef4444' }, skirt: '#450a0a', shoulders: { style: 'spike', color: '#18181b', trim: '#ef4444' }, emblem: { shape: 'heart', color: '#ef4444' }, glow: 0.9 }, backEffect: 'petals', backColor: '#ef4444', backColor2: '#fecaca' }),
};
