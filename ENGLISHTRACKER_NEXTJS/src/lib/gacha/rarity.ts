// Hero tiers by how widely the character is recognised, not by how strong the hero is. Famous faces are rarer
// to pull, so a Goku or a Luffy feels like a catch. Rates are public: BagShop prints this same table.
export type Tier = 1 | 2 | 3 | 4 | 5;

export interface TierInfo {
  tier: Tier;
  en: string;
  vi: string;
  /** Share of all pulls that land on this tier, in percent. */
  rate: number;
  /** One line a student can read: how well known the characters are. */
  fame: { en: string; vi: string };
}

export const TIERS: Readonly<Record<Tier, TierInfo>> = {
  5: { tier: 5, en: 'Legendary', vi: 'Huyền thoại', rate: 2, fame: { en: 'Known by almost everyone', vi: 'Gần như ai cũng biết' } },
  4: { tier: 4, en: 'Epic', vi: 'Sử thi', rate: 8, fame: { en: 'Famous leads and fan favourites', vi: 'Nhân vật chính, cực kỳ nổi tiếng' } },
  3: { tier: 3, en: 'Rare', vi: 'Hiếm', rate: 20, fame: { en: 'Well known to anime fans', vi: 'Fan anime đều biết' } },
  2: { tier: 2, en: 'Uncommon', vi: 'Khá hiếm', rate: 30, fame: { en: 'Known by regular viewers', vi: 'Người xem thường xuyên biết' } },
  1: { tier: 1, en: 'Common', vi: 'Thường', rate: 40, fame: { en: 'A hidden gem', vi: 'Viên ngọc ít người biết' } },
};

export const TIER_ORDER: readonly Tier[] = [5, 4, 3, 2, 1];

const TOP: readonly string[] = [
  'sun_saiyan', 'nine_tails', 'rubber_captain', 'sun_breath', 'caped_puncher', 'infinity_sorcerer', 'titan_heir', 'soul_swordsman',
];
const EPIC: readonly string[] = [
  'ki_master', 'storm_avenger', 'three_sword', 'scarlet_sharingan', 'fire_fairy', 'godspeed_kid', 'levelling_farmer', 'hero_academy',
  'chainsaw_heart', 'sky_scout', 'steel_alchemist', 'thunder_ronin', 'time_sage', 'abyss_king', 'solo_monarch', 'black_clover',
];
const RARE: readonly string[] = [
  'flame_brawler', 'pegasus_knight', 'dragon_emperor', 'phoenix_saint', 'moon_sailor', 'flame_pillar', 'mist_breath', 'frost_flame',
  'blast_hero', 'steel_vanguard', 'solar_flux', 'azure_blade', 'aurora_valkyrie', 'spiral_ninja', 'dumpling_chef', 'card_magician',
  'hunters_chain', 'slime_king', 'alchemist_flame', 'dream_swordsman', 'saw_berserker', 'murim_log', 'wind_yuno', 'devil_hunter',
  'spy_thorn', 'stone_scientist', 'mecha_pilot', 'shield_hero',
];
const COMMON: readonly string[] = [
  'estate_engineer', 'barbarian_survivor', 'nano_murim', 'dungeon_farmer', 'solo_iron', 'tower_khun', 'tower_rak',
  'murim_reborn', 'nano_demon', 'plum_swordsman', 'mount_hua', 'reader_omniscient', 'constellation_writer', 'returner_magic',
  'noble_vampire', 'unordinary_ace', 'spear_hero', 'alchemy_princess', 'insect_shifter', 'spirit_medium', 'ink_painter',
  'chain_hunter',
];

const EXPLICIT = new Map<string, Tier>([
  ...TOP.map((id) => [id, 5] as const),
  ...EPIC.map((id) => [id, 4] as const),
  ...RARE.map((id) => [id, 3] as const),
  ...COMMON.map((id) => [id, 1] as const),
]);

/** Heroes not listed above are the middle tier: recognised by anyone who watches the series. */
export function tierOf(heroId: string): Tier {
  return EXPLICIT.get(heroId) ?? 2;
}
