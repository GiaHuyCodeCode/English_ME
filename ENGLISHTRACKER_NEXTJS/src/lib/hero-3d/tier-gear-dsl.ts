import type { CanonTierOverride as O, EvolutionTier } from './canon-overrides';
import type { WeaponGear } from './accessories/gear-kit';

/** `base` is merged under every tier; a/b/c/d are the ★1..★4 deltas (kit / weapon are replaced whole, not merged). */
export const S = (base: O, a: O, b: O, c: O, d: O): Record<EvolutionTier, O> => ({
  1: { ...base, ...a }, 2: { ...base, ...b }, 3: { ...base, ...c }, 4: { ...base, ...d },
});
/** Weapon palette shorthand: hilt, blade, edge, core. */
export const wp = (p: [string, string, string, string], more: Omit<WeaponGear, 'palette'> = {}): WeaponGear => ({ palette: p, ...more });

// ---------------------------------------------------------------------------------------------------------------------
// Themed generator: gives a hero four escalating costume tiers from a few colours, then each hero overrides the
// signature pieces (headgear, hair, cape, back effect, blade palette) tier by tier.
// ---------------------------------------------------------------------------------------------------------------------
import type { EnchantId, OutfitKit } from './accessories/gear-kit';
import type { BackEffect3DId } from './accessories/headgear';

function shade(hex: string, k: number): string {
  const v = parseInt(hex.slice(1), 16);
  const ch = (s: number) => Math.round(((v >> s) & 255) * k).toString(16).padStart(2, '0');
  return '#' + ch(16) + ch(8) + ch(0);
}
function tint(hex: string, k: number): string {
  const v = parseInt(hex.slice(1), 16);
  const ch = (s: number) => Math.round(((v >> s) & 255) + (255 - ((v >> s) & 255)) * k).toString(16).padStart(2, '0');
  return '#' + ch(16) + ch(8) + ch(0);
}

export type GearStyle = 'armor' | 'robe' | 'martial' | 'mage' | 'ninja' | 'casual' | 'beast';

const ELEMENT_BACK: Record<EnchantId, BackEffect3DId> = {
  flame: 'flames', bolt: 'bolts', water: 'water-ring', wind: 'wind-ring', frost: 'snow', shadow: 'shadow-hands',
  holy: 'halo-double', blood: 'wings-bat', leaf: 'petals', orbit: 'orbs', gear: 'gears', petal: 'petals',
  poison: 'butterflies', sun: 'sun-disc', void: 'stars', ink: 'scrolls', sound: 'orbs', chain: 'chains',
};

export interface Theme {
  style: GearStyle;
  main: string;
  trim: string;
  accent: string;
  el: EnchantId;
  /** Skip the elemental back effect (keeps the tier's own back effect, if any). */
  noBack?: boolean;
  unarmed?: boolean;
}

