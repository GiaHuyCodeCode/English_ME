import { WARRIOR_ROSTER, LEGENDARY_WARRIORS, type WarriorArchetypeId } from '../../components/exercises/vocabulary-blocks/combat-engine';
import { HERO_IDENTITY } from '../../components/exercises/vocabulary-blocks/hero-identity/index';
import type { SchoolId } from '../../components/exercises/vocabulary-blocks/hero-schools';
import { WARRIOR_WEAPON, type WeaponKind } from '../warrior-weapons';
import { HERO_WEAPON_FORGE } from '../weapon-forge';
import { TEASER_BY_HERO, type TeaserWord } from './teasers';
import { rankOf, type RankId } from './rank';

export interface HeroCatalogEntry {
  id: WarriorArchetypeId;
  /** Hero display name, kept in English. */
  name: string;
  school: SchoolId;
  /** Anime / manhwa the hero comes from, kept as written. */
  work: string;
  /** Original character the hero is modelled on. */
  character: string;
  legendary: boolean;
  /** True for female heroes eligible in the Waifu chest (67 heroes across the 150-hero roster). */
  female: boolean;
  /** How the hero fights (see rank.ts): seven equal ranks, and Huyền Thoại above them. */
  rank: RankId;
  weapon: WeaponKind;
  /** Fights with the body rather than a weapon; shown as "Martial Arts / Nhu thuật". */
  unarmed: boolean;
  ultiName: string;
  firstTechnique: string;
  teaser: TeaserWord;
}

/**
 * Weapon kinds that are the body itself. `seal` (ninja hand signs) and `cards` (a magician's deck) are left out:
 * those heroes do wield something. Forge archetype `flame_kick_gear` (Sanji's kicks) is unarmed too.
 */
const UNARMED_KINDS: ReadonlySet<WeaponKind> = new Set<WeaponKind>([
  'fist', 'ki', 'claw', 'glove', 'frostfire', 'starfist', 'beastclaw', 'gauntlet', 'paw', 'wraps',
]);

function isUnarmed(id: WarriorArchetypeId): boolean {
  const kind = (WARRIOR_WEAPON as Record<string, WeaponKind>)[id] ?? 'sword';
  return UNARMED_KINDS.has(kind) || HERO_WEAPON_FORGE[id]?.archetype === 'flame_kick_gear';
}

const LEGENDARY = new Set<string>(LEGENDARY_WARRIORS);

/**
 * Female heroes eligible for the Waifu chest (67 total: 17 from Waves 1–4 including Maka Albarn & Soul,
 * plus all 50 Wave E heroes). Kept in 1-to-1 parity with backend hero-catalog.json.
 */
export const FEMALE_HERO_IDS: ReadonlySet<WarriorArchetypeId> = new Set<WarriorArchetypeId>([
  // Batch 1-3 (8)
  'void_reaper', 'aurora_valkyrie', 'moon_sailor', 'plum_swordsman',
  'idol_mage', 'story_reader', 'electric_cat', 'nano_murim',
  // Batch 4 (9)
  'insect_breath', 'love_breath', 'gravity_hero', 'spy_thorn',
  'esper_child', 'bomb_devil', 'alchemy_princess', 'constellation_writer',
  'greatest_builder',
  // Batch 5 — Wave E (50)
  'frost_demon_maid', 'frost_spirit', 'ice_general', 'snow_dancer', 'oni_princess',
  'giant_maiden', 'slug_hokage', 'stone_empress', 'obsidian_guardian', 'quantum_bunny',
  'time_rebel', 'clock_spirit', 'goddess_hope', 'hydro_actress', 'storm_navigator',
  'water_goddess', 'water_king_mage', 'auto_memory_doll', 'yorha_blade', 'cyborg_eighteen',
  'darling_pilot', 'phantom_sniper', 'imperial_apothecary', 'bloom_scholar', 'blossom_medic',
  'flower_breather', 'cosplay_queen', 'eternal_elf', 'purple_mage', 'card_captor',
  'star_dress_mage', 'crimson_magus', 'psychic_gyaru', 'king_of_knights', 'dancer_hunter',
  'byakugan_princess', 'red_diva', 'crimson_explosion', 'titania_knight', 'lycoris_ace',
  'electro_archon', 'jade_lightning', 'railgun_ace', 'crimson_archer', 'scarf_sentinel',
  'zenin_blade', 'bamboo_demon', 'blood_fiend', 'control_devil', 'starlight_idol',
]);

export const HERO_CATALOG: readonly HeroCatalogEntry[] = WARRIOR_ROSTER.map((def) => {
  const identity = HERO_IDENTITY[def.id];
  return {
    id: def.id,
    name: def.name,
    school: identity.school,
    work: identity.source.work,
    character: identity.source.character,
    legendary: LEGENDARY.has(def.id),
    female: FEMALE_HERO_IDS.has(def.id),
    rank: rankOf({ school: identity.school, legendary: LEGENDARY.has(def.id) }),
    weapon: (WARRIOR_WEAPON as Record<string, WeaponKind>)[def.id] ?? 'sword',
    unarmed: isUnarmed(def.id),
    ultiName: identity.ulti.name,
    firstTechnique: identity.techniques[0].name,
    teaser: TEASER_BY_HERO[def.id],
  };
});

export function heroesBySchool(school: SchoolId): HeroCatalogEntry[] {
  return HERO_CATALOG.filter((h) => h.school === school);
}

export function heroesByWork(work: string): HeroCatalogEntry[] {
  return HERO_CATALOG.filter((h) => h.work === work);
}

/** 1 = five or more heroes, 2 = three or four, 3 = one or two. Drives bag prices. */
export function poolPriceTier(size: number): 1 | 2 | 3 {
  if (size >= 5) return 1;
  if (size >= 3) return 2;
  return 3;
}
