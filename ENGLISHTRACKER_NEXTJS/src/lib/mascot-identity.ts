/**
 * Mê pig identity: every student gets one skin colour + one accessory.
 * Stored on the existing student record, no new columns:
 *   color  = hex of the skin (must be one of MASCOT_SKINS)
 *   avatar = `pig:<accessory>` (column is VARCHAR(16); backend may upper-case it)
 */

export type SkinId = 'guava' | 'cerise' | 'citron' | 'mint' | 'sky' | 'lilac' | 'peach' | 'orchid' | 'sea' | 'sand';
export type AccessoryId =
  | 'astro' | 'ribbon' | 'glasses' | 'phones' | 'cap' | 'crown'
  | 'stache' | 'bowtie' | 'leaf' | 'star' | 'scarf' | 'horns';

export interface MascotSkin {
  id: SkinId;
  base: string;
  shade: string;
  light: string;
  /** Static Tailwind classes (kept literal so Tailwind can see them). */
  bg: string;
  text: string;
  border: string;
}

export interface MascotIdentity {
  skin: SkinId;
  accessory: AccessoryId;
}

export const MASCOT_SKINS: readonly MascotSkin[] = [
  { id: 'guava', base: '#FDB9BF', shade: '#D98F9A', light: '#FFD6DA', bg: 'bg-pink-500/15', text: 'text-pink-400', border: 'border-pink-500/30' },
  { id: 'cerise', base: '#F0628F', shade: '#C2426B', light: '#F78FB0', bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/30' },
  { id: 'citron', base: '#F2D45C', shade: '#C9AB3A', light: '#F8E58F', bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30' },
  { id: 'mint', base: '#8EDDB8', shade: '#63B891', light: '#B4EBD0', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  { id: 'sky', base: '#7FBFF2', shade: '#5A9AD0', light: '#A9D6F8', bg: 'bg-sky-500/15', text: 'text-sky-400', border: 'border-sky-500/30' },
  { id: 'lilac', base: '#B9A2EE', shade: '#947BC9', light: '#D3C3F6', bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/30' },
  { id: 'peach', base: '#F28B5B', shade: '#CC6A3E', light: '#F7AD88', bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30' },
  { id: 'orchid', base: '#E070C8', shade: '#B94FA3', light: '#EE9AD9', bg: 'bg-fuchsia-500/15', text: 'text-fuchsia-400', border: 'border-fuchsia-500/30' },
  { id: 'sea', base: '#4FA9A3', shade: '#368582', light: '#7CC8C2', bg: 'bg-teal-500/15', text: 'text-teal-400', border: 'border-teal-500/30' },
  { id: 'sand', base: '#B08D6A', shade: '#8A6C4D', light: '#CCAE8F', bg: 'bg-stone-500/15', text: 'text-stone-400', border: 'border-stone-500/30' },
];

export const MASCOT_ACCESSORIES: readonly AccessoryId[] = [
  'astro', 'ribbon', 'glasses', 'phones', 'cap', 'crown',
  'stache', 'bowtie', 'leaf', 'star', 'scarf', 'horns',
];

const COMBO_COUNT = MASCOT_SKINS.length * MASCOT_ACCESSORIES.length; // 120

export function comboAt(index: number): MascotIdentity {
  const i = Number.isFinite(index) && index > 0 ? Math.trunc(index) % COMBO_COUNT : 0;
  const s = i % MASCOT_SKINS.length;
  const round = Math.floor(i / MASCOT_SKINS.length);
  return {
    skin: MASCOT_SKINS[s].id,
    accessory: MASCOT_ACCESSORIES[(s + round) % MASCOT_ACCESSORIES.length],
  };
}

export function formatMascotAvatar(accessory: AccessoryId): string {
  return `pig:${accessory}`;
}

export function parseMascotAvatar(avatar?: string | null): AccessoryId | null {
  if (!avatar) return null;
  const m = /^pig:([a-z]{2,10})$/i.exec(avatar.trim());
  if (!m) return null;
  const id = m[1].toLowerCase();
  return (MASCOT_ACCESSORIES as readonly string[]).includes(id) ? (id as AccessoryId) : null;
}

export function skinFromHex(hex?: string | null): SkinId | null {
  if (!hex) return null;
  const h = hex.trim().toLowerCase();
  return MASCOT_SKINS.find((s) => s.base.toLowerCase() === h)?.id ?? null;
}

export function mascotSkin(id: SkinId): MascotSkin {
  return MASCOT_SKINS.find((s) => s.id === id) ?? MASCOT_SKINS[0];
}

export type StudentLike = { id: string; name: string; color: string; avatar: string };

const comboKey = (c: MascotIdentity) => `${c.skin}/${c.accessory}`;

export function resolveMascotIdentities(students: readonly StudentLike[]): Map<string, MascotIdentity> {
  const result = new Map<string, MascotIdentity>();
  const taken = new Set<string>();

  for (const s of students) {
    const accessory = parseMascotAvatar(s.avatar);
    const skin = skinFromHex(s.color);
    if (accessory && skin) {
      const identity = { skin, accessory };
      result.set(s.id, identity);
      taken.add(comboKey(identity));
    }
  }

  let cursor = 0;
  let overflow = 0;
  for (const s of students) {
    if (result.has(s.id)) continue;
    while (cursor < COMBO_COUNT && taken.has(comboKey(comboAt(cursor)))) cursor++;
    const identity = cursor < COMBO_COUNT ? comboAt(cursor++) : comboAt(overflow++);
    if (cursor <= COMBO_COUNT) taken.add(comboKey(identity));
    result.set(s.id, identity);
  }
  return result;
}

export function nextFreeIdentity(students: readonly StudentLike[]): { color: string; avatar: string } {
  const used = new Set(Array.from(resolveMascotIdentities(students).values()).map(comboKey));
  let identity = comboAt(used.size);
  for (let i = 0; i < COMBO_COUNT; i++) {
    const c = comboAt(i);
    if (!used.has(comboKey(c))) { identity = c; break; }
  }
  return { color: mascotSkin(identity.skin).base, avatar: formatMascotAvatar(identity.accessory) };
}

export function identityForName(students: readonly StudentLike[], name?: string | null): MascotIdentity {
  const norm = (name ?? '').trim().toLowerCase();
  if (!norm) return comboAt(0);
  const found = students.find((s) => s.name.trim().toLowerCase() === norm);
  if (!found) return comboAt(0);
  return resolveMascotIdentities(students).get(found.id) ?? comboAt(0);
}

/** Text fallback for small avatars: never shows the `pig:<accessory>` storage token. */
export function displayInitials(avatar: string | null | undefined, name: string | null | undefined): string {
  if (avatar && avatar.trim() && !parseMascotAvatar(avatar) && !/^pig:/i.test(avatar.trim())) return avatar;
  const initials = (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 2);
  return initials || 'ST';
}
