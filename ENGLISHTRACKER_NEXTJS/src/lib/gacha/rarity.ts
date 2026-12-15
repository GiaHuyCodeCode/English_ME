// Hero tiers by how widely the character is recognised, not by how strong the hero is. Famous faces are rarer
// to pull, so a Goku or a Luffy feels like a catch; every tier has its own colour and its own share of pulls.
// Rates are public: BagShop prints this same table. The backend holds the same rates (GachaCatalog.TIER_RATE_PERCENT).
export type Tier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface TierInfo {
  tier: Tier;
  en: string;
  vi: string;
  /** Share of all pulls that land on this tier, in percent. */
  rate: number;
  /** Badge and frame colour of the tier. */
  color: string;
  /** One line a student can read: how well known the characters are. */
  fame: { en: string; vi: string };
}

export const TIERS: Readonly<Record<Tier, TierInfo>> = {
  8: { tier: 8, en: 'Mythic', vi: 'Thần thoại', rate: 1, color: '#ff5ac8', fame: { en: 'Icons of all anime', vi: 'Biểu tượng của cả làng anime' } },
  7: { tier: 7, en: 'Legendary', vi: 'Huyền thoại', rate: 3, color: '#ffd24a', fame: { en: 'Known by almost everyone', vi: 'Gần như ai cũng biết' } },
  6: { tier: 6, en: 'Epic', vi: 'Sử thi', rate: 6, color: '#b86bff', fame: { en: 'Famous leads and fan favourites', vi: 'Nhân vật chính, cực kỳ nổi tiếng' } },
  5: { tier: 5, en: 'Heroic', vi: 'Anh hùng', rate: 11, color: '#ff7a45', fame: { en: 'Stars of their series', vi: 'Ngôi sao của bộ phim' } },
  4: { tier: 4, en: 'Rare', vi: 'Hiếm', rate: 17, color: '#4aa8ff', fame: { en: 'Well known to anime fans', vi: 'Fan anime đều biết' } },
  3: { tier: 3, en: 'Uncommon', vi: 'Khá hiếm', rate: 21, color: '#3ecf8e', fame: { en: 'Known by regular viewers', vi: 'Người xem thường xuyên biết' } },
  2: { tier: 2, en: 'Common', vi: 'Thường', rate: 22, color: '#b9bdd2', fame: { en: 'Loved by dedicated fans', vi: 'Được fan cứng yêu thích' } },
  1: { tier: 1, en: 'Hidden Gem', vi: 'Ngọc ẩn', rate: 19, color: '#c9a27a', fame: { en: 'A one-of-a-kind find', vi: 'Viên ngọc ít người biết, độc bản' } },
};

export const TIER_ORDER: readonly Tier[] = [8, 7, 6, 5, 4, 3, 2, 1];

const BY_TIER: Readonly<Record<Tier, readonly string[]>> = {
  8: [
    'sun_saiyan', 'nine_tails', 'rubber_captain',
  ],
  7: [
    'sun_breath', 'caped_puncher', 'infinity_sorcerer', 'titan_heir', 'soul_swordsman', 'ki_master', 'storm_avenger',
  ],
  6: [
    'three_sword', 'scarlet_sharingan', 'fire_fairy', 'godspeed_kid', 'levelling_farmer', 'hero_academy',
    'chainsaw_heart', 'sky_scout', 'steel_alchemist', 'thunder_ronin', 'time_sage', 'abyss_king',
  ],
  5: [
    'solo_monarch', 'black_clover', 'flame_brawler', 'moon_sailor', 'flame_pillar', 'blast_hero', 'frost_flame',
    'azure_blade', 'aurora_valkyrie', 'spiral_ninja', 'dumpling_chef', 'card_magician', 'hunters_chain', 'slime_king',
    'murim_log', 'dream_swordsman',
  ],
  4: [
    'pegasus_knight', 'dragon_emperor', 'phoenix_saint', 'mist_breath', 'steel_vanguard', 'solar_flux',
    'alchemist_flame', 'saw_berserker', 'wind_yuno', 'devil_hunter', 'spy_thorn', 'stone_scientist', 'mecha_pilot',
    'shield_hero', 'crimson_moon', 'lunar_samurai', 'insect_breath', 'love_breath', 'esper_child', 'gravity_hero',
  ],
  3: [
    'water_breather', 'emerald_saber', 'void_reaper', 'iron_monk', 'idol_mage', 'sprout_guardian', 'electric_cat',
    'boxer_ghost', 'hero_hunter', 'bomb_devil', 'blue_exorcist', 'reincarnated_mage', 'shadow_atomic', 'time_leaper',
    'tower_climber', 'beast_tamer', 'greatest_builder', 'shadow_summoner',
  ],
  2: [
    'story_reader', 'tower_bam', 'ink_painter', 'insect_shifter', 'spear_hero', 'alchemy_princess', 'chain_hunter',
    'spirit_medium', 'mount_hua', 'solo_iron', 'plum_swordsman', 'dungeon_farmer', 'noble_vampire', 'returner_magic',
  ],
  1: [
    'estate_engineer', 'barbarian_survivor', 'nano_murim', 'tower_khun', 'tower_rak', 'murim_reborn', 'nano_demon',
    'reader_omniscient', 'constellation_writer', 'unordinary_ace',
  ],
};

const TIER_OF = new Map<string, Tier>(
  (Object.entries(BY_TIER) as [string, readonly string[]][]).flatMap(([t, ids]) => ids.map((id) => [id, Number(t) as Tier] as const)),
);

/** Every hero is listed above; a hero that is not (a new one) starts as Common until it is placed. */
export function tierOf(heroId: string): Tier {
  return TIER_OF.get(heroId) ?? 2;
}
