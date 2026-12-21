import type { TierSheet } from './tier-gear';
import { G } from './tier-gear-dsl';

// #86-#100: Igris … Gon
export const TIER_GEAR_H: TierSheet = {
  // Igris: knight's armour → shadow soldier → Shadow Igris → Red Knight
  solo_iron: G({ style: 'armor', main: '#334155', trim: '#a78bfa', accent: '#a78bfa', el: 'shadow' },
    { headgear: 'crestHelm', gearColor: '#94a3b8', kit: { armor: { kind: 'plate', color: '#64748b', trim: '#e2e8f0' }, cape: { style: 'cloak', color: '#7f1d1d', trim: '#e2e8f0', len: 1 }, shoulders: { style: 'plate', color: '#94a3b8', trim: '#e2e8f0' }, gauntlets: '#64748b' }, weapon: { palette: ['#475569', '#94a3b8', '#e2e8f0', '#ffffff'], enchant: undefined } },
    { headgear: 'crestHelm', gearColor: '#7c3aed', kit: { armor: { kind: 'plate', color: '#1e293b', trim: '#a78bfa' }, cape: { style: 'cloak', color: '#1e1b4b', trim: '#a78bfa', len: 1.1 }, shoulders: { style: 'plate', color: '#312e81', trim: '#a78bfa' }, gauntlets: '#1e293b' } },
    { headgear: 'knightHelm', gearColor: '#a78bfa', eyeColor: '#c4b5fd', kit: { armor: { kind: 'full', color: '#1e1b4b', trim: '#c4b5fd' }, cape: { style: 'tattered', color: '#0f0a1e', trim: '#a78bfa', len: 1.25 }, shoulders: { style: 'spike', color: '#1e1b4b', trim: '#c4b5fd' }, gauntlets: '#1e1b4b', legguards: '#1e1b4b', glow: 0.6 }, backEffect: 'shadow-hands', backColor: '#7c3aed', backColor2: '#e9d5ff' },
    { headgear: 'knightHelm', gearColor: '#ef4444', eyeColor: '#fecaca', kit: { armor: { kind: 'full', color: '#1e1b4b', trim: '#ef4444' }, cape: { style: 'tattered', color: '#450a0a', trim: '#ef4444', len: 1.4 }, shoulders: { style: 'spike', color: '#0f0a1e', trim: '#ef4444' }, gauntlets: '#1e1b4b', legguards: '#1e1b4b', emblem: { shape: 'crest', color: '#ef4444' }, glow: 1 }, weapon: { palette: ['#450a0a', '#991b1b', '#ef4444', '#fecaca'], enchant: 'blood', enchantColor: '#ef4444', enchantColor2: '#fecaca' }, backEffect: 'vasto-ring', backColor: '#ef4444' }),

  // Bam: Twenty-Fifth Night's plain tunic → Regular's shinsu blue → Slayer → Zahard's white-gold king
  tower_bam: G({ style: 'mage', main: '#1e3a8a', trim: '#38bdf8', accent: '#38bdf8', el: 'water' },
    { kit: { collar: { style: 'open', color: '#e2e8f0' }, tabard: ['#e2e8f0', '#1e3a8a'], belt: '#38bdf8', bracers: '#1e3a8a' } },
    { kit: { collar: { style: 'high', color: '#1e3a8a' }, cape: { style: 'cloak', color: '#1e3a8a', trim: '#38bdf8', len: 1 }, armor: { kind: 'light', color: '#172554', trim: '#38bdf8' }, bracers: '#38bdf8' }, backEffect: 'water-ring', backColor: '#38bdf8', backColor2: '#e0f2fe' },
    { eyeColor: '#fbbf24', kit: { collar: { style: 'high', color: '#0f172a' }, cape: { style: 'tattered', color: '#0f172a', trim: '#ef4444', len: 1.2 }, armor: { kind: 'plate', color: '#172554', trim: '#38bdf8' }, shoulders: { style: 'spike', color: '#7f1d1d', trim: '#ef4444' }, glow: 0.5 }, backEffect: 'blades-floating', backColor: '#ef4444', backColor2: '#38bdf8' },
    { headgear: 'none', gearColor: '#ef4444', eyeColor: '#fde047', kit: { collar: { style: 'ruff', color: '#0f172a' }, cape: { style: 'twin', color: '#172554', trim: '#ef4444', len: 1.4 }, armor: { kind: 'full', color: '#0f172a', trim: '#38bdf8' }, shoulders: { style: 'spike', color: '#ef4444', trim: '#38bdf8' }, emblem: { shape: 'star', color: '#ef4444' }, glow: 1 }, backEffect: 'blades-floating', backColor: '#ef4444', backColor2: '#38bdf8' }),

  // Khun: schemer's tweed vest → Agnis ice spear → strategist's mantle → Prince of Agnis
  tower_khun: G({ style: 'mage', main: '#1e40af', trim: '#f8fafc', accent: '#93c5fd', el: 'frost' },
    { kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#1e40af', '#f8fafc'], belt: '#1e3a8a', bracers: '#f8fafc' } },
    { kit: { collar: { style: 'high', color: '#f8fafc' }, tabard: ['#1e40af', '#93c5fd'], cape: { style: 'mantle', color: '#1e3a8a', trim: '#93c5fd' }, armor: { kind: 'light', color: '#1e3a8a', trim: '#93c5fd' } }, backEffect: 'orbs', backColor: '#38bdf8', backColor2: '#e0f2fe' },
    { headgear: 'none', gearColor: '#93c5fd', kit: { collar: { style: 'high', color: '#f8fafc' }, cape: { style: 'cloak', color: '#1e3a8a', trim: '#bfdbfe', len: 1.15 }, armor: { kind: 'plate', color: '#1e40af', trim: '#bfdbfe' }, shoulders: { style: 'plate', color: '#93c5fd', trim: '#ffffff' }, glow: 0.5 }, backEffect: 'orbs', backColor: '#38bdf8', backColor2: '#e0f2fe' },
    { headgear: 'circlet', gearColor: '#e0f2fe', kit: { collar: { style: 'ruff', color: '#ffffff' }, cape: { style: 'twin', color: '#1e3a8a', trim: '#e0f2fe', len: 1.3 }, armor: { kind: 'full', color: '#dbeafe', trim: '#3b82f6' }, shoulders: { style: 'plate', color: '#bfdbfe', trim: '#ffffff' }, emblem: { shape: 'diamond', color: '#3b82f6' }, glow: 0.9 }, backEffect: 'snow', backColor: '#bfdbfe', backColor2: '#ffffff' }),

  // Rak: crocodile hunter's spear & brown cloak → armored scales → ancient rock spear chief
  tower_rak: G({ style: 'beast', main: '#3f6212', trim: '#e2e8f0', accent: '#84cc16', el: 'bolt' },
    { headgear: 'none', gearColor: '#78350f', kit: { cape: { style: 'cloak', color: '#78350f', trim: '#e2e8f0', len: 0.9 }, collar: { style: 'open', color: '#3f6212' }, bracers: '#44403c' } },
    { headgear: 'bandana', gearColor: '#dc2626', kit: { cape: { style: 'cloak', color: '#78350f', trim: '#84cc16', len: 1.0 }, armor: { kind: 'light', color: '#3f6212', trim: '#d4d4d8' }, bracers: '#44403c' } },
    { headgear: 'bandana', gearColor: '#dc2626', kit: { collar: { style: 'open', color: '#365314' }, armor: { kind: 'plate', color: '#3f6212', trim: '#a3e635' }, shoulders: { style: 'plate', color: '#78350f', trim: '#a3e635' }, cape: { style: 'tattered', color: '#451a03', trim: '#a3e635', len: 1.05 }, gauntlets: '#78350f', glow: 0.4 }, backEffect: 'tail-single', backColor: '#3f6212', backColor2: '#a3e635' },
    { headgear: 'none', gearColor: '#fde047', kit: { collar: { style: 'high', color: '#365314' }, armor: { kind: 'full', color: '#365314', trim: '#fde047' }, shoulders: { style: 'spike', color: '#78350f', trim: '#fde047' }, cape: { style: 'tattered', color: '#451a03', trim: '#fde047', len: 1.25 }, gauntlets: '#451a03', emblem: { shape: 'bolt', color: '#fde047' }, glow: 0.9 }, backEffect: 'tail-single', backColor: '#3f6212', backColor2: '#fde047' }),

  // Jin Mu-won: northern blade disciple → Black Wind → Ice Dragon → Heavenly Sect master
  murim_reborn: G({ style: 'robe', main: '#1e293b', trim: '#94a3b8', accent: '#60a5fa', el: 'frost' },
    { headgear: 'none', gearColor: '#475569', kit: { tabard: ['#334155', '#94a3b8'], collar: { style: 'open', color: '#e2e8f0' }, sash: '#94a3b8' } },
    { headgear: 'none', gearColor: '#1e293b', kit: { cape: { style: 'haori', color: '#1e293b', trim: '#60a5fa', len: 1.05 }, pattern: { kind: 'clouds', a: '#1e293b', b: '#60a5fa', on: 'cape' }, sash: '#60a5fa' }, backEffect: 'snow', backColor: '#93c5fd', backColor2: '#ffffff' },
    { headgear: 'none', gearColor: '#93c5fd', kit: { cape: { style: 'haori', color: '#0f172a', trim: '#93c5fd', len: 1.2 }, pattern: { kind: 'clouds', a: '#0f172a', b: '#93c5fd', on: 'cape' }, armor: { kind: 'plate', color: '#1e293b', trim: '#93c5fd' }, shoulders: { style: 'epaulette', color: '#93c5fd', trim: '#0f172a' }, glow: 0.5 }, backEffect: 'dragon-coil', backColor: '#60a5fa', backColor2: '#e0f2fe' },
    { headgear: 'circlet', gearColor: '#e0f2fe', kit: { cape: { style: 'haori', color: '#020617', trim: '#e0f2fe', len: 1.35 }, pattern: { kind: 'clouds', a: '#020617', b: '#bae6fd', on: 'cape' }, armor: { kind: 'full', color: '#0f172a', trim: '#e0f2fe' }, shoulders: { style: 'plate', color: '#e0f2fe', trim: '#0f172a' }, emblem: { shape: 'moon', color: '#e0f2fe' }, glow: 1 }, backEffect: 'dragon-coil', backColor: '#e0f2fe', backColor2: '#38bdf8' }),

  // Chung Myung: Mount Hua disciple's plum robe → plum sword → full bloom → heavenly plum storm
  mount_hua: G({ style: 'robe', main: '#f8fafc', trim: '#9d174d', accent: '#f472b6', el: 'petal' },
    { headgear: 'headband', gearColor: '#9d174d', kit: { tabard: ['#f8fafc', '#9d174d'], collar: { style: 'open', color: '#9d174d' }, sash: '#9d174d' } },
    { headgear: 'headband', gearColor: '#be185d', kit: { cape: { style: 'haori', color: '#f8fafc', trim: '#be185d', len: 1 }, pattern: { kind: 'dots', a: '#f8fafc', b: '#f9a8d4', on: 'cape' }, sash: '#be185d' }, backEffect: 'petals', backColor: '#f9a8d4', backColor2: '#ffffff' },
    { headgear: 'headband', gearColor: '#f472b6', kit: { cape: { style: 'haori', color: '#fdf2f8', trim: '#db2777', len: 1.15 }, pattern: { kind: 'dots', a: '#fdf2f8', b: '#f472b6', on: 'cape' }, armor: { kind: 'light', color: '#9d174d', trim: '#fbcfe8' }, shoulders: { style: 'pad', color: '#9d174d', trim: '#fbcfe8' }, glow: 0.4 }, backEffect: 'petals', backColor: '#f472b6', backColor2: '#fde047' },
    { headgear: 'none', gearColor: '#ffffff', kit: { cape: { style: 'haori', color: '#ffffff', trim: '#ec4899', len: 1.3 }, pattern: { kind: 'dots', a: '#ffffff', b: '#f9a8d4', on: 'cape' }, armor: { kind: 'full', color: '#831843', trim: '#fbcfe8' }, shoulders: { style: 'epaulette', color: '#fbcfe8', trim: '#831843' }, emblem: { shape: 'star', color: '#ec4899' }, glow: 0.9 }, backEffect: 'petals', backColor: '#fbcfe8', backColor2: '#ec4899' }),

  // Cheon Yeo-woon: demonic cult robe → nano slats → overload → Heavenly Demon
  nano_demon: G({ style: 'robe', main: '#111827', trim: '#dc2626', accent: '#22d3ee', el: 'gear' },
    { kit: { tabard: ['#111827', '#dc2626'], collar: { style: 'high', color: '#111827' }, sash: '#dc2626' } },
    { kit: { cape: { style: 'haori', color: '#111827', trim: '#dc2626', len: 1.05 }, sash: '#22d3ee', bracers: '#22d3ee' }, backEffect: 'gears', backColor: '#22d3ee', backColor2: '#e2e8f0' },
    { headgear: 'circlet', gearColor: '#22d3ee', kit: { cape: { style: 'haori', color: '#09090b', trim: '#22d3ee', len: 1.2 }, pattern: { kind: 'triangles', a: '#09090b', b: '#22d3ee', on: 'cape' }, armor: { kind: 'plate', color: '#111827', trim: '#22d3ee' }, shoulders: { style: 'gear', color: '#111827', trim: '#22d3ee' }, glow: 0.6 }, backEffect: 'rods', backColor: '#22d3ee', backColor2: '#dc2626' },
    { headgear: 'circlet', gearColor: '#22d3ee', eyeColor: '#fecaca', kit: { cape: { style: 'haori', color: '#020617', trim: '#ef4444', len: 1.4 }, pattern: { kind: 'triangles', a: '#020617', b: '#ef4444', on: 'cape' }, armor: { kind: 'full', color: '#09090b', trim: '#22d3ee' }, shoulders: { style: 'gear', color: '#09090b', trim: '#22d3ee' }, emblem: { shape: 'eye', color: '#ef4444' }, glow: 1 }, backEffect: 'halo-double', backColor: '#ef4444', backColor2: '#22d3ee' }),

  // Kenshiro: survivor's tattered jacket → Hokuto fists (seven scars) → Shin-hagan → Ujo
  murim_log: G({ style: 'martial', main: '#1c1917', trim: '#94a3b8', accent: '#ef4444', el: 'orbit', unarmed: true },
    { kit: { sash: '#44403c', belt: '#44403c', shoulders: { style: 'spike', color: '#44403c', trim: '#94a3b8' }, bracers: '#44403c' } },
    { kit: { sash: '#44403c', belt: '#44403c', shoulders: { style: 'spike', color: '#292524', trim: '#94a3b8' }, emblem: { shape: 'star', color: '#dc2626' }, gauntlets: '#292524' } },
    { eyeColor: '#fca5a5', kit: { armor: { kind: 'light', color: '#292524', trim: '#94a3b8' }, shoulders: { style: 'spike', color: '#1c1917', trim: '#d4d4d8' }, emblem: { shape: 'star', color: '#ef4444' }, gauntlets: '#1c1917', cape: { style: 'tattered', color: '#292524', trim: '#94a3b8', len: 1 }, glow: 0.4 } },
    { eyeColor: '#ffffff', kit: { armor: { kind: 'plate', color: '#0c0a09', trim: '#e2e8f0' }, shoulders: { style: 'spike', color: '#0c0a09', trim: '#ffffff' }, emblem: { shape: 'star', color: '#ffffff' }, gauntlets: '#0c0a09', cape: { style: 'tattered', color: '#1c1917', trim: '#ffffff', len: 1.3 }, glow: 0.9 }, backEffect: 'sun-disc', backColor: '#ffffff', backColor2: '#ef4444' }),

  // Kim Dokja: iconic White Coat → constellation invocation → Story-killer → Demon King of Salvation
  reader_omniscient: G({ style: 'mage', main: '#f8fafc', trim: '#1e293b', accent: '#a5b4fc', el: 'orbit' },
    { kit: { collar: { style: 'open', color: '#1e293b' }, tabard: ['#f8fafc', '#1e293b'], cape: { style: 'cloak', color: '#f8fafc', trim: '#94a3b8', len: 1.05 }, belt: '#1e293b', bracers: '#334155' } },
    { kit: { collar: { style: 'high', color: '#1e293b' }, cape: { style: 'cloak', color: '#f8fafc', trim: '#a5b4fc', len: 1.15 }, tabard: ['#f8fafc', '#a5b4fc'], belt: '#a5b4fc' }, backEffect: 'books', backColor: '#a5b4fc', backColor2: '#f8fafc' },
    { kit: { collar: { style: 'high', color: '#f8fafc' }, cape: { style: 'cloak', color: '#f8fafc', trim: '#a5b4fc', len: 1.2 }, armor: { kind: 'light', color: '#1e293b', trim: '#a5b4fc' }, shoulders: { style: 'epaulette', color: '#a5b4fc', trim: '#0f172a' }, glow: 0.5 }, backEffect: 'stars', backColor: '#a5b4fc', backColor2: '#ffffff' },
    { headgear: 'horns', gearColor: '#a5b4fc', eyeColor: '#c7d2fe', kit: { collar: { style: 'ruff', color: '#c7d2fe' }, cape: { style: 'tattered', color: '#020617', trim: '#c7d2fe', len: 1.4 }, armor: { kind: 'full', color: '#0f172a', trim: '#c7d2fe' }, shoulders: { style: 'spike', color: '#0f172a', trim: '#c7d2fe' }, emblem: { shape: 'crest', color: '#c7d2fe' }, glow: 1 }, backEffect: 'wings-bat', backColor: '#1e1b4b', backColor2: '#c7d2fe' }),

  // Han Sooyoung: writer's black/white long coat → scenario ink → black flame constellation → The End
  constellation_writer: G({ style: 'mage', main: '#111827', trim: '#f8fafc', accent: '#a855f7', el: 'ink' },
    { headgear: 'none', gearColor: '#111827', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#111827', '#f8fafc'], belt: '#334155', bracers: '#111827' } },
    { headgear: 'none', gearColor: '#a855f7', kit: { collar: { style: 'high', color: '#111827' }, cape: { style: 'cloak', color: '#111827', trim: '#f8fafc', len: 1.05 }, tabard: ['#111827', '#a855f7'] }, backEffect: 'scrolls', backColor: '#a855f7', backColor2: '#f8fafc' },
    { headgear: 'none', gearColor: '#c084fc', eyeColor: '#c084fc', kit: { collar: { style: 'high', color: '#09090b' }, cape: { style: 'tattered', color: '#09090b', trim: '#a855f7', len: 1.2 }, tabard: ['#09090b', '#a855f7'], shoulders: { style: 'flame', color: '#4c1d95', trim: '#c084fc' }, glow: 0.5 }, backEffect: 'flames', backColor: '#4c1d95', backColor2: '#09090b' },
    { headgear: 'none', gearColor: '#e9d5ff', eyeColor: '#e9d5ff', kit: { collar: { style: 'ruff', color: '#e9d5ff' }, cape: { style: 'twin', color: '#020617', trim: '#a855f7', len: 1.4 }, armor: { kind: 'plate', color: '#09090b', trim: '#c084fc' }, shoulders: { style: 'flame', color: '#a855f7', trim: '#111827' }, emblem: { shape: 'star', color: '#e9d5ff' }, glow: 1 }, backEffect: 'books', backColor: '#a855f7', backColor2: '#111827' }),

  // Desir Arman: returnee's robe → circle magic → fourth circle → fifth-circle reversal
  returner_magic: G({ style: 'mage', main: '#312e81', trim: '#7fffd4', accent: '#7fffd4', el: 'orbit' },
    { kit: { collar: { style: 'high', color: '#1e1b4b' }, tabard: ['#312e81', '#7fffd4'], belt: '#7fffd4', bracers: '#1e1b4b' } },
    { headgear: 'circlet', gearColor: '#7fffd4', kit: { collar: { style: 'high', color: '#1e1b4b' }, cape: { style: 'cloak', color: '#312e81', trim: '#7fffd4', len: 1 }, emblem: { shape: 'circle', color: '#7fffd4' } }, backEffect: 'orbs', backColor: '#7fffd4', backColor2: '#c7d2fe' },
    { headgear: 'wizardHat', gearColor: '#1e1b4b', kit: { collar: { style: 'ruff', color: '#7fffd4' }, cape: { style: 'cloak', color: '#1e1b4b', trim: '#7fffd4', len: 1.15 }, shoulders: { style: 'epaulette', color: '#7fffd4', trim: '#1e1b4b' }, emblem: { shape: 'spiral', color: '#7fffd4' }, glow: 0.5 }, backEffect: 'halo-double', backColor: '#7fffd4', backColor2: '#a78bfa' },
    { headgear: 'wizardHat', gearColor: '#0f0a1e', eyeColor: '#ccfbf1', kit: { collar: { style: 'ruff', color: '#ccfbf1' }, cape: { style: 'twin', color: '#0f0a1e', trim: '#7fffd4', len: 1.35 }, shoulders: { style: 'plate', color: '#7fffd4', trim: '#0f0a1e' }, emblem: { shape: 'spiral', color: '#ccfbf1' }, glow: 1 }, backEffect: 'stars', backColor: '#7fffd4', backColor2: '#ffffff' }),

  // Bulma: pink dress & cap → Capsule Corp jacket → jetpack → time machine
  greatest_builder: G({ style: 'casual', main: '#f472b6', trim: '#0e7490', accent: '#22d3ee', el: 'gear' },
    { headgear: 'cap', gearColor: '#f472b6', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#f472b6', '#f8fafc'], skirt: '#f472b6', belt: '#0e7490' } },
    { headgear: 'goggles', gearColor: '#22d3ee', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#0e7490', '#f8fafc'], skirt: '#0e7490', emblem: { shape: 'circle', color: '#facc15' }, belt: '#facc15' }, backEffect: 'jetpack', backColor: '#22d3ee', backColor2: '#f97316' },
    { headgear: 'goggles', gearColor: '#67e8f9', kit: { collar: { style: 'scarf', color: '#f8fafc' }, cape: { style: 'mantle', color: '#0e7490', trim: '#facc15' }, armor: { kind: 'plate', color: '#0e7490', trim: '#facc15' }, skirt: '#155e75', shoulders: { style: 'gear', color: '#0e7490', trim: '#facc15' }, glow: 0.4 }, backEffect: 'jetpack', backColor: '#22d3ee', backColor2: '#f97316' },
    { headgear: 'goggles', gearColor: '#ffffff', kit: { collar: { style: 'scarf', color: '#ffffff' }, cape: { style: 'cloak', color: '#0e7490', trim: '#facc15', len: 1.15 }, armor: { kind: 'full', color: '#155e75', trim: '#fde047' }, skirt: '#164e63', shoulders: { style: 'gear', color: '#fde047', trim: '#0e7490' }, emblem: { shape: 'circle', color: '#fde047' }, glow: 0.9 }, backEffect: 'gears', backColor: '#22d3ee', backColor2: '#fde047' }),

  // Raizel: black coat & cravat → soul weapon → Noblesse crest → Lord of nobles
  noble_vampire: G({ style: 'mage', main: '#111827', trim: '#dc2626', accent: '#ef4444', el: 'blood', unarmed: true },
    { kit: { collar: { style: 'high', color: '#111827' }, tabard: ['#111827', '#f8fafc'], emblem: { shape: 'crest', color: '#dc2626' }, belt: '#dc2626' } },
    { kit: { collar: { style: 'high', color: '#111827' }, cape: { style: 'cloak', color: '#111827', trim: '#dc2626', len: 1 }, tabard: ['#111827', '#dc2626'], emblem: { shape: 'crest', color: '#dc2626' } }, backEffect: 'blades-floating', backColor: '#ef4444', backColor2: '#fecaca' },
    { eyeColor: '#ef4444', kit: { collar: { style: 'ruff', color: '#dc2626' }, cape: { style: 'tattered', color: '#09090b', trim: '#dc2626', len: 1.2 }, armor: { kind: 'plate', color: '#18181b', trim: '#dc2626' }, shoulders: { style: 'spike', color: '#18181b', trim: '#dc2626' }, emblem: { shape: 'crest', color: '#ef4444' }, glow: 0.5 }, backEffect: 'wings-bat', backColor: '#7f1d1d', backColor2: '#ef4444' },
    { headgear: 'none', gearColor: '#dc2626', eyeColor: '#fecaca', kit: { collar: { style: 'ruff', color: '#ffffff' }, cape: { style: 'twin', color: '#450a0a', trim: '#ef4444', len: 1.45 }, armor: { kind: 'full', color: '#09090b', trim: '#ef4444' }, shoulders: { style: 'spike', color: '#09090b', trim: '#fecaca' }, emblem: { shape: 'crest', color: '#fecaca' }, glow: 1 }, backEffect: 'wings-bat', backColor: '#450a0a', backColor2: '#ef4444' }),

  // John Doe: school blazer → Joker mask → black-gold aura copy → King of Wellston
  unordinary_ace: G({ style: 'casual', main: '#1e293b', trim: '#f8fafc', accent: '#facc15', el: 'orbit', unarmed: true },
    { headgear: 'none', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#1e293b', '#f8fafc'], belt: '#0f172a', bracers: '#1e293b' } },
    { headgear: 'faceMask', gearColor: '#09090b', eyeColor: '#facc15', kit: { collar: { style: 'open', color: '#f8fafc' }, tabard: ['#1e293b', '#facc15'], gauntlets: '#09090b', belt: '#facc15' }, backEffect: 'orbs', backColor: '#facc15', backColor2: '#09090b' },
    { headgear: 'masquerade', gearColor: '#09090b', eyeColor: '#facc15', kit: { collar: { style: 'high', color: '#09090b' }, cape: { style: 'mantle', color: '#09090b', trim: '#facc15' }, armor: { kind: 'plate', color: '#111827', trim: '#facc15' }, shoulders: { style: 'pad', color: '#09090b', trim: '#facc15' }, gauntlets: '#facc15', glow: 0.5 }, backEffect: 'bolts', backColor: '#facc15', backColor2: '#111827' },
    { headgear: 'none', gearColor: '#facc15', eyeColor: '#fde047', kit: { collar: { style: 'high', color: '#09090b' }, cape: { style: 'tattered', color: '#09090b', trim: '#facc15', len: 1.25 }, armor: { kind: 'full', color: '#111827', trim: '#facc15' }, shoulders: { style: 'spike', color: '#09090b', trim: '#facc15' }, gauntlets: '#facc15', emblem: { shape: 'bolt', color: '#facc15' }, glow: 1 }, backEffect: 'flames', backColor: '#111827', backColor2: '#facc15' }),

  // Gon: green jacket & shorts → Nen → Jajanken → adult Gon (white-gold)
  levelling_farmer: G({ style: 'martial', main: '#166534', trim: '#fde047', accent: '#fb923c', el: 'orbit', unarmed: true },
    { kit: { tabard: ['#166534', '#fde047'], belt: '#78350f', legguards: '#78350f', bracers: '#fde047', collar: { style: 'open', color: '#fde047' } } },
    { kit: { tabard: ['#166534', '#fde047'], belt: '#78350f', gauntlets: '#fde047', legguards: '#78350f', emblem: { shape: 'diamond', color: '#fb923c' } }, backEffect: 'flames', backColor: '#fb923c', backColor2: '#fde047' },
    { kit: { tabard: ['#14532d', '#fb923c'], belt: '#78350f', gauntlets: '#fb923c', legguards: '#78350f', shoulders: { style: 'pad', color: '#14532d', trim: '#fb923c' }, glow: 0.5 }, backEffect: 'flames', backColor: '#fb923c', backColor2: '#fef08a' },
    { hairColor: '#1c1917', hairHighlight: '#fde047', eyeColor: '#fde047', kit: { tabard: ['#f8fafc', '#fde047'], armor: { kind: 'plate', color: '#14532d', trim: '#fde047' }, belt: '#fde047', gauntlets: '#fde047', legguards: '#fde047', shoulders: { style: 'spike', color: '#fde047', trim: '#ffffff' }, cape: { style: 'mantle', color: '#f8fafc', trim: '#fde047' }, glow: 1 }, backEffect: 'halo-double', backColor: '#fde047', backColor2: '#ffffff' }),
};
