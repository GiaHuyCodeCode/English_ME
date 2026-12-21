import type { TierSheet } from './tier-gear';

export const TIER_GEAR_A: TierSheet = {
  // Kamado Tanjiro: Water Breathing apprentice (checkered haori, hanafuda earrings, blue-black blade)
  // → Hinokami Kagura (flame blade, scar of the sun) → Demon Slayer Mark → Sun Breathing (red-gold blade, sun halo)
  sun_breath: {
    1: {
      hairColor: '#7f1d1d', hairHighlight: '#991b1b', eyeColor: '#b91c1c', expression: 'normal', marks: 'foreheadScar', headgear: 'hanafuda', gearColor: '#ef4444',
      sleeveColor: '#15803d', pantsColor: '#111827', bootColor: '#e2e8f0',
      kit: {
        pattern: { kind: 'checker', a: '#15803d', b: '#111827', on: 'both' },
        cape: { style: 'haori', color: '#15803d', trim: '#111827', len: 0.85 },
        belt: '#f8fafc', legguards: '#e2e8f0',
      },
      weapon: { palette: ['#111827', '#0b1f3a', '#38bdf8', '#bae6fd'], guard: '#ca8a04', enchant: 'water', enchantColor: '#38bdf8', enchantColor2: '#e0f2fe' },
    },
    2: {
      hairColor: '#7f1d1d', eyeColor: '#dc2626', expression: 'fierce', marks: 'foreheadScar', headgear: 'hanafuda', gearColor: '#ef4444',
      sleeveColor: '#166534', pantsColor: '#111827', bootColor: '#e2e8f0',
      kit: {
        pattern: { kind: 'checker', a: '#166534', b: '#0f172a', on: 'both' },
        cape: { style: 'haori', color: '#166534', trim: '#0f172a', len: 1 },
        armor: { kind: 'light', color: '#111827', trim: '#e2e8f0' },
        belt: '#f8fafc', bracers: '#e2e8f0', legguards: '#e2e8f0',
      },
      weapon: { palette: ['#111827', '#1d4ed8', '#7dd3fc', '#ffffff'], guard: '#facc15', len: 1.05, enchant: 'flame', enchantColor: '#fb923c', enchantColor2: '#fde047' },
      backEffect: 'flames', backColor: '#ef4444', backColor2: '#fde047',
    },
    3: {
      hairColor: '#7f1d1d', eyeColor: '#ef4444', expression: 'fierce', marks: 'demonSlayerMark', headgear: 'hanafuda', gearColor: '#fb923c',
      sleeveColor: '#9a3412', pantsColor: '#0f172a', bootColor: '#e2e8f0',
      kit: {
        pattern: { kind: 'flames', a: '#166534', b: '#f97316', on: 'both' },
        cape: { style: 'haori', color: '#166534', trim: '#f97316', len: 1.08 },
        armor: { kind: 'plate', color: '#1f2937', trim: '#f97316' },
        shoulders: { style: 'flame', color: '#ef4444', trim: '#fde047' },
        belt: '#f8fafc', bracers: '#7f1d1d', legguards: '#7f1d1d', glow: 0.3,
      },
      weapon: { palette: ['#111827', '#b91c1c', '#f97316', '#fde047'], guard: '#fde047', len: 1.1, enchant: 'flame', enchantColor: '#f97316', enchantColor2: '#fde047' },
      backEffect: 'flames', backColor: '#f97316', backColor2: '#fde047',
    },
    4: {
      hairColor: '#7f1d1d', hairHighlight: '#f97316', eyeColor: '#ef4444', expression: 'awakened', marks: 'demonSlayerMark', headgear: 'hanafuda', gearColor: '#fde047',
      sleeveColor: '#b45309', pantsColor: '#0f172a', bootColor: '#e2e8f0',
      kit: {
        pattern: { kind: 'flames', a: '#166534', b: '#fb923c', on: 'both' },
        cape: { style: 'haori', color: '#7f1d1d', trim: '#fde047', len: 1.15 },
        armor: { kind: 'full', color: '#1f2937', trim: '#fde047' },
        shoulders: { style: 'flame', color: '#fb923c', trim: '#fef08a' },
        emblem: { shape: 'flame', color: '#fde047' },
        belt: '#f8fafc', gauntlets: '#7f1d1d', legguards: '#7f1d1d', glow: 0.6,
      },
      weapon: { palette: ['#111827', '#dc2626', '#fb923c', '#fef08a'], guard: '#fde047', len: 1.2, wid: 1.15, glowing: true, enchant: 'sun', enchantColor: '#fb923c', enchantColor2: '#fef08a' },
      backEffect: 'sun-disc', backColor: '#f97316', backColor2: '#fde047',
    },
  },
};
