// Canon corrections to a hero's look (hair, eyes, headgear): the first draft of the roster gave some characters
// the wrong hair or a borrowed mask. Applied on top of the base looks, so the originals stay untouched.
export interface LookFix {
  hair?: string;
  hairLight?: string;
  eye?: string;
  headgear?: string;
  hairStyle?: string;
}

export const LOOK_FIXES: Record<string, LookFix> = {
  // Uzui Tengen: white hair under a jewelled headband (he wore Ichigo's hollow mask and orange hair).
  crimson_moon: { hair: '#f1f5f9', hairLight: '#ffffff', eye: '#e11d48', headgear: 'headband' },
  emerald_saber: { hair: '#f1f5f9', hairLight: '#ffffff', headgear: 'none', hairStyle: 'spiky' }, // Sanemi: white hair, no helm
  sprout_guardian: { hair: '#1c1917', hairLight: '#44403c' }, // Hashirama
  dream_swordsman: { hair: '#5b3a29', hairLight: '#8b5e3c', eye: '#78350f' }, // Aizen
  saw_berserker: { hair: '#111827', hairLight: '#374151' }, // Zaraki
  abyss_king: { hair: '#f9a8d4', hairLight: '#fbcfe8', headgear: 'none' }, // Sukuna: pink hair, no horns
  card_magician: { hair: '#fb7185', hairLight: '#fda4af', headgear: 'none' }, // Hisoka
  time_sage: { hair: '#facc15', hairLight: '#fde68a', headgear: 'none' }, // DIO: blond
  phoenix_saint: { hair: '#1e3a8a', hairLight: '#3b82f6' }, // Ikki: dark blue
  tower_climber: { hair: '#1d4ed8', hairLight: '#60a5fa', eye: '#dc2626' }, // Cu Chulainn: blue hair, red eyes
  shield_hero: { hair: '#111827', hairLight: '#374151' }, // Naofumi
  spear_hero: { hair: '#facc15', hairLight: '#fde68a' }, // Motoyasu
  reincarnated_mage: { hair: '#7c2d12', hairLight: '#b45309' }, // Rudeus
  time_leaper: { hair: '#111827', hairLight: '#374151' }, // Subaru
  murim_log: { hair: '#111827', hairLight: '#374151' }, // Kenshiro
  noble_vampire: { hair: '#111827', hairLight: '#374151', eye: '#dc2626' }, // Raizel
  unordinary_ace: { hair: '#111827', hairLight: '#374151' }, // John Doe
  dungeon_farmer: { hair: '#f8fafc', hairLight: '#ffffff', eye: '#dc2626' }, // Bell: white hair, red eyes
  hero_hunter: { hair: '#1c1917', hairLight: '#44403c', eye: '#facc15' }, // Garou
};

export function applyLookFix<T extends object>(id: string, look: T): T {
  const fix = LOOK_FIXES[id];
  return fix ? ({ ...look, ...fix } as T) : look;
}
