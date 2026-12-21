import type { TierSheet } from './tier-gear';
import { S, wp } from './tier-gear-dsl';

// #9-#16: Maka, Asuna, Minato, Vegeta, Giyu, Zoro, Levi, Gojo
export const TIER_GEAR_C: TierSheet = {
  // Maka Albarn: academy uniform & tie → black coat, Soul Eater scythe → Soul Resonance witch-hunter → Black-Blood Kishin hunter
  void_reaper: S({}, {
    headgear: 'ribbon', gearColor: '#facc15',
    kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#f8fafc', '#111827'], emblem: { shape: 'cross', color: '#dc2626' }, skirt: '#eab308', belt: '#111827' },
    weapon: wp(['#111827', '#64748b', '#e2e8f0', '#ffffff'], { enchant: 'orbit', enchantColor: '#c4b5fd' }),
  }, {
    headgear: 'ribbon', gearColor: '#facc15',
    kit: { cape: { style: 'cloak', color: '#111827', trim: '#dc2626', len: 1.1 }, collar: { style: 'open', color: '#f8fafc' }, tabard: ['#f8fafc', '#111827'], emblem: { shape: 'cross', color: '#dc2626' }, skirt: '#eab308', bracers: '#111827' },
    weapon: wp(['#111827', '#475569', '#f8fafc', '#e9d5ff'], { enchant: 'orbit', enchantColor: '#e9d5ff', enchantColor2: '#a78bfa', len: 1.1 }),
  }, {
    headgear: 'none', eyeColor: '#a855f7',
    kit: { cape: { style: 'tattered', color: '#0f0a1e', trim: '#dc2626', len: 1.15 }, collar: { style: 'high', color: '#111827' }, tabard: ['#111827', '#dc2626'], emblem: { shape: 'eye', color: '#f8fafc' }, skirt: '#7f1d1d', shoulders: { style: 'spike', color: '#111827', trim: '#dc2626' }, glow: 0.3 },
    weapon: wp(['#111827', '#7f1d1d', '#fca5a5', '#ffffff'], { enchant: 'blood', enchantColor: '#ef4444', enchantColor2: '#fecaca', len: 1.2 }),
    backEffect: 'wings-bat', backColor: '#ef4444', backColor2: '#111827',
  }, {
    headgear: 'none', eyeColor: '#ef4444',
    kit: { cape: { style: 'tattered', color: '#09090b', trim: '#ef4444', len: 1.3 }, collar: { style: 'high', color: '#09090b' }, armor: { kind: 'plate', color: '#18181b', trim: '#ef4444' }, skirt: '#450a0a', shoulders: { style: 'spike', color: '#18181b', trim: '#ef4444' }, emblem: { shape: 'eye', color: '#ef4444' }, glow: 0.7 },
    weapon: wp(['#09090b', '#450a0a', '#ef4444', '#fecaca'], { enchant: 'blood', enchantColor: '#ef4444', enchantColor2: '#ffffff', len: 1.25, wid: 1.2, glowing: true }),
    backEffect: 'wings-bat', backColor: '#dc2626', backColor2: '#fecaca',
  }),

  // Asuna: Knights of the Blood uniform → vice-commander white-and-red → Flash (silver rapier) → Yuuki's Mother's Rosario (blue-white)
  aurora_valkyrie: S({}, {
    kit: { tabard: ['#f8fafc', '#dc2626'], collar: { style: 'high', color: '#f8fafc' }, armor: { kind: 'light', color: '#f8fafc', trim: '#dc2626' }, belt: '#dc2626' },
    weapon: wp(['#f8fafc', '#cbd5e1', '#f8fafc', '#ffffff'], { enchant: 'wind', enchantColor: '#f8fafc' }),
  }, {
    headgear: 'circlet', gearColor: '#dc2626',
    kit: { tabard: ['#f8fafc', '#dc2626'], cape: { style: 'cloak', color: '#f8fafc', trim: '#dc2626', len: 1 }, armor: { kind: 'plate', color: '#f8fafc', trim: '#dc2626' }, shoulders: { style: 'plate', color: '#dc2626', trim: '#f8fafc' }, bracers: '#dc2626' },
    weapon: wp(['#7f1d1d', '#e2e8f0', '#ffffff', '#fecaca'], { enchant: 'holy', enchantColor: '#fecaca', enchantColor2: '#ffffff' }),
  }, {
    headgear: 'circlet', gearColor: '#fde047',
    kit: { tabard: ['#f8fafc', '#fb923c'], cape: { style: 'twin', color: '#fff7ed', trim: '#fb923c', len: 1.1 }, armor: { kind: 'plate', color: '#fff7ed', trim: '#fb923c' }, shoulders: { style: 'plate', color: '#fb923c', trim: '#fff7ed' }, bracers: '#fb923c', glow: 0.3 },
    weapon: wp(['#7c2d12', '#fde68a', '#ffffff', '#fffbeb'], { enchant: 'bolt', enchantColor: '#fde68a', enchantColor2: '#ffffff', len: 1.1 }),
    backEffect: 'wings-feather', backColor: '#fed7aa', backColor2: '#ffffff',
  }, {
    headgear: 'tiara', gearColor: '#7dd3fc', hairColor: '#fde68a',
    kit: { tabard: ['#e0f2fe', '#38bdf8'], cape: { style: 'twin', color: '#e0f2fe', trim: '#38bdf8', len: 1.25 }, armor: { kind: 'full', color: '#bae6fd', trim: '#f8fafc' }, shoulders: { style: 'flower', color: '#7dd3fc', trim: '#ffffff' }, emblem: { shape: 'heart', color: '#38bdf8' }, glow: 0.6 },
    weapon: wp(['#0c4a6e', '#bae6fd', '#ffffff', '#ffffff'], { enchant: 'holy', enchantColor: '#7dd3fc', enchantColor2: '#ffffff', len: 1.2, glowing: true }),
    backEffect: 'wings-feather', backColor: '#7dd3fc', backColor2: '#ffffff',
  }),

  // Minato: jonin flak jacket → Yellow Flash Hokage haori → Flying Thunder God sage cloak → Reaper-Death-Seal shinigami
  spiral_ninja: S({ hairColor: '#facc15' }, {
    headgear: 'plateBand', gearColor: '#94a3b8', expression: 'normal',
    kit: { armor: { kind: 'light', color: '#3f6212', trim: '#a3e635' }, collar: { style: 'high', color: '#1e3a8a' }, belt: '#1e3a8a', bracers: '#e2e8f0' },
    weapon: wp(['#1e293b', '#475569', '#cbd5e1', '#ffffff']),
  }, {
    headgear: 'plateBand', expression: 'smirk',
    kit: { armor: { kind: 'plate', color: '#3f6212', trim: '#a3e635' }, collar: { style: 'high', color: '#1e3a8a' }, cape: { style: 'haori', color: '#f8fafc', trim: '#ef4444', len: 1.1 }, pattern: { kind: 'flames', a: '#f8fafc', b: '#ef4444', on: 'cape' }, bracers: '#e2e8f0' },
    weapon: wp(['#1e293b', '#475569', '#e2e8f0', '#ffffff'], { enchant: 'bolt', enchantColor: '#facc15', len: 1.05 }),
  }, {
    headgear: 'none', expression: 'smirk',
    kit: { armor: { kind: 'plate', color: '#3f6212', trim: '#facc15' }, cape: { style: 'haori', color: '#ffffff', trim: '#ef4444', len: 1.2 }, pattern: { kind: 'flames', a: '#ffffff', b: '#ef4444', on: 'cape' }, emblem: { shape: 'spiral', color: '#facc15' }, gauntlets: '#e2e8f0', glow: 0.3 },
    weapon: wp(['#1e293b', '#60a5fa', '#e0f2fe', '#ffffff'], { enchant: 'bolt', enchantColor: '#facc15', enchantColor2: '#ffffff', len: 1.1 }),
    backEffect: 'orbs', backColor: '#facc15', backColor2: '#60a5fa',
  }, {
    hairColor: '#fde047', eyeColor: '#ef4444',
    kit: { armor: { kind: 'full', color: '#facc15', trim: '#ffffff' }, cape: { style: 'haori', color: '#ffffff', trim: '#ef4444', len: 1.3 }, pattern: { kind: 'flames', a: '#ffffff', b: '#ef4444', on: 'cape' }, emblem: { shape: 'spiral', color: '#ffffff' }, gauntlets: '#facc15', glow: 0.7 },
    weapon: wp(['#facc15', '#e0f2fe', '#ffffff', '#ffffff'], { enchant: 'bolt', enchantColor: '#ffffff', enchantColor2: '#facc15', len: 1.2, glowing: true }),
    backEffect: 'shadow-hands', backColor: '#a855f7', backColor2: '#e9d5ff',
  }),

  // Vegeta: Saiyan battle armour → Super Saiyan → SSJ Blue → Ultra Ego
  ki_master: S({ hairStyle: 'spiky' }, {
    hairColor: '#111827',
    kit: { armor: { kind: 'plate', color: '#f8fafc', trim: '#facc15' }, shoulders: { style: 'plate', color: '#facc15', trim: '#f8fafc' }, collar: { style: 'high', color: '#1e3a8a' }, bracers: '#f8fafc', gauntlets: '#f8fafc', belt: '#facc15' },
    weapon: { enchant: 'orbit', enchantColor: '#60a5fa', enchantColor2: '#e0f2fe' },
  }, {
    hairColor: '#facc15', hairHighlight: '#fef08a',
    kit: { armor: { kind: 'plate', color: '#f8fafc', trim: '#facc15' }, shoulders: { style: 'plate', color: '#facc15', trim: '#f8fafc' }, collar: { style: 'high', color: '#1e3a8a' }, gauntlets: '#f8fafc', belt: '#facc15', glow: 0.3 },
    weapon: { enchant: 'orbit', enchantColor: '#facc15', enchantColor2: '#ffffff' },
    backEffect: 'flames', backColor: '#facc15', backColor2: '#fef08a',
  }, {
    hairColor: '#38bdf8', hairHighlight: '#e0f2fe', eyeColor: '#0ea5e9',
    kit: { armor: { kind: 'plate', color: '#e2e8f0', trim: '#38bdf8' }, shoulders: { style: 'plate', color: '#38bdf8', trim: '#ffffff' }, collar: { style: 'high', color: '#1e3a8a' }, gauntlets: '#e2e8f0', belt: '#38bdf8', cape: { style: 'mantle', color: '#1e3a8a', trim: '#38bdf8' }, glow: 0.5 },
    weapon: { enchant: 'orbit', enchantColor: '#38bdf8', enchantColor2: '#ffffff' },
    backEffect: 'flames', backColor: '#38bdf8', backColor2: '#e0f2fe',
  }, {
    hairColor: '#4c1d95', hairHighlight: '#a855f7', eyeColor: '#f0abfc',
    kit: { armor: { kind: 'full', color: '#581c87', trim: '#f0abfc' }, shoulders: { style: 'spike', color: '#7e22ce', trim: '#f0abfc' }, collar: { style: 'high', color: '#3b0764' }, gauntlets: '#581c87', legguards: '#581c87', cape: { style: 'tattered', color: '#3b0764', trim: '#d946ef', len: 1.1 }, emblem: { shape: 'x', color: '#f0abfc' }, glow: 0.8 },
    weapon: { enchant: 'void', enchantColor: '#d946ef', enchantColor2: '#f5d0fe' },
    backEffect: 'flames', backColor: '#a855f7', backColor2: '#f0abfc',
  }),

  // Giyu: Demon Slayer uniform + half-and-half haori → Water Hashira → mark → Transparent World
  water_breather: S({ hairColor: '#111827' }, {
    kit: { cape: { style: 'haori', color: '#7f1d1d', trim: '#166534', len: 1 }, pattern: { kind: 'checker', a: '#7f1d1d', b: '#166534', on: 'cape' }, collar: { style: 'high', color: '#111827' }, belt: '#f8fafc' },
    weapon: wp(['#111827', '#0b1f3a', '#38bdf8', '#bae6fd'], { enchant: 'water', enchantColor: '#38bdf8' }),
  }, {
    kit: { cape: { style: 'haori', color: '#7f1d1d', trim: '#166534', len: 1.1 }, pattern: { kind: 'checker', a: '#7f1d1d', b: '#166534', on: 'cape' }, armor: { kind: 'light', color: '#111827', trim: '#38bdf8' }, collar: { style: 'high', color: '#111827' }, belt: '#f8fafc', bracers: '#e2e8f0' },
    weapon: wp(['#111827', '#1d4ed8', '#7dd3fc', '#ffffff'], { enchant: 'water', enchantColor: '#7dd3fc', enchantColor2: '#ffffff', len: 1.08 }),
    backEffect: 'water-ring', backColor: '#38bdf8', backColor2: '#e0f2fe',
  }, {
    eyeColor: '#38bdf8',
    kit: { cape: { style: 'haori', color: '#7f1d1d', trim: '#0e7490', len: 1.15 }, pattern: { kind: 'waves', a: '#7f1d1d', b: '#22d3ee', on: 'cape' }, armor: { kind: 'plate', color: '#0f172a', trim: '#22d3ee' }, shoulders: { style: 'plate', color: '#0e7490', trim: '#a5f3fc' }, collar: { style: 'high', color: '#0f172a' }, gauntlets: '#0e7490', glow: 0.4 },
    weapon: wp(['#0f172a', '#0891b2', '#a5f3fc', '#ffffff'], { enchant: 'water', enchantColor: '#22d3ee', enchantColor2: '#ecfeff', len: 1.15, wid: 1.1 }),
    backEffect: 'water-ring', backColor: '#22d3ee', backColor2: '#ecfeff',
  }, {
    hairColor: '#0b1020', eyeColor: '#e0f2fe',
    kit: { cape: { style: 'haori', color: '#e0f2fe', trim: '#38bdf8', len: 1.25 }, pattern: { kind: 'waves', a: '#e0f2fe', b: '#38bdf8', on: 'cape' }, armor: { kind: 'full', color: '#e0f2fe', trim: '#0ea5e9' }, shoulders: { style: 'plate', color: '#7dd3fc', trim: '#ffffff' }, emblem: { shape: 'wave', color: '#0ea5e9' }, gauntlets: '#e0f2fe', legguards: '#e0f2fe', glow: 0.8 },
    weapon: wp(['#0c4a6e', '#bae6fd', '#ffffff', '#ffffff'], { enchant: 'water', enchantColor: '#ffffff', enchantColor2: '#7dd3fc', len: 1.25, wid: 1.2, glowing: true }),
    backEffect: 'dragon-coil', backColor: '#38bdf8', backColor2: '#e0f2fe',
  }),

  // Zoro: green haramaki three-sword pirate → bandana Wano kimono → Asura nine swords → King of Hell
  three_sword: S({ hairColor: '#22c55e' }, {
    kit: { sash: '#16a34a', belt: '#facc15', bracers: '#f8fafc' },
    weapon: wp(['#111827', '#cbd5e1', '#ffffff', '#ffffff']),
  }, {
    headgear: 'bandana', gearColor: '#111827',
    kit: { sash: '#16a34a', belt: '#16a34a', bracers: '#f8fafc', tabard: ['#16a34a', '#facc15'] },
    weapon: wp(['#14532d', '#e2e8f0', '#ffffff', '#ffffff'], { enchant: 'wind', enchantColor: '#4ade80', len: 1.05 }),
  }, {
    headgear: 'bandana', gearColor: '#111827',
    kit: { cape: { style: 'haori', color: '#14532d', trim: '#facc15', len: 1 }, pattern: { kind: 'waves', a: '#14532d', b: '#4ade80', on: 'cape' }, shoulders: { style: 'epaulette', color: '#111827', trim: '#facc15' }, sash: '#facc15', belt: '#16a34a', bracers: '#111827' },
    weapon: wp(['#14532d', '#cbd5e1', '#bbf7d0', '#ffffff'], { enchant: 'wind', enchantColor: '#4ade80', enchantColor2: '#dcfce7', len: 1.1 }),
    backEffect: 'aura-ring', backColor: '#22c55e',
  }, {
    headgear: 'none', eyeColor: '#fb7185',
    kit: { cape: { style: 'haori', color: '#0f172a', trim: '#7e22ce', len: 1.15 }, pattern: { kind: 'flames', a: '#0f172a', b: '#a855f7', on: 'cape' }, armor: { kind: 'light', color: '#111827', trim: '#a855f7' }, shoulders: { style: 'spike', color: '#111827', trim: '#a855f7' }, sash: '#a855f7', belt: '#111827', gauntlets: '#111827', glow: 0.5 },
    weapon: wp(['#111827', '#1f2937', '#a855f7', '#e9d5ff'], { enchant: 'shadow', enchantColor: '#a855f7', enchantColor2: '#f0abfc', len: 1.2, wid: 1.2, glowing: true }),
    backEffect: 'shadow-hands', backColor: '#7e22ce', backColor2: '#f0abfc',
  }),

  // Levi: Survey Corps trainee → Wings-of-Freedom cloak → Captain cravat → Humanity's Strongest
  sky_scout: S({}, {
    kit: { cape: { style: 'cloak', color: '#166534', trim: '#f8fafc', len: 0.9 }, emblem: { shape: 'cross', color: '#f8fafc' }, collar: { style: 'scarf', color: '#f8fafc' }, belt: '#78350f', bracers: '#3f2a1d', legguards: '#3f2a1d' },
    weapon: wp(['#78350f', '#cbd5e1', '#f8fafc', '#ffffff']),
  }, {
    kit: { cape: { style: 'cloak', color: '#166534', trim: '#f8fafc', len: 1.05 }, emblem: { shape: 'cross', color: '#f8fafc' }, collar: { style: 'scarf', color: '#f8fafc' }, armor: { kind: 'light', color: '#78350f', trim: '#a16207' }, belt: '#451a03', bracers: '#3f2a1d', legguards: '#3f2a1d' },
    weapon: wp(['#451a03', '#e2e8f0', '#ffffff', '#ffffff'], { enchant: 'wind', enchantColor: '#e2e8f0', len: 1.05 }),
  }, {
    kit: { cape: { style: 'cloak', color: '#14532d', trim: '#f8fafc', len: 1.15 }, emblem: { shape: 'crest', color: '#f8fafc' }, collar: { style: 'scarf', color: '#f8fafc' }, armor: { kind: 'plate', color: '#78350f', trim: '#e2e8f0' }, shoulders: { style: 'plate', color: '#451a03', trim: '#e2e8f0' }, bracers: '#3f2a1d', legguards: '#3f2a1d', glow: 0.2 },
    weapon: wp(['#451a03', '#f1f5f9', '#ffffff', '#ffffff'], { enchant: 'wind', enchantColor: '#f1f5f9', enchantColor2: '#ffffff', len: 1.12 }),
    backEffect: 'wind-ring', backColor: '#e2e8f0', backColor2: '#ffffff',
  }, {
    kit: { cape: { style: 'cloak', color: '#052e16', trim: '#e2e8f0', len: 1.25 }, emblem: { shape: 'crest', color: '#e2e8f0' }, collar: { style: 'scarf', color: '#ffffff' }, armor: { kind: 'full', color: '#57534e', trim: '#e2e8f0' }, shoulders: { style: 'plate', color: '#292524', trim: '#e2e8f0' }, gauntlets: '#292524', legguards: '#292524', glow: 0.5 },
    weapon: wp(['#292524', '#f8fafc', '#ffffff', '#e2e8f0'], { enchant: 'wind', enchantColor: '#ffffff', enchantColor2: '#bae6fd', len: 1.2, glowing: true }),
    backEffect: 'wind-ring', backColor: '#ffffff', backColor2: '#bae6fd',
  }),

  // Gojo: Jujutsu Tech uniform & blindfold → teacher → Six Eyes unveiled → Hollow Purple, Unlimited Void
  infinity_sorcerer: S({}, {
    kit: { collar: { style: 'high', color: '#1e293b' }, tabard: ['#111827', '#1e3a8a'], belt: '#1e3a8a', bracers: '#111827' },
    weapon: { enchant: 'void', enchantColor: '#818cf8', enchantColor2: '#c7d2fe' },
  }, {
    kit: { collar: { style: 'high', color: '#1e293b' }, tabard: ['#111827', '#3b82f6'], armor: { kind: 'light', color: '#1e293b', trim: '#60a5fa' }, belt: '#1e3a8a', bracers: '#111827', legguards: '#1e293b' },
    weapon: { enchant: 'orbit', enchantColor: '#60a5fa', enchantColor2: '#ffffff' },
  }, {
    kit: { collar: { style: 'high', color: '#1e293b' }, tabard: ['#111827', '#7dd3fc'], armor: { kind: 'plate', color: '#1e293b', trim: '#7dd3fc' }, shoulders: { style: 'plate', color: '#1e293b', trim: '#7dd3fc' }, bracers: '#111827', glow: 0.4 },
    weapon: { enchant: 'orbit', enchantColor: '#38bdf8', enchantColor2: '#e0f2fe' },
    backEffect: 'orbs', backColor: '#38bdf8', backColor2: '#ef4444',
  }, {
    kit: { collar: { style: 'high', color: '#1e293b' }, armor: { kind: 'full', color: '#0f172a', trim: '#a855f7' }, shoulders: { style: 'plate', color: '#0f172a', trim: '#a855f7' }, gauntlets: '#0f172a', emblem: { shape: 'eye', color: '#a855f7' }, glow: 0.8 },
    weapon: { enchant: 'void', enchantColor: '#a855f7', enchantColor2: '#ffffff' },
    backColor: '#a855f7', backColor2: '#38bdf8',
  }),
};
