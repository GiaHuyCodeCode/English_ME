// Weapon data lives outside the battle engine so the lobby's chibi renderer doesn't pull the whole engine.
import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { NEW_WARRIORS } from './warrior-expansion';

/** Weapon family per warrior: decides which moves the combo can draw. */
export type WeaponKind =
  | 'sword'
  | 'twin'
  | 'cleaver'
  | 'fist'
  | 'greatsword'
  | 'katana'
  | 'buster'
  | 'zsaber'
  | 'nodachi'
  | 'scythe'
  | 'lance'
  | 'kunai'
  | 'ki'
  | 'nichirin'
  | 'triple'
  | 'odm'
  | 'seal'
  | 'automail'
  | 'wand'
  | 'flamekatana'
  | 'claw'
  | 'chokuto'
  | 'glove'
  | 'frostfire'
  | 'starfist'
  | 'dagger'
  | 'spear'
  | 'staff'
  | 'jian'
  | 'cards'
  | 'chainblade'
  | 'beastclaw'
  | 'gauntlet'
  | 'mic'
  | 'brush'
  | 'dragonblade'
  | 'rapier'
  | 'fan'
  | 'demonblade'
  | 'vine'
  | 'ladle'
  | 'book'
  | 'talisman'
  | 'paw'
  | 'blueprint'
  | 'pincer'
  | 'dreamblade'
  | 'chainsaw'
  | 'wraps'
  | 'battleaxe'
  | 'nanoblade'
  | 'throwingstar'
  | 'hoe';

/** Weapons that fight bare-handed (punches, palms, hand signs). */
export function isHandWeapon(w: WeaponKind): boolean {
  return w === 'fist' || w === 'ki' || w === 'seal' || w === 'claw' || w === 'glove' || w === 'frostfire' || w === 'starfist'
    || w === 'cards' || w === 'beastclaw' || w === 'gauntlet' || w === 'paw' || w === 'wraps';
}

export const WARRIOR_WEAPON = {
  azure_blade: 'twin',
  crimson_moon: 'cleaver',
  flame_brawler: 'fist',
  steel_vanguard: 'greatsword',
  lunar_samurai: 'katana',
  solar_flux: 'buster',
  emerald_saber: 'zsaber',
  thunder_ronin: 'nodachi',
  void_reaper: 'scythe',
  aurora_valkyrie: 'lance',
  spiral_ninja: 'kunai',
  ki_master: 'ki',
  water_breather: 'nichirin',
  three_sword: 'triple',
  sky_scout: 'odm',
  infinity_sorcerer: 'seal',
  steel_alchemist: 'automail',
  moon_sailor: 'wand',
  flame_pillar: 'flamekatana',
  godspeed_kid: 'claw',
  storm_avenger: 'chokuto',
  caped_puncher: 'glove',
  frost_flame: 'frostfire',
  pegasus_knight: 'starfist',
  shadow_summoner: 'dagger',
  tower_climber: 'spear',
  iron_monk: 'staff',
  plum_swordsman: 'jian',
  card_magician: 'cards',
  chain_hunter: 'chainblade',
  beast_tamer: 'beastclaw',
  mecha_pilot: 'gauntlet',
  idol_mage: 'mic',
  ink_painter: 'brush',
  dragon_emperor: 'dragonblade',
  time_sage: 'rapier',
  phoenix_saint: 'fan',
  abyss_king: 'demonblade',
  sprout_guardian: 'vine',
  dumpling_chef: 'ladle',
  story_reader: 'book',
  spirit_medium: 'talisman',
  electric_cat: 'paw',
  estate_engineer: 'blueprint',
  insect_shifter: 'pincer',
  dream_swordsman: 'dreamblade',
  saw_berserker: 'chainsaw',
  boxer_ghost: 'wraps',
  barbarian_survivor: 'battleaxe',
  nano_murim: 'nanoblade',
  hero_hunter: 'throwingstar',
  dungeon_farmer: 'hoe',
  ...Object.fromEntries(NEW_WARRIORS.map(([id, , , , , , weapon]) => [id, weapon])),
} as Record<WarriorArchetypeId, WeaponKind>;
