// Per-star looks (pilot): at ★2/★3/★4 a hero changes hair, outfit, aura, weapon colours and gets extra drawn parts, like
// the power-up arcs of its story. A hero or star with no entry draws exactly as before. Form n is star n.
export interface WarriorLook {
  skin: string;
  hair: string;
  hairLight: string;
  hairStyle: string;
  headgear: string;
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
  blade2?: readonly [string, string, string];
  aura: string;
  marks?: string;
  pattern?: string;
  gear?: string;
  feminine?: boolean;
}
import { HERO_ARCS } from './hero-arcs';
import { defaultWeaponMod, type WeaponMod } from './weapon-evolution';
import { HERO_WEAPON_FORGE, type WeaponArchetype } from './weapon-forge';
import type { UltiTheme } from './ulti-themes';

export type FormPart = 'hairFlame' | 'steam' | 'orbs' | 'shadowArmy' | 'halo';

export type FormLook = Partial<WarriorLook> & {
  /** Forged weapon colours [dark, mid, bright, glow] for this star. */
  weaponPalette?: readonly [string, string, string, string];
  /** Extra drawn parts: shadowArmy and orbs behind the hero, the rest in front. */
  parts?: readonly FormPart[];
  /** Whole-sprite scale about the feet (1 = normal); capped so the sprite stays inside its canvas. */
  scale?: number;
  /** Skip the generic ★4 wings and crown: this form brings its own. */
  noWings?: boolean;
  /** Shape and element aura of the weapon at this star (weapon-evolution); a default by theme when a hero has none. */
  weapon?: WeaponMod;
};

type Arc = Partial<Record<2 | 3 | 4, FormLook>>;

const PILOT_LOOKS: Readonly<Record<string, Arc>> = {
  // Luffy: Gear Second (flushed, steaming) → Gear Fourth (black Haki, inflated) → Gear Fifth (white, smiling, clouds)
  rubber_captain: {
    2: { skin: '#fda4af', coat: '#dc2626', coatLight: '#fecdd3', hair: '#450a0a', hairLight: '#fb7185', eye: '#7f1d1d', aura: '#fb7185', glove: '#dc2626',
      weaponPalette: ['#7f1d1d', '#ef4444', '#fecdd3', '#ffffff'], parts: ['steam'] },
    3: { hairStyle: 'wild', hair: '#0a0a0f', hairLight: '#ef4444', coat: '#111827', coatLight: '#ef4444', coatDark: '#030712',
      armor: '#111827', armorLight: '#ef4444', glove: '#0a0a0f', boots: '#0a0a0f', eye: '#ef4444', aura: '#ef4444',
      weaponPalette: ['#030712', '#1f2937', '#ef4444', '#fca5a5'], scale: 1.06, noWings: true },
    4: { hairStyle: 'wild', hair: '#f8fafc', hairLight: '#ffffff', coat: '#f8fafc', coatLight: '#fde047', coatDark: '#cbd5e1',
      armor: '#fde047', armorLight: '#ffffff', cape: '#ffffff', capeLight: '#fde047', glove: '#ffffff', boots: '#e2e8f0',
      eye: '#fde047', aura: '#fef08a', weaponPalette: ['#cbd5e1', '#ffffff', '#fde047', '#fffbeb'],
      parts: ['steam', 'halo'], scale: 1.06, noWings: true },
  },
  // Sung Jinwoo: awakened hunter (blue) → shadow sovereign (violet cloak) → Monarch of Shadows (crown, army)
  solo_monarch: {
    2: { hair: '#0b1020', hairLight: '#38bdf8', coat: '#1e293b', coatLight: '#38bdf8', coatDark: '#0f172a', armor: '#334155',
      armorLight: '#7dd3fc', eye: '#38bdf8', aura: '#38bdf8', weaponPalette: ['#0c4a6e', '#0284c7', '#7dd3fc', '#e0f2fe'] },
    3: { hairStyle: 'wild', hair: '#05010f', hairLight: '#6d28d9', coat: '#0b0620', coatLight: '#7c3aed', coatDark: '#030014',
      cape: '#1e1b4b', capeLight: '#7c3aed', eye: '#c084fc', aura: '#a855f7',
      weaponPalette: ['#1e0b4b', '#8b5cf6', '#e9d5ff', '#ffffff'], noWings: true },
    4: { hairStyle: 'wild', headgear: 'crown', hair: '#030014', hairLight: '#c026d3', coat: '#030014', coatLight: '#a855f7',
      coatDark: '#000000', cape: '#0b0620', capeLight: '#c026d3', eye: '#e879f9', aura: '#d946ef',
      weaponPalette: ['#12002e', '#a21caf', '#f0abfc', '#ffffff'], parts: ['shadowArmy'], scale: 1.06, noWings: true },
  },
  // Naruto: Kurama chakra cloak → Six Paths Sage (white robe, orbs) → Baryon (burning gold)
  nine_tails: {
    2: { coat: '#f97316', coatLight: '#fde68a', coatDark: '#9a3412', cape: '#ea580c', capeLight: '#fdba74', hair: '#fbbf24',
      hairLight: '#fde68a', eye: '#dc2626', aura: '#fb923c', weaponPalette: ['#7c2d12', '#f97316', '#fde68a', '#fff7ed'] },
    3: { coat: '#f8fafc', coatLight: '#fde68a', coatDark: '#cbd5e1', armor: '#111827', armorLight: '#fbbf24', cape: '#f8fafc',
      capeLight: '#fbbf24', hair: '#fde047', hairLight: '#ffffff', eye: '#fbbf24', aura: '#fef3c7',
      weaponPalette: ['#92400e', '#fbbf24', '#fffbeb', '#ffffff'], parts: ['orbs'], noWings: true },
    4: { coat: '#facc15', coatLight: '#fff7ae', coatDark: '#a16207', cape: '#fde047', capeLight: '#fb923c', hair: '#fde047',
      hairLight: '#ffffff', eye: '#ffffff', aura: '#facc15', weaponPalette: ['#a16207', '#facc15', '#fff7ae', '#ffffff'],
      parts: ['hairFlame', 'orbs'], scale: 1.06, noWings: true },
  },
};

/** The pilot heroes keep their hand-tuned looks; every other hero's three stars come from its canon arc (hero-arcs). */
const PILOT_THEMES: Readonly<Record<string, UltiTheme>> = { rubber_captain: 'wind', solo_monarch: 'dark', nine_tails: 'light' };

const withWeapon = (id: string, theme: UltiTheme, arc: Arc): Arc => {
  const base = (HERO_WEAPON_FORGE as Record<string, { archetype: WeaponArchetype } | undefined>)[id]?.archetype;
  const out: Arc = {};
  for (const tier of [2, 3, 4] as const) {
    const look = arc[tier];
    if (look) out[tier] = { ...look, weapon: look.weapon ?? defaultWeaponMod(theme, tier, id, base) };
  }
  return out;
};

export const FORM_LOOKS: Readonly<Record<string, Arc>> = {
  ...Object.fromEntries(Object.entries(HERO_ARCS).map(([id, arc]) => [id, withWeapon(id, arc.theme, { 2: arc.stars[0].look, 3: arc.stars[1].look, 4: arc.stars[2].look })])),
  ...Object.fromEntries(Object.entries(PILOT_LOOKS).map(([id, arc]) => [id, withWeapon(id, PILOT_THEMES[id] ?? 'light', arc)])),
};

export function formLookFor(heroId: string | undefined, form: number): FormLook | undefined {
  if (!heroId || form < 2 || form > 4) return undefined;
  return FORM_LOOKS[heroId]?.[form as 2 | 3 | 4];
}