function kitFor(t: Theme, tier: EvolutionTier): OutfitKit {
  const { style, main, trim, accent } = t;
  const dk = shade(main, 0.55);
  const glow = [0, 0.15, 0.4, 0.75][tier - 1];
  const k: OutfitKit = { belt: trim, glow };
  const armor = (kind: 'light' | 'plate' | 'full') => ({ kind, color: tier >= 3 ? main : dk, trim: tier >= 3 ? accent : trim });
  if (style === 'armor') {
    if (tier === 1) { k.armor = armor('light'); k.bracers = dk; }
    if (tier === 2) { k.armor = armor('plate'); k.bracers = main; k.shoulders = { style: 'pad', color: main, trim }; }
    if (tier === 3) { k.armor = armor('plate'); k.shoulders = { style: 'plate', color: main, trim: accent }; k.cape = { style: 'cloak', color: dk, trim: accent, len: 1.05 }; k.gauntlets = main; k.legguards = dk; }
    if (tier === 4) { k.armor = armor('full'); k.shoulders = { style: 'spike', color: main, trim: accent }; k.cape = { style: 'tattered', color: dk, trim: accent, len: 1.25 }; k.gauntlets = main; k.legguards = main; k.emblem = { shape: 'crest', color: accent }; }
  } else if (style === 'robe') {
    k.tabard = [main, trim];
    if (tier === 1) { k.collar = { style: 'open', color: trim }; k.sash = dk; }
    if (tier === 2) { k.collar = { style: 'open', color: trim }; k.cape = { style: 'haori', color: main, trim, len: 1 }; k.sash = trim; }
    if (tier === 3) { k.collar = { style: 'high', color: main }; k.cape = { style: 'haori', color: main, trim: accent, len: 1.1 }; k.pattern = { kind: 'clouds', a: main, b: accent, on: 'cape' }; k.shoulders = { style: 'epaulette', color: main, trim: accent }; k.bracers = trim; }
    if (tier === 4) { k.collar = { style: 'high', color: tint(main, 0.2) }; k.cape = { style: 'haori', color: tint(main, 0.15), trim: accent, len: 1.25 }; k.pattern = { kind: 'clouds', a: main, b: accent, on: 'cape' }; k.shoulders = { style: 'plate', color: main, trim: accent }; k.emblem = { shape: 'diamond', color: accent }; k.gauntlets = trim; }
  } else if (style === 'martial') {
    if (tier === 1) { k.sash = dk; k.bracers = trim; }
    if (tier === 2) { k.sash = main; k.bracers = main; k.legguards = dk; }
    if (tier === 3) { k.sash = main; k.gauntlets = main; k.legguards = main; k.shoulders = { style: 'pad', color: dk, trim: accent }; k.scarf = accent; }
    if (tier === 4) { k.armor = armor('plate'); k.gauntlets = main; k.legguards = main; k.shoulders = { style: 'plate', color: main, trim: accent }; k.cape = { style: 'mantle', color: dk, trim: accent }; k.emblem = { shape: 'star', color: accent }; }
  } else if (style === 'mage') {
    k.tabard = [main, trim];
    if (tier === 1) { k.collar = { style: 'high', color: dk }; }
    if (tier === 2) { k.collar = { style: 'high', color: dk }; k.cape = { style: 'cloak', color: main, trim, len: 0.95 }; }
    if (tier === 3) { k.collar = { style: 'ruff', color: trim }; k.cape = { style: 'cloak', color: main, trim: accent, len: 1.1 }; k.shoulders = { style: 'epaulette', color: main, trim: accent }; k.emblem = { shape: 'star', color: accent }; k.bracers = trim; }
    if (tier === 4) { k.collar = { style: 'ruff', color: accent }; k.cape = { style: 'twin', color: tint(main, 0.1), trim: accent, len: 1.25 }; k.shoulders = { style: 'flower', color: accent, trim: '#ffffff' }; k.emblem = { shape: 'star', color: '#ffffff' }; k.gauntlets = trim; }
  } else if (style === 'ninja') {
    if (tier === 1) { k.armor = armor('light'); k.bracers = '#e2e8f0'; k.legguards = '#e2e8f0'; }
    if (tier === 2) { k.armor = armor('plate'); k.bracers = main; k.legguards = '#e2e8f0'; k.scarf = trim; }
    if (tier === 3) { k.armor = armor('plate'); k.cape = { style: 'haori', color: main, trim: accent, len: 1.05 }; k.shoulders = { style: 'pad', color: main, trim: accent }; k.gauntlets = main; k.scarf = accent; }
    if (tier === 4) { k.armor = armor('full'); k.cape = { style: 'haori', color: tint(main, 0.1), trim: accent, len: 1.25 }; k.shoulders = { style: 'plate', color: main, trim: accent }; k.emblem = { shape: 'spiral', color: accent }; k.gauntlets = main; k.legguards = main; }
  } else if (style === 'casual') {
    if (tier === 1) { k.collar = { style: 'open', color: trim }; k.bracers = dk; }
    if (tier === 2) { k.collar = { style: 'scarf', color: trim }; k.bracers = main; k.armor = armor('light'); }
    if (tier === 3) { k.collar = { style: 'scarf', color: accent }; k.bracers = main; k.armor = armor('plate'); k.shoulders = { style: 'pad', color: main, trim: accent }; k.cape = { style: 'mantle', color: dk, trim: accent }; }
    if (tier === 4) { k.collar = { style: 'scarf', color: accent }; k.gauntlets = main; k.legguards = main; k.armor = armor('full'); k.shoulders = { style: 'plate', color: main, trim: accent }; k.cape = { style: 'cloak', color: dk, trim: accent, len: 1.15 }; k.emblem = { shape: 'star', color: accent }; }
  } else {
    // beast: furred shoulders, claw bracers
    if (tier === 1) { k.collar = { style: 'fur', color: trim }; k.bracers = dk; }
    if (tier === 2) { k.collar = { style: 'fur', color: trim }; k.shoulders = { style: 'fur', color: main, trim }; k.bracers = main; }
    if (tier === 3) { k.collar = { style: 'fur', color: accent }; k.shoulders = { style: 'spike', color: main, trim: accent }; k.gauntlets = main; k.legguards = dk; k.cape = { style: 'tattered', color: dk, trim, len: 0.95 }; }
    if (tier === 4) { k.collar = { style: 'fur', color: '#ffffff' }; k.shoulders = { style: 'spike', color: main, trim: accent }; k.gauntlets = main; k.legguards = main; k.cape = { style: 'tattered', color: dk, trim: accent, len: 1.2 }; k.armor = armor('plate'); k.emblem = { shape: 'eye', color: accent }; }
  }
  return k;
}

/**
 * Themed four-tier sheet. a..d are per-tier overrides on top of the generated one (any key; `kit` merges key by key
 * so a hero can swap just its cape while keeping the generated armour; `weapon` merges too).
 */
export const G = (t: Theme, a: O = {}, b: O = {}, c: O = {}, d: O = {}): Record<EvolutionTier, O> => {
  const out = {} as Record<EvolutionTier, O>;
  ([[1, a], [2, b], [3, c], [4, d]] as const).forEach(([tier, ov]) => {
    const dk = shade(t.main, 0.5);
    const tt = tier;
    const pal: [string, string, string, string] = [
      dk,
      tt === 1 ? shade(t.accent, 0.62) : tt === 2 ? shade(t.accent, 0.8) : t.accent,
      tt <= 2 ? tint(t.accent, 0.35) : tint(t.accent, 0.6),
      tt === 4 ? '#ffffff' : tint(t.accent, 0.8),
    ];
    const weapon: WeaponGear = {
      palette: pal,
      len: [1, 1.04, 1.1, 1.18][tt - 1],
      wid: [1, 1, 1.08, 1.18][tt - 1],
      glowing: tt >= 3,
      ...(tt >= 2 ? { enchant: t.el, enchantColor: t.accent, enchantColor2: tint(t.accent, 0.7) } : {}),
    };
    const base: O = { kit: kitFor(t, tt), weapon };
    if (tt === 4 && !t.noBack) Object.assign(base, { backEffect: ELEMENT_BACK[t.el], backColor: t.accent, backColor2: tint(t.accent, 0.7) });
    const kit = { ...base.kit, ...(ov.kit ?? {}) };
    const w = { ...weapon, ...(ov.weapon ?? {}) };
    if (t.unarmed) { delete w.palette; delete w.len; delete w.wid; }
    out[tt] = { ...base, ...ov, kit, weapon: w };
  });
  return out;
};
