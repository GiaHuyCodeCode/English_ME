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

/** Weapons that cut or stab: their wielders carry a blow on through the boss and out behind it. */
const BLADE_WEAPONS: ReadonlySet<WeaponKind> = new Set<WeaponKind>([
  'sword', 'twin', 'cleaver', 'greatsword', 'zsaber', 'katana', 'nodachi', 'scythe', 'lance', 'kunai', 'nichirin', 'triple', 'odm',
  'automail', 'flamekatana', 'chokuto', 'dagger', 'spear', 'jian', 'chainblade', 'rapier', 'demonblade', 'dragonblade', 'chainsaw',
  'battleaxe', 'nanoblade', 'pincer', 'dreamblade', 'throwingstar', 'hoe',
]);

export function isBladeWeapon(w: WeaponKind): boolean {
  return BLADE_WEAPONS.has(w);
}

export const WARRIOR_WEAPON = {
  azure_blade: 'twin',
  crimson_moon: 'twin',
  flame_brawler: 'fist',
  steel_vanguard: 'greatsword',
  lunar_samurai: 'katana',
  solar_flux: 'battleaxe',
  emerald_saber: 'nichirin',
  thunder_ronin: 'nodachi',
  void_reaper: 'scythe',
  aurora_valkyrie: 'rapier',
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
  iron_monk: 'fist',
  plum_swordsman: 'jian',
  card_magician: 'cards',
  chain_hunter: 'scythe',
  beast_tamer: 'beastclaw',
  mecha_pilot: 'chainsaw',
  idol_mage: 'mic',
  ink_painter: 'brush',
  dragon_emperor: 'gauntlet',
  time_sage: 'cards',
  phoenix_saint: 'fist',
  abyss_king: 'seal',
  sprout_guardian: 'vine',
  dumpling_chef: 'fist',
  story_reader: 'spear',
  spirit_medium: 'staff',
  electric_cat: 'paw',
  estate_engineer: 'blueprint',
  insect_shifter: 'pincer',
  dream_swordsman: 'dreamblade',
  saw_berserker: 'cleaver',
  boxer_ghost: 'wraps',
  barbarian_survivor: 'battleaxe',
  nano_murim: 'chainblade',
  hero_hunter: 'fist',
  dungeon_farmer: 'dagger',
  ...Object.fromEntries(NEW_WARRIORS.map(([id, , , , , , weapon]) => [id, weapon])),
} as Record<WarriorArchetypeId, WeaponKind>;
