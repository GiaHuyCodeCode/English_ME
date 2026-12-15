import { drawWeaponEvolution, reshape, type WeaponMod } from './weapon-evolution';
import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';

export const WEAPON_ARCHETYPES = [
  'katana_nichirin',
  'great_cleaver',
  'twin_blades',
  'triple_katana',
  'whip_ribbon',
  'polearm_spear',
  'reaper_scythe',
  'war_axe_hammer',
  'heavy_shield',
  'chainsaw_drill',
  'firearm_grenade',
  'automail_alchemy',
  'fist_aura_gear',
  'flame_kick_gear',
  'hand_seal_orb',
  'throwing_arsenal',
  'grimoire_script_pen',
  'tech_gadget_blueprint',
  'summon_orbit_companion',
  'rapier_needle_jian',
] as const;

export type WeaponArchetype = (typeof WEAPON_ARCHETYPES)[number];

export type CritterCompanionId =
  | 'bat'
  | 'bird'
  | 'butterfly'
  | 'eyeball'
  | 'fishSchool'
  | 'flyingSkull'
  | 'frog'
  | 'ghost'
  | 'jellyfish'
  | 'slime'
  | 'snake'
  | 'wisp';

export type GuardStyle =
  | 'tsuba'
  | 'flame'
  | 'butterfly'
  | 'hex'
  | 'cross'
  | 'basket'
  | 'ring'
  | 'none'
  | 'crest'
  | 'chain';

export type TipStyle =
  | 'pointed'
  | 'cleaver'
  | 'hooked'
  | 'spear'
  | 'barbed'
  | 'serrated'
  | 'blunt'
  | 'needle'
  | 'drill'
  | 'crescent';

export type OffhandKind =
  | 'blade2'
  | 'shield'
  | 'orb'
  | 'cards'
  | 'kunai'
  | 'chain'
  | 'pistol'
  | 'book'
  | 'pocket'
  | 'seal'
  | 'capsule';

export type BackWeaponKind =
  | 'wado_mouth'
  | 'wings_phoenix'
  | 'halo_guanyin'
  | 'wings_devil'
  | 'slime_orb'
  | 'lighthouse'
  | 'plum_swords'
  | 'thorn_spikes'
  | 'chainsaw_crest'
  | 'mahoraga_wheel'
  | 'dragon_shield';

export interface WeaponBlueprint {
  archetype: WeaponArchetype;
  /** Art-pixel length along primary axis (6..26 integer). */
  length: number;
  /** Art-pixel thickness (1..5 integer). */
  width: number;
  /** [dark, mid, bright, glow] hex colors. */
  palette: readonly [string, string, string, string];
  guardStyle: GuardStyle;
  tipStyle: TipStyle;
  offhand?: OffhandKind;
  backWeapon?: BackWeaponKind;
  form3Variant: string;
  form4Companion: CritterCompanionId;
  motifSeed: number;
}

const bp = (
  archetype: WeaponArchetype,
  length: number,
  width: number,
  palette: readonly [string, string, string, string],
  guardStyle: GuardStyle,
  tipStyle: TipStyle,
  form3Variant: string,
  form4Companion: CritterCompanionId,
  motifSeed: number,
  extra: { offhand?: OffhandKind; backWeapon?: BackWeaponKind } = {},
): WeaponBlueprint => ({
  archetype,
  length: Math.max(6, Math.min(26, Math.round(length))),
  width: Math.max(1, Math.min(5, Math.round(width))),
  palette,
  guardStyle,
  tipStyle,
  form3Variant,
  form4Companion,
  motifSeed,
  ...extra,
});

export const HERO_WEAPON_FORGE: Record<WarriorArchetypeId, WeaponBlueprint> = {
  // 1. Breathing (10)
  water_breather: bp('katana_nichirin', 16, 2, ['#062a4f', '#1d4ed8', '#60a5fa', '#bae6fd'], 'hex', 'pointed', 'water_dragon_edge', 'fishSchool', 101),
  flame_pillar: bp('katana_nichirin', 17, 2, ['#7c2d12', '#ea580c', '#fb923c', '#fde047'], 'flame', 'pointed', 'rengoku_blaze', 'wisp', 102),
  thunder_ronin: bp('katana_nichirin', 19, 2, ['#1f2937', '#ca8a04', '#facc15', '#fef08a'], 'tsuba', 'pointed', 'godspeed_bolt', 'bird', 103),
  emerald_saber: bp('katana_nichirin', 17, 2, ['#14532d', '#16a34a', '#4ade80', '#bbf7d0'], 'crest', 'serrated', 'typhoon_gale', 'bird', 104),
  crimson_moon: bp('twin_blades', 15, 3, ['#7f1d1d', '#ca8a04', '#facc15', '#fef08a'], 'chain', 'crescent', 'sound_chain_twin', 'wisp', 105, { offhand: 'blade2' }),
  lunar_samurai: bp('katana_nichirin', 21, 2, ['#3b0764', '#9333ea', '#e879f9', '#facc15'], 'hex', 'barbed', 'flesh_crescent', 'eyeball', 106),
  sun_breath: bp('katana_nichirin', 16, 2, ['#111827', '#b91c1c', '#f97316', '#fde047'], 'flame', 'pointed', 'crimson_sun_blade', 'wisp', 107),
  mist_breath: bp('katana_nichirin', 15, 2, ['#164e63', '#67e8f9', '#cffafe', '#ffffff'], 'hex', 'pointed', 'obscuring_mist', 'ghost', 108),
  insect_breath: bp('rapier_needle_jian', 16, 1, ['#3b0764', '#9333ea', '#d8b4fe', '#67e8f9'], 'butterfly', 'needle', 'wisteria_sting', 'butterfly', 109),
  love_breath: bp('whip_ribbon', 18, 1, ['#831843', '#ec4899', '#f9a8d4', '#fce7f3'], 'cross', 'pointed', 'love_ribbon_wave', 'butterfly', 110),

  // 2. Ninja (8)
  spiral_ninja: bp('throwing_arsenal', 9, 2, ['#78350f', '#eab308', '#fde047', '#ffffff'], 'cross', 'barbed', 'hiraishin_twin', 'frog', 201, { offhand: 'kunai' }),
  nine_tails: bp('throwing_arsenal', 9, 2, ['#1e3a8a', '#38bdf8', '#facc15', '#fef08a'], 'ring', 'pointed', 'kurama_rasengan', 'frog', 202, { offhand: 'orb' }),
  storm_avenger: bp('katana_nichirin', 16, 2, ['#1e1b4b', '#4338ca', '#818cf8', '#e0e7ff'], 'none', 'pointed', 'chidori_kusanagi', 'snake', 203),
  scarlet_sharingan: bp('twin_blades', 13, 2, ['#1e293b', '#94a3b8', '#e2e8f0', '#60a5fa'], 'tsuba', 'pointed', 'kamui_raikiri', 'eyeball', 204, { offhand: 'orb' }),
  beast_tamer: bp('fist_aura_gear', 8, 2, ['#451a03', '#a16207', '#fde047', '#ffffff'], 'none', 'barbed', 'twin_fang_claw', 'bat', 205),
  ink_painter: bp('grimoire_script_pen', 13, 2, ['#090b12', '#374151', '#d6d3d1', '#ef4444'], 'ring', 'pointed', 'super_beast_scroll', 'bird', 206, { offhand: 'book' }),
  insect_shifter: bp('hand_seal_orb', 9, 2, ['#1a2e05', '#4d7c0f', '#a3e635', '#d9f99d'], 'none', 'blunt', 'kikaichu_swarm', 'butterfly', 207, { offhand: 'seal' }),
  sprout_guardian: bp('whip_ribbon', 17, 2, ['#14532d', '#16a34a', '#4ade80', '#facc15'], 'ring', 'barbed', 'sage_wood_bind', 'snake', 208),

  // 3. Cosmo (6)
  sun_saiyan: bp('fist_aura_gear', 9, 3, ['#7c2d12', '#f59e0b', '#fde047', '#e0f2fe'], 'ring', 'blunt', 'ultra_instinct_aura', 'wisp', 301),
  ki_master: bp('fist_aura_gear', 9, 3, ['#3b0764', '#9333ea', '#e879f9', '#fde047'], 'ring', 'blunt', 'ultra_ego_flare', 'eyeball', 302),
  pegasus_knight: bp('fist_aura_gear', 9, 2, ['#1e3a8a', '#cbd5e1', '#f8fafc', '#fde047'], 'crest', 'blunt', 'sagittarius_gold', 'bird', 303),
  dragon_emperor: bp('heavy_shield', 12, 4, ['#064e3b', '#10b981', '#6ee7b7', '#fde047'], 'crest', 'pointed', 'excalibur_hand', 'snake', 304, { offhand: 'shield', backWeapon: 'dragon_shield' }),
  phoenix_saint: bp('summon_orbit_companion', 10, 2, ['#7f1d1d', '#f97316', '#fde047', '#ffffff'], 'flame', 'pointed', 'phoenix_wings_rise', 'bird', 305, { backWeapon: 'wings_phoenix' }),
  moon_sailor: bp('polearm_spear', 13, 2, ['#831843', '#ec4899', '#facc15', '#ffffff'], 'crest', 'crescent', 'eternal_tiara_rod', 'butterfly', 306),

  // 4. Pirate (4)
  rubber_captain: bp('fist_aura_gear', 9, 3, ['#450a0a', '#dc2626', '#111827', '#f8fafc'], 'none', 'blunt', 'gear5_nika_cloud', 'wisp', 401),
  three_sword: bp('triple_katana', 15, 2, ['#14532d', '#22c55e', '#e2e8f0', '#c084fc'], 'tsuba', 'pointed', 'king_of_hell_haki', 'ghost', 402, { offhand: 'blade2', backWeapon: 'wado_mouth' }),
  flame_brawler: bp('fist_aura_gear', 9, 3, ['#7c2d12', '#ea580c', '#fb923c', '#fde047'], 'none', 'blunt', 'flame_emperor_entei', 'wisp', 403),
  dumpling_chef: bp('flame_kick_gear', 10, 3, ['#7c2d12', '#f97316', '#fbbf24', '#38bdf8'], 'none', 'blunt', 'ifrit_jambe_blue', 'wisp', 404, { offhand: 'pocket' }),

  // 5. Reaper (5)
  soul_swordsman: bp('great_cleaver', 19, 4, ['#111827', '#374151', '#e2e8f0', '#ef4444'], 'chain', 'cleaver', 'tensa_zangetsu_black', 'flyingSkull', 501),
  dream_swordsman: bp('rapier_needle_jian', 16, 1, ['#312e81', '#818cf8', '#e0e7ff', '#c084fc'], 'hex', 'pointed', 'hogyoku_fusion', 'eyeball', 502, { offhand: 'orb' }),
  electric_cat: bp('fist_aura_gear', 8, 2, ['#713f12', '#eab308', '#fde047', '#a855f7'], 'none', 'barbed', 'raiju_thunder_claw', 'wisp', 503),
  saw_berserker: bp('great_cleaver', 20, 5, ['#450a0a', '#991b1b', '#e2e8f0', '#facc15'], 'none', 'serrated', 'bankai_nozarashi', 'flyingSkull', 504),
  void_reaper: bp('reaper_scythe', 18, 3, ['#090b12', '#991b1b', '#ef4444', '#f8fafc'], 'none', 'hooked', 'kishin_hunter_scythe', 'flyingSkull', 505),

  // 6. Jujutsu (5)
  infinity_sorcerer: bp('hand_seal_orb', 9, 2, ['#1e3a8a', '#38bdf8', '#ef4444', '#a855f7'], 'none', 'blunt', 'hollow_purple_six_eyes', 'eyeball', 601, { offhand: 'orb' }),
  abyss_king: bp('hand_seal_orb', 10, 2, ['#450a0a', '#b91c1c', '#f97316', '#fde047'], 'none', 'barbed', 'malevolent_kamutoke', 'flyingSkull', 602, { offhand: 'seal' }),
  shadow_summoner: bp('twin_blades', 11, 2, ['#0f172a', '#334155', '#94a3b8', '#facc15'], 'none', 'pointed', 'mahoraga_wheel_form', 'frog', 603, { offhand: 'seal', backWeapon: 'mahoraga_wheel' }),
  spirit_medium: bp('polearm_spear', 18, 2, ['#3b0764', '#7c3aed', '#facc15', '#fef08a'], 'ring', 'blunt', 'shakujo_kazaana', 'ghost', 604),
  blue_exorcist: bp('katana_nichirin', 16, 2, ['#1e3a8a', '#0ea5e9', '#67e8f9', '#e0f2fe'], 'tsuba', 'pointed', 'satan_blue_flame', 'wisp', 605),

  // 7. Mage (9)
  fire_fairy: bp('fist_aura_gear', 9, 3, ['#7c2d12', '#f97316', '#fde047', '#60a5fa'], 'none', 'blunt', 'lightning_flame_dragon', 'wisp', 701),
  black_clover: bp('great_cleaver', 20, 5, ['#090b12', '#1f2937', '#dc2626', '#f87171'], 'cross', 'cleaver', 'devil_union_dual', 'bat', 702, { offhand: 'blade2', backWeapon: 'wings_devil' }),
  wind_yuno: bp('katana_nichirin', 17, 2, ['#064e3b', '#10b981', '#6ee7b7', '#fde047'], 'crest', 'pointed', 'spirit_of_zephyr', 'bird', 703),
  devil_hunter: bp('katana_nichirin', 20, 3, ['#0f0a1e', '#4c1d95', '#a855f7', '#e9d5ff'], 'tsuba', 'pointed', 'dimension_slash_equinox', 'ghost', 704),
  story_reader: bp('grimoire_script_pen', 17, 2, ['#1e3a8a', '#2563eb', '#60a5fa', '#e0f2fe'], 'crest', 'spear', 'valkyrie_dress_lance', 'fishSchool', 705, { offhand: 'book' }),
  reincarnated_mage: bp('polearm_spear', 18, 2, ['#164e63', '#0284c7', '#38bdf8', '#fde047'], 'crest', 'crescent', 'aqua_heartia_quad', 'jellyfish', 706),
  returner_magic: bp('grimoire_script_pen', 12, 2, ['#1e1b4b', '#6366f1', '#22d3ee', '#e0f2fe'], 'hex', 'pointed', 'fifth_circle_matrix', 'wisp', 707, { offhand: 'orb' }),
  slime_king: bp('summon_orbit_companion', 15, 2, ['#0c4a6e', '#0ea5e9', '#67e8f9', '#a855f7'], 'tsuba', 'pointed', 'beelzebuth_wings', 'slime', 708, { backWeapon: 'slime_orb' }),
  solar_flux: bp('war_axe_hammer', 18, 4, ['#78350f', '#d97706', '#facc15', '#ffffff'], 'crest', 'crescent', 'the_one_rhitta', 'wisp', 709),

  // 8. Alchemy (8)
  steel_alchemist: bp('automail_alchemy', 13, 2, ['#334155', '#94a3b8', '#f1f5f9', '#38bdf8'], 'none', 'pointed', 'alchemic_transmute_blade', 'wisp', 801),
  alchemist_flame: bp('automail_alchemy', 8, 2, ['#7f1d1d', '#f8fafc', '#ef4444', '#fde047'], 'none', 'blunt', 'ignition_snap_inferno', 'wisp', 802),
  alchemy_princess: bp('throwing_arsenal', 8, 1, ['#78350f', '#fbbf24', '#fef08a', '#4ade80'], 'ring', 'pointed', 'alkahestry_array', 'slime', 803, { offhand: 'kunai' }),
  stone_scientist: bp('tech_gadget_blueprint', 13, 2, ['#14532d', '#22c55e', '#84cc16', '#fde047'], 'none', 'pointed', 'medusa_petrifier', 'jellyfish', 804),
  estate_engineer: bp('tech_gadget_blueprint', 15, 3, ['#78350f', '#eab308', '#fde047', '#38bdf8'], 'none', 'cleaver', 'holy_shovel_blueprint', 'slime', 805, { offhand: 'capsule' }),
  mecha_pilot: bp('chainsaw_drill', 15, 3, ['#064e3b', '#10b981', '#34d399', '#fde047'], 'ring', 'drill', 'giga_drill_breaker', 'wisp', 806),
  greatest_builder: bp('firearm_grenade', 12, 3, ['#0c4a6e', '#0ea5e9', '#67e8f9', '#f472b6'], 'none', 'blunt', 'capsule_time_machine', 'jellyfish', 807, { offhand: 'capsule' }),
  nano_murim: bp('whip_ribbon', 17, 1, ['#7c2d12', '#f97316', '#f472b6', '#22d3ee'], 'none', 'needle', 'monowire_netrunner', 'jellyfish', 808),

  // 9. Hero (7)
  hero_academy: bp('fist_aura_gear', 9, 2, ['#14532d', '#22c55e', '#f8fafc', '#111827'], 'none', 'blunt', 'blackwhip_ofa_100', 'wisp', 901),
  blast_hero: bp('firearm_grenade', 11, 4, ['#14532d', '#3f6212', '#f97316', '#fde047'], 'crest', 'blunt', 'cluster_grenadier', 'wisp', 902, { offhand: 'pistol' }),
  gravity_hero: bp('fist_aura_gear', 8, 2, ['#831843', '#f472b6', '#fbcfe8', '#ffffff'], 'none', 'blunt', 'zero_gravity_debris', 'jellyfish', 903),
  frost_flame: bp('hand_seal_orb', 9, 2, ['#1e3a8a', '#38bdf8', '#f97316', '#ffffff'], 'none', 'blunt', 'phosphor_dual_orb', 'wisp', 904, { offhand: 'orb' }),
  caped_puncher: bp('fist_aura_gear', 9, 3, ['#7f1d1d', '#dc2626', '#f87171', '#fef08a'], 'none', 'blunt', 'serious_punch_shock', 'wisp', 905),
  hero_hunter: bp('fist_aura_gear', 9, 2, ['#1e3a8a', '#38bdf8', '#a855f7', '#ffffff'], 'none', 'blunt', 'cosmic_fear_nebula', 'eyeball', 906),
  esper_child: bp('hand_seal_orb', 9, 2, ['#064e3b', '#22c55e', '#86efac', '#ffffff'], 'none', 'blunt', 'tornado_of_terror', 'jellyfish', 907, { offhand: 'orb' }),

  // 10. Hunter (8)
  godspeed_kid: bp('fist_aura_gear', 8, 2, ['#1e3a8a', '#60a5fa', '#e0f2fe', '#ffffff'], 'none', 'barbed', 'kanmuru_lightning', 'wisp', 1001),
  hunters_chain: bp('whip_ribbon', 16, 1, ['#334155', '#94a3b8', '#f8fafc', '#ef4444'], 'cross', 'barbed', 'emperor_time_chains', 'eyeball', 1002, { offhand: 'chain' }),
  card_magician: bp('throwing_arsenal', 8, 2, ['#831843', '#ec4899', '#f8fafc', '#dc2626'], 'none', 'pointed', 'bungee_gum_cards', 'butterfly', 1003, { offhand: 'cards' }),
  levelling_farmer: bp('hand_seal_orb', 9, 2, ['#7c2d12', '#f59e0b', '#fde047', '#ffffff'], 'none', 'blunt', 'adult_gon_jajanken', 'frog', 1004, { offhand: 'orb' }),
  chain_hunter: bp('reaper_scythe', 17, 3, ['#450a0a', '#dc2626', '#18181b', '#f8fafc'], 'none', 'cleaver', 'thirteen_jason_knives', 'flyingSkull', 1005),
  spy_thorn: bp('twin_blades', 12, 1, ['#78350f', '#ca8a04', '#fde047', '#ef4444'], 'ring', 'needle', 'thorn_princess_stiletto', 'butterfly', 1006, { offhand: 'blade2' }),
  chainsaw_heart: bp('chainsaw_drill', 16, 4, ['#7c2d12', '#ea580c', '#cbd5e1', '#ef4444'], 'none', 'serrated', 'hero_of_hell_crest', 'flyingSkull', 1007, { offhand: 'blade2', backWeapon: 'chainsaw_crest' }),
  bomb_devil: bp('firearm_grenade', 9, 3, ['#7f1d1d', '#ef4444', '#f97316', '#fde047'], 'ring', 'blunt', 'bomb_devil_detonate', 'wisp', 1008),

  // 11. Brawler (4)
  boxer_ghost: bp('fist_aura_gear', 9, 3, ['#7f1d1d', '#dc2626', '#fca5a5', '#ffffff'], 'none', 'blunt', 'dempsey_roll_jet', 'wisp', 1101),
  murim_log: bp('fist_aura_gear', 9, 2, ['#1e3a8a', '#3b82f6', '#ef4444', '#ffffff'], 'none', 'blunt', 'hokuto_seven_stars', 'wisp', 1102),
  iron_monk: bp('summon_orbit_companion', 9, 2, ['#713f12', '#eab308', '#fde047', '#ffffff'], 'ring', 'blunt', 'guanyin_zero_hand', 'bird', 1103, { backWeapon: 'halo_guanyin' }),
  barbarian_survivor: bp('war_axe_hammer', 17, 4, ['#78350f', '#94a3b8', '#e2e8f0', '#ef4444'], 'none', 'cleaver', 'twin_viking_axes', 'flyingSkull', 1104, { offhand: 'blade2' }),

  // 12. Shadow (6)
  solo_monarch: bp('twin_blades', 13, 2, ['#2e1065', '#7c3aed', '#c084fc', '#59e1ff'], 'none', 'barbed', 'kamish_wrath_arise', 'ghost', 1201, { offhand: 'blade2' }),
  solo_iron: bp('great_cleaver', 19, 4, ['#450a0a', '#b91c1c', '#e2e8f0', '#a855f7'], 'cross', 'pointed', 'demon_king_baran_sword', 'ghost', 1202),
  shadow_atomic: bp('rapier_needle_jian', 16, 2, ['#090b12', '#4c1d95', '#a855f7', '#ffffff'], 'none', 'pointed', 'i_am_atomic_slime', 'slime', 1203),
  noble_vampire: bp('summon_orbit_companion', 10, 2, ['#450a0a', '#dc2626', '#f87171', '#ffffff'], 'none', 'blunt', 'blood_field_wings', 'bat', 1204, { backWeapon: 'wings_devil' }),
  time_sage: bp('throwing_arsenal', 9, 2, ['#713f12', '#eab308', '#fef08a', '#ffffff'], 'none', 'pointed', 'za_warudo_knives', 'eyeball', 1205, { offhand: 'cards' }),
  time_leaper: bp('whip_ribbon', 16, 1, ['#1e1b4b', '#312e81', '#a855f7', '#e9d5ff'], 'none', 'hooked', 'invisible_providence', 'ghost', 1206),

  // 13. Tower (5)
  tower_bam: bp('rapier_needle_jian', 16, 2, ['#78350f', '#facc15', '#38bdf8', '#ef4444'], 'ring', 'needle', 'enryu_red_thorn', 'fishSchool', 1301, { backWeapon: 'thorn_spikes' }),
  tower_khun: bp('summon_orbit_companion', 18, 2, ['#1e3a8a', '#38bdf8', '#bae6fd', '#ffffff'], 'crest', 'spear', 'lighthouse_sweetfish', 'jellyfish', 1302, { backWeapon: 'lighthouse' }),
  tower_rak: bp('polearm_spear', 23, 3, ['#451a03', '#b45309', '#f59e0b', '#84cc16'], 'none', 'spear', 'ancient_rock_spear', 'snake', 1303),
  tower_climber: bp('polearm_spear', 21, 2, ['#450a0a', '#dc2626', '#f87171', '#4cc9f0'], 'none', 'barbed', 'gae_bolg_crimson', 'bird', 1304),
  spear_hero: bp('polearm_spear', 20, 2, ['#78350f', '#eab308', '#fde047', '#ef4444'], 'crest', 'spear', 'brionac_filo_plume', 'bird', 1305),

  // 14. Murim (4)
  mount_hua: bp('rapier_needle_jian', 16, 2, ['#831843', '#e2e8f0', '#f472b6', '#ffffff'], 'cross', 'pointed', 'twenty_four_plum_qi', 'butterfly', 1401),
  plum_swordsman: bp('summon_orbit_companion', 15, 2, ['#831843', '#f472b6', '#fbcfe8', '#ffffff'], 'cross', 'pointed', 'orbiting_plum_blades', 'butterfly', 1402, { backWeapon: 'plum_swords' }),
  murim_reborn: bp('katana_nichirin', 18, 2, ['#090b12', '#1e293b', '#94a3b8', '#38bdf8'], 'tsuba', 'pointed', 'snow_flower_northern_qi', 'ghost', 1403),
  nano_demon: bp('katana_nichirin', 16, 2, ['#164e63', '#06b6d4', '#67e8f9', '#e879f9'], 'hex', 'pointed', 'nano_invisible_qi', 'jellyfish', 1404),

  // 15. Legend (7)
  azure_blade: bp('twin_blades', 14, 2, ['#0f172a', '#0284c7', '#38bdf8', '#4ade80'], 'cross', 'pointed', 'starburst_dual', 'bird', 1501, { offhand: 'blade2' }),
  aurora_valkyrie: bp('rapier_needle_jian', 17, 1, ['#0f766e', '#e2e8f0', '#5eead4', '#ffffff'], 'basket', 'needle', 'mothers_rosario_11', 'bird', 1502),
  steel_vanguard: bp('great_cleaver', 22, 5, ['#1e293b', '#64748b', '#cbd5e1', '#ef4444'], 'cross', 'cleaver', 'berserker_dragonslayer', 'flyingSkull', 1503),
  sky_scout: bp('twin_blades', 13, 1, ['#334155', '#94a3b8', '#e2e8f0', '#ffffff'], 'none', 'pointed', 'odm_levi_spin', 'bird', 1504, { offhand: 'blade2' }),
  titan_heir: bp('twin_blades', 13, 2, ['#451a03', '#94a3b8', '#f59e0b', '#fde047'], 'none', 'pointed', 'rumbling_titan_spark', 'wisp', 1505, { offhand: 'blade2' }),
  shield_hero: bp('heavy_shield', 12, 4, ['#14532d', '#22c55e', '#86efac', '#ef4444'], 'crest', 'blunt', 'wrath_shield_blood', 'bird', 1506, { offhand: 'shield' }),
  dungeon_farmer: bp('twin_blades', 10, 2, ['#1e1b4b', '#38bdf8', '#f8fafc', '#ef4444'], 'none', 'pointed', 'argonaut_hestia_bell', 'wisp', 1507, { offhand: 'orb' }),

  // 16. Script (4)
  reader_omniscient: bp('grimoire_script_pen', 15, 2, ['#0c4a6e', '#e2e8f0', '#38bdf8', '#ffffff'], 'cross', 'pointed', 'unbroken_faith_demon', 'wisp', 1601, { offhand: 'book', backWeapon: 'wings_devil' }),
  constellation_writer: bp('grimoire_script_pen', 12, 2, ['#090b12', '#4c1d95', '#a855f7', '#facc15'], 'none', 'pointed', 'black_flame_manuscript', 'ghost', 1602, { offhand: 'book' }),
  idol_mage: bp('tech_gadget_blueprint', 12, 2, ['#0f766e', '#2dd4bf', '#67e8f9', '#f472b6'], 'ring', 'blunt', 'miku_concert_beam', 'butterfly', 1603, { offhand: 'capsule' }),
  unordinary_ace: bp('fist_aura_gear', 9, 2, ['#111827', '#4c1d95', '#facc15', '#ffffff'], 'none', 'blunt', 'four_aura_copy', 'eyeball', 1604),
};

const DARK = '#090b12';

function ipx(c: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function iline(c: CanvasRenderingContext2D, color: string, x0: number, y0: number, x1: number, y1: number, w = 1) {
  c.fillStyle = color;
  const bw = Math.max(1, Math.round(w));
  const rx0 = Math.round(x0);
  const ry0 = Math.round(y0);
  const rx1 = Math.round(x1);
  const ry1 = Math.round(y1);
  const dx = rx1 - rx0;
  const dy = ry1 - ry0;
  const span = Math.max(Math.abs(dx), Math.abs(dy));
  const stepInc = bw >= 4 ? 2 : 1;
  const steps = Math.max(1, Math.ceil(span / stepInc));
  const off = Math.floor(bw / 2);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(rx0 + (dx * i) / steps) - off;
    const y = Math.round(ry0 + (dy * i) / steps) - off;
    c.fillRect(x, y, bw, bw);
  }
}

function ioutlinedLine(c: CanvasRenderingContext2D, color: string, x0: number, y0: number, x1: number, y1: number, w: number) {
  const bw = Math.max(1, Math.round(w));
  iline(c, DARK, x0, y0, x1, y1, bw + 2);
  iline(c, color, x0, y0, x1, y1, bw);
}

function ibox(c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.max(1, Math.round(w));
  const rh = Math.max(1, Math.round(h));
  ipx(c, DARK, rx - 1, ry - 1, rw + 2, rh + 2);
  ipx(c, color, rx, ry, rw, rh);
}

/**
 * Miniature pixel sprites for the 12 critters/* Form 4 companions.
 * Anchored in the upper-left behind-shoulder pocket (x: 2..13, y: 2..14) so they never occlude the hero or weapon.
 */
export function drawForm4Companion(
  c: CanvasRenderingContext2D,
  critter: CritterCompanionId,
  palette: readonly [string, string, string, string],
  cx: number,
  cy: number,
  frame = 0,
): void {
  const [dark, mid, bright, glow] = palette;
  const bob = frame % 2;
  const x = Math.max(2, Math.min(8, Math.round(cx)));
  const y = Math.max(2, Math.min(8, Math.round(cy + bob)));

  switch (critter) {
    case 'bat':
      // Wings + red-eyed head
      ipx(c, DARK, x, y + 1, 9, 4);
      ipx(c, dark, x, y + 2, 3, 2);
      ipx(c, dark, x + 6, y + 2, 3, 2);
      ipx(c, mid, x + 3, y + 1, 3, 4);
      ipx(c, '#ef4444', x + 3, y + 2, 1, 1);
      ipx(c, '#ef4444', x + 5, y + 2, 1, 1);
      ipx(c, bright, x + 1, y + 1, 1, 1);
      ipx(c, bright, x + 7, y + 1, 1, 1);
      break;
    case 'bird':
      // Winged phoenix / spirit bird
      ipx(c, DARK, x + 1, y + 1, 7, 5);
      ipx(c, mid, x + 2, y + 2, 4, 3);
      ipx(c, bright, x + 1, y + 1, 3, 2);
      ipx(c, glow, x + 6, y + 2, 2, 1);
      ipx(c, '#ffffff', x + 4, y + 2, 1, 1);
      ipx(c, '#facc15', x + 7, y + 3, 1, 1);
      break;
    case 'butterfly':
      // Symmetric 4-wing butterfly
      ipx(c, DARK, x + 1, y + 1, 7, 6);
      ipx(c, mid, x + 1, y + 1, 3, 3);
      ipx(c, mid, x + 5, y + 1, 3, 3);
      ipx(c, bright, x + 2, y + 2, 1, 1);
      ipx(c, bright, x + 6, y + 2, 1, 1);
      ipx(c, glow, x + 2, y + 4, 2, 2);
      ipx(c, glow, x + 5, y + 4, 2, 2);
      ipx(c, DARK, x + 4, y + 1, 1, 5);
      break;
    case 'eyeball':
      // Floating mystic eye
      ibox(c, '#f8fafc', x + 2, y + 2, 5, 4);
      ipx(c, mid, x + 3, y + 3, 3, 2);
      ipx(c, DARK, x + 4, y + 3, 1, 2);
      ipx(c, glow, x + 1, y + 3, 1, 1);
      ipx(c, glow, x + 7, y + 3, 1, 1);
      break;
    case 'fishSchool':
      // Pair of swimming spirit fish
      ibox(c, mid, x + 1, y + 1, 4, 2);
      ipx(c, bright, x + 1, y + 1, 1, 2);
      ipx(c, '#ffffff', x + 4, y + 1, 1, 1);
      ibox(c, bright, x + 4, y + 5, 4, 2);
      ipx(c, glow, x + 4, y + 5, 1, 2);
      ipx(c, '#ffffff', x + 7, y + 5, 1, 1);
      break;
    case 'flyingSkull':
      // Floating skull with glowing sockets
      ibox(c, '#e2e8f0', x + 2, y + 1, 5, 4);
      ipx(c, '#cbd5e1', x + 3, y + 5, 3, 2);
      ipx(c, DARK, x + 3, y + 2, 1, 2);
      ipx(c, DARK, x + 5, y + 2, 1, 2);
      ipx(c, glow, x + 3, y + 2, 1, 1);
      ipx(c, glow, x + 5, y + 2, 1, 1);
      ipx(c, mid, x + 1, y + 3, 1, 2);
      ipx(c, mid, x + 7, y + 3, 1, 2);
      break;
    case 'frog':
      // Ninja toad / spirit frog
      ibox(c, mid, x + 2, y + 2, 5, 4);
      ipx(c, bright, x + 2, y + 1, 2, 2);
      ipx(c, bright, x + 5, y + 1, 2, 2);
      ipx(c, '#facc15', x + 3, y + 2, 1, 1);
      ipx(c, '#facc15', x + 5, y + 2, 1, 1);
      ipx(c, glow, x + 3, y + 5, 3, 1);
      break;
    case 'ghost':
      // Floating wisp-tailed phantom
      ibox(c, mid, x + 2, y + 1, 5, 5);
      ipx(c, bright, x + 3, y + 2, 3, 3);
      ipx(c, DARK, x + 3, y + 3, 1, 1);
      ipx(c, DARK, x + 5, y + 3, 1, 1);
      ipx(c, glow, x + 2, y + 6, 1, 2);
      ipx(c, glow, x + 4, y + 6, 1, 1);
      ipx(c, glow, x + 6, y + 6, 1, 2);
      break;
    case 'jellyfish':
      // Dome + dangling tentacles
      ibox(c, bright, x + 2, y + 1, 5, 3);
      ipx(c, glow, x + 3, y + 2, 3, 1);
      ipx(c, mid, x + 2, y + 5, 1, 3);
      ipx(c, bright, x + 4, y + 5, 1, 4);
      ipx(c, mid, x + 6, y + 5, 1, 3);
      break;
    case 'slime':
      // Rimuru-style bouncy slime drop
      ibox(c, mid, x + 2, y + 2, 6, 4);
      ipx(c, bright, x + 3, y + 1, 4, 2);
      ipx(c, '#ffffff', x + 3, y + 2, 1, 1);
      ipx(c, DARK, x + 4, y + 4, 1, 1);
      ipx(c, DARK, x + 6, y + 4, 1, 1);
      ipx(c, glow, x + 1, y + 4, 1, 1);
      break;
    case 'snake':
      // Sinuous spirit serpent
      ipx(c, DARK, x + 1, y + 1, 7, 7);
      ipx(c, mid, x + 2, y + 2, 4, 2);
      ipx(c, bright, x + 4, y + 3, 2, 3);
      ipx(c, mid, x + 2, y + 5, 3, 2);
      ipx(c, '#facc15', x + 5, y + 2, 1, 1);
      ipx(c, '#ef4444', x + 7, y + 2, 1, 1);
      break;
    case 'wisp':
    default:
      // Elemental flame spirit
      ibox(c, mid, x + 2, y + 2, 5, 5);
      ipx(c, bright, x + 3, y + 1, 3, 4);
      ipx(c, glow, x + 4, y + 3, 2, 2);
      ipx(c, '#ffffff', x + 4, y + 4, 1, 1);
      break;
  }
}

export interface DrawForgedWeaponParams {
  warriorId: WarriorArchetypeId;
  /** An evolved form's weapon colours [dark, mid, bright, glow]; the hero's own palette when absent. */
  palette?: readonly [string, string, string, string];
  /** An evolved form's weapon shape and element aura (weapon-evolution). */
  mod?: WeaponMod;
  hand: readonly [number, number];
  backHand: readonly [number, number];
  angle: number;
  angle2: number;
  ext: number;
  form: number;
  frame: number;
  time: number;
  pose: string;
  move?: string | null;
  legs?: string;
  rx: number;
  ry: number;
  headX: number;
  headY: number;
  backView: boolean;
  fistScale: number;
  charge: number;
  jab: boolean;
}

function drawBackEquipment(
  c: CanvasRenderingContext2D,
  bpData: WeaponBlueprint,
  p: DrawForgedWeaponParams,
): void {
  const { backWeapon } = bpData;
  const palette = p.palette ?? bpData.palette;
  const [dark, mid, bright, glow] = palette;
  const { rx, ry, headX, headY, backView, pose, form, frame } = p;
  const bob = frame % 2;

  // Wado Ichimonji in mouth for triple_katana (all forms when not hit/backView)
  if (backWeapon === 'wado_mouth' && !backView && pose !== 'hit') {
    const mx = Math.round(headX + 12);
    const my = Math.round(headY + 11);
    iline(c, DARK, mx - 2, my, mx + 10, my - 1, 3);
    iline(c, '#f8fafc', mx, my, mx + 10, my - 1, 1);
    if (form >= 3) {
      ipx(c, glow, mx + 4, my - 2, 5, 1);
    }
    ipx(c, '#111827', mx - 3, my - 1, 3, 2);
  }

  // Remaining back equipment unlocks/evolves at Form 3+ (and core summon_orbit_companion shows from Form 1)
  if (bpData.archetype !== 'summon_orbit_companion' && form < 3) return;

  switch (backWeapon) {
    case 'wings_phoenix':
    case 'wings_devil': {
      const col = backWeapon === 'wings_phoenix' ? bright : mid;
      const core = backWeapon === 'wings_phoenix' ? glow : '#ef4444';
      for (let k = 0; k < 4; k++) {
        ioutlinedLine(c, col, rx - 3, ry - 16, rx - 12 - k, ry - 23 + k * 3 + bob, 1);
        ipx(c, core, rx - 11 - k, ry - 23 + k * 3 + bob, 2, 1);
      }
      break;
    }
    case 'halo_guanyin': {
      const hx = rx - 2;
      const hy = ry - 22;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ipx(c, DARK, hx + Math.cos(a) * 9 - 1, hy + Math.sin(a) * 9 - 1, 3, 3);
        ipx(c, bright, hx + Math.cos(a) * 9, hy + Math.sin(a) * 9, 2, 2);
      }
      break;
    }
    case 'slime_orb':
      ibox(c, bright, rx - 13, ry - 24 + bob, 5, 4);
      ipx(c, '#ffffff', rx - 12, ry - 23 + bob, 1, 1);
      break;
    case 'lighthouse':
      ibox(c, bright, rx - 12, ry - 25 + bob, 5, 5);
      ipx(c, glow, rx - 11, ry - 24 + bob, 3, 3);
      break;
    case 'plum_swords':
      for (const oy of [-24, -18]) {
        ioutlinedLine(c, bright, rx - 11, ry + oy + bob, rx - 4, ry + oy - 4 + bob, 1);
      }
      break;
    case 'thorn_spikes':
      for (const oy of [-22, -17, -12]) {
        ioutlinedLine(c, '#ef4444', rx - 4, ry + oy, rx - 11, ry + oy - 3, 1);
      }
      break;
    case 'chainsaw_crest':
      if (form >= 3) {
        ibox(c, '#94a3b8', headX + 6, headY - 7, 4, 6);
        ipx(c, '#ef4444', headX + 7, headY - 6, 2, 3);
      }
      break;
    case 'mahoraga_wheel':
      if (form >= 3) {
        ibox(c, '#eab308', headX + 4, headY - 6, 8, 2);
        ipx(c, '#fef08a', headX + 7, headY - 7, 2, 3);
      }
      break;
    case 'dragon_shield':
      ibox(c, dark, rx - 11, ry - 18, 6, 8);
      ipx(c, bright, rx - 10, ry - 17, 4, 6);
      ipx(c, glow, rx - 9, ry - 15, 2, 2);
      break;
    default:
      break;
  }
}

function drawGuard(
  c: CanvasRenderingContext2D,
  style: GuardStyle,
  gx: number,
  gy: number,
  nx: number,
  ny: number,
  palette: readonly [string, string, string, string],
): void {
  const [, mid, bright, glow] = palette;
  switch (style) {
    case 'none':
      return;
    case 'flame':
      ioutlinedLine(c, bright, gx - nx * 3, gy - ny * 3, gx + nx * 3, gy + ny * 3, 1);
      ipx(c, glow, gx - 1, gy - 1, 2, 2);
      break;
    case 'butterfly':
      ipx(c, DARK, gx - 2, gy - 3, 4, 6);
      ipx(c, bright, gx - 1, gy - 2, 2, 4);
      ipx(c, glow, gx - 1, gy - 1, 2, 2);
      break;
    case 'basket':
      ioutlinedLine(c, bright, gx - nx * 3, gy - ny * 3, gx + nx * 3, gy + ny * 3, 2);
      ipx(c, glow, gx, gy - 1, 2, 2);
      break;
    case 'ring':
      ibox(c, bright, gx - 2, gy - 2, 4, 4);
      ipx(c, DARK, gx - 1, gy - 1, 2, 2);
      break;
    case 'hex':
    case 'cross':
    case 'crest':
    case 'tsuba':
    case 'chain':
    default:
      ioutlinedLine(c, mid, gx - nx * 2, gy - ny * 2, gx + nx * 2, gy + ny * 2, 1);
      if (style === 'crest' || style === 'hex') ipx(c, glow, gx, gy, 1, 1);
      break;
  }
}

function drawSwordLike(
  c: CanvasRenderingContext2D,
  bpData: WeaponBlueprint,
  hx: number,
  hy: number,
  angle: number,
  ext: number,
  form: number,
  overridePalette?: readonly [string, string, string, string],
  lenScale = 1,
): void {
  const [dark, mid, bright, glow] = overridePalette ?? bpData.palette;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const nx = -dy;
  const ny = dx;
  const len = Math.max(6, Math.round(bpData.length * ext * lenScale + (form >= 3 ? 2 : 0)));
  const w = Math.max(1, Math.min(5, bpData.width + (form >= 4 && bpData.width < 5 ? 1 : 0)));

  // Hilt
  iline(c, DARK, hx - dx * 4, hy - dy * 4, hx, hy, 3);
  iline(c, dark, hx - dx * 3, hy - dy * 3, hx, hy, 1);
  drawGuard(c, bpData.guardStyle, hx + dx, hy + dy, nx, ny, overridePalette ?? bpData.palette);

  const bx0 = hx + dx * 2;
  const by0 = hy + dy * 2;
  const bx1 = hx + dx * len;
  const by1 = hy + dy * len;

  // Main blade
  iline(c, DARK, bx0, by0, bx1, by1, w + 2);
  iline(c, form >= 3 ? bright : mid, bx0, by0, bx1, by1, w);

  // Form 2+: 1px rim-light + elemental edge
  if (form >= 2) {
    iline(c, glow, bx0 - nx * Math.max(1, Math.floor(w / 2)), by0 - ny * Math.max(1, Math.floor(w / 2)), bx1 - nx * Math.max(1, Math.floor(w / 2)), by1 - ny * Math.max(1, Math.floor(w / 2)), 1);
    ipx(c, '#ffffff', bx0 + dx * Math.round(len * 0.6) + nx, by0 + dy * Math.round(len * 0.6) + ny, 1, 1);
  }
  if (form >= 3) {
    iline(c, '#ffffff', bx0 + dx * 2, by0 + dy * 2, bx1 - dx, by1 - dy, 1);
  }
  if (bpData.tipStyle === 'serrated') {
    for (let k = 0.35; k <= 0.85; k += 0.25) {
      ipx(c, DARK, bx0 + (bx1 - bx0) * k + nx * 2, by0 + (by1 - by0) * k + ny * 2, 1, 1);
    }
  } else if (bpData.tipStyle === 'crescent') {
    ipx(c, bright, bx1 + nx * 2, by1 + ny * 2, 2, 2);
  } else if (bpData.tipStyle === 'cleaver') {
    ipx(c, bright, bx1 - dx * 2 + nx, by1 - dy * 2 + ny, 2, 2);
  } else if (bpData.tipStyle === 'barbed') {
    ipx(c, glow, bx1 - dx * 3 - nx * 2, by1 - dy * 3 - ny * 2, 2, 1);
  }
}

/**
 * Draws the hero's forged weapon (and Form 4 companion) using 100% integer pixels on the 64x48 canvas.
 * Zero ctx.rotate(), zero ctx.shadowBlur, zero mixels.
 */
export function drawForgedWeapon(c: CanvasRenderingContext2D, p: DrawForgedWeaponParams): void {
  const baseBp = HERO_WEAPON_FORGE[p.warriorId];
  if (!baseBp) return;
  const bpData = reshape(baseBp, p.mod);

  const [dark, mid, bright, glow] = p.palette ?? bpData.palette;
  const hx = Math.round(p.hand[0]);
  const hy = Math.round(p.hand[1]);
  const bhx = Math.round(p.backHand[0]);
  const bhy = Math.round(p.backHand[1]);
  const dx = Math.cos(p.angle);
  const dy = Math.sin(p.angle);
  const nx = -dy;
  const ny = dx;
  const form = Math.max(0, Math.min(4, Math.trunc(p.form)));
  const flick = Math.floor(p.time / 90) % 2;

  drawBackEquipment(c, bpData, p);

  switch (bpData.archetype) {
    case 'katana_nichirin':
    case 'great_cleaver':
    case 'rapier_needle_jian':
      drawSwordLike(c, bpData, hx, hy, p.angle, p.ext, form);
      break;

    case 'twin_blades':
    case 'triple_katana': {
      drawSwordLike(c, bpData, hx, hy, p.angle, p.ext, form);
      const pal2: readonly [string, string, string, string] = [dark, bright, glow, '#ffffff'];
      drawSwordLike(c, bpData, bhx, bhy, p.angle2, Math.min(p.ext, 1.15), form, pal2, 0.9);
      if (bpData.guardStyle === 'chain') {
        for (let i = 1; i <= 3; i++) {
          ipx(c, '#facc15', hx - dx * (3 + i * 2), hy - dy * (3 + i * 2) + (i % 2), 2, 1);
        }
      }
      break;
    }

    case 'whip_ribbon': {
      const len = Math.round(bpData.length * p.ext);
      ioutlinedLine(c, dark, hx - dx * 2, hy - dy * 2, hx + dx * 3, hy + dy * 3, 1);
      let px0 = hx + dx * 3;
      let py0 = hy + dy * 3;
      for (let k = 1; k <= 5; k++) {
        const u = k / 5;
        const wave = Math.sin(p.time * 0.012 + k * 1.4 + p.frame) * (form >= 2 ? 3 : 2);
        const px1 = hx + dx * (3 + len * u) + nx * wave;
        const py1 = hy + dy * (3 + len * u) + ny * wave;
        ioutlinedLine(c, k % 2 ? mid : bright, px0, py0, px1, py1, 1);
        if (form >= 2 && k >= 3) ipx(c, glow, px1, py1 - 1, 1, 1);
        px0 = px1;
        py0 = py1;
      }
      if (form >= 3) ipx(c, '#ffffff', px0, py0, 2, 2);
      break;
    }

    case 'polearm_spear': {
      const len = Math.round(bpData.length * p.ext);
      ioutlinedLine(c, dark, hx - dx * 6, hy - dy * 6, hx + dx * len, hy + dy * len, 1);
      const tx = Math.round(hx + dx * len);
      const ty = Math.round(hy + dy * len);
      if (bpData.tipStyle === 'crescent') {
        ibox(c, bright, tx - 2, ty - 2, 4, 4);
        ipx(c, DARK, tx, ty - 2, 2, 3);
        ipx(c, glow, tx - 1, ty - 1, 1, 2);
      } else if (bpData.tipStyle === 'blunt') {
        // Shakujo 6-ring staff head
        ibox(c, bright, tx - 2, ty - 3, 5, 5);
        ipx(c, DARK, tx - 1, ty - 2, 3, 3);
        ipx(c, glow, tx - 3, ty - 1, 1, 2);
        ipx(c, glow, tx + 3, ty - 1, 1, 2);
      } else {
        for (let i = 0; i < 5; i++) {
          const w = Math.max(1, Math.round((5 - i) * 0.6));
          iline(c, i === 0 ? DARK : bright, tx + dx * i - nx * w, ty + dy * i - ny * w, tx + dx * i + nx * w, ty + dy * i + ny * w, 1);
        }
        if (bpData.tipStyle === 'barbed') {
          ipx(c, glow, tx - dx * 2 + nx * 2, ty - dy * 2 + ny * 2, 2, 2);
        }
      }
      if (form >= 2) iline(c, glow, hx + dx * 3, hy + dy * 3, tx, ty, 1);
      if (form >= 3) ipx(c, '#ffffff', tx + dx * 3, ty + dy * 3, 2, 2);
      break;
    }

    case 'reaper_scythe': {
      const len = Math.round(bpData.length * p.ext);
      ioutlinedLine(c, '#334155', hx - dx * 7, hy - dy * 7, hx + dx * len, hy + dy * len, 1);
      const tx = hx + dx * len;
      const ty = hy + dy * len;
      let prevX = tx;
      let prevY = ty;
      for (let k = 1; k <= 8; k++) {
        const curX = tx + nx * k * 1.2 - dx * (k * k * 0.11);
        const curY = ty + ny * k * 1.2 - dy * (k * k * 0.11);
        ioutlinedLine(c, form >= 3 ? bright : mid, prevX, prevY, curX, curY, bpData.width);
        if (form >= 2) ipx(c, glow, curX - dx, curY - dy, 1, 1);
        prevX = curX;
        prevY = curY;
      }
      ipx(c, '#ffffff', prevX, prevY, 1, 1);
      break;
    }

    case 'war_axe_hammer': {
      const len = Math.round(bpData.length * p.ext);
      ioutlinedLine(c, dark, hx - dx * 4, hy - dy * 4, hx + dx * len, hy + dy * len, 2);
      const tx = Math.round(hx + dx * len);
      const ty = Math.round(hy + dy * len);
      for (const side of [-1, 1]) {
        ioutlinedLine(c, mid, tx, ty, tx + nx * 6 * side - dx * 3, ty + ny * 6 * side - dy * 3, 2);
        ipx(c, bright, tx + nx * 6 * side, ty + ny * 6 * side, 2, 2);
      }
      if (form >= 2) ipx(c, glow, tx + nx * 4, ty + ny * 4, 2, 2);
      if (form >= 3) ipx(c, '#ffffff', tx, ty, 2, 2);
      if (bpData.offhand === 'blade2') {
        ioutlinedLine(c, mid, bhx, bhy, bhx + Math.cos(p.angle2) * 11, bhy + Math.sin(p.angle2) * 11, 2);
      }
      break;
    }

    case 'heavy_shield': {
      // Tower / Dragon shield strapped forward on arm + offhand strike
      const sx = hx + 2;
      const sy = hy - 5;
      const shCol = form >= 4 && bpData.form3Variant.includes('wrath') ? '#991b1b' : mid;
      const rimCol = form >= 4 && bpData.form3Variant.includes('wrath') ? '#ef4444' : bright;
      ibox(c, shCol, sx, sy, 6, 10);
      ipx(c, rimCol, sx, sy, 2, 10);
      ipx(c, glow, sx + 2, sy + 4, 2, 2);
      if (form >= 2) ipx(c, '#ffffff', sx + 1, sy + 1, 1, 3);
      if (form >= 3) {
        ipx(c, glow, sx - 1, sy + 2, 1, 6);
        ipx(c, glow, sx + 6, sy + 2, 1, 6);
      }
      break;
    }

    case 'chainsaw_drill': {
      const len = Math.round(bpData.length * p.ext + (form >= 3 ? 3 : 0));
      const tx = Math.round(hx + dx * len);
      const ty = Math.round(hy + dy * len);
      if (bpData.tipStyle === 'drill') {
        // Core Drill / Giga Drill spinning spiral
        for (let i = 0; i < len; i += 2) {
          const w = Math.max(1, Math.round((len - i) * 0.25) + 1);
          const cxp = Math.round(hx + dx * i);
          const cyp = Math.round(hy + dy * i);
          iline(c, DARK, cxp - nx * (w + 1), cyp - ny * (w + 1), cxp + nx * (w + 1), cyp + ny * (w + 1), 1);
          iline(c, (i + flick * 2) % 4 === 0 ? glow : bright, cxp - nx * w, cyp - ny * w, cxp + nx * w, cyp + ny * w, 1);
        }
        if (form >= 2) ipx(c, '#ffffff', tx, ty, 2, 2);
      } else {
        // Dual forearm chainsaws (Denji) with animated teeth
        ioutlinedLine(c, mid, hx, hy, tx, ty, 3);
        for (let i = 2; i < len; i += 3) {
          ipx(c, (i + flick) % 2 ? glow : '#f8fafc', hx + dx * i + nx * 2, hy + dy * i + ny * 2, 1, 1);
        }
        if (bpData.offhand === 'blade2') {
          ioutlinedLine(c, mid, bhx, bhy, bhx + Math.cos(p.angle2) * 11, bhy + Math.sin(p.angle2) * 11, 2);
        }
        if (form >= 2) ipx(c, '#ef4444', tx, ty, 2, 2);
      }
      break;
    }

    case 'firearm_grenade': {
      if (bpData.width >= 4) {
        // Grenadier Bracer (Bakugo)
        ibox(c, mid, hx - 2, hy - 3, 7, 6);
        ipx(c, bright, hx + 4, hy - 2, 3, 4);
        ipx(c, glow, hx + 6, hy - 1, 2, 2);
        if (form >= 2) ipx(c, '#ffffff', hx + 8, hy - 2 + flick, 2, 2);
        if (form >= 3) ibox(c, mid, bhx - 2, bhy - 2, 6, 5);
      } else {
        // Capsule Ray Gun / Bomb trigger gauntlet
        ioutlinedLine(c, mid, hx, hy, hx + dx * bpData.length, hy + dy * bpData.length, 2);
        ipx(c, bright, hx + dx * 2, hy + dy * 2 - 2, 3, 2);
        ipx(c, glow, hx + dx * (bpData.length + 1), hy + dy * (bpData.length + 1), 2, 2);
        if (form >= 2) ipx(c, '#ffffff', hx + dx * (bpData.length + 2), hy + dy * (bpData.length + 2), 1, 1);
        if (form >= 3) ibox(c, glow, bhx - 1, bhy - 2, 3, 3);
      }
      break;
    }

    case 'automail_alchemy': {
      if (bpData.tipStyle === 'blunt') {
        // Roy Mustang: white ignition glove + red alchemy circle + snap spark
        ibox(c, '#f8fafc', hx - 1, hy - 2, 5, 4);
        ipx(c, '#ef4444', hx + 1, hy - 1, 2, 2);
        ipx(c, '#f97316', hx + 4, hy - 2, 3, 3);
        ipx(c, '#fde047', hx + 5, hy - 1, 2, 2);
        if (form >= 2) ipx(c, '#ffffff', hx + 7, hy - 2, 2, 2);
        if (form >= 3) {
          ibox(c, '#f8fafc', bhx - 1, bhy - 2, 4, 4);
          ipx(c, '#ef4444', bhx, bhy - 1, 2, 2);
        }
      } else {
        // Edward Elric: silver automail blade
        ibox(c, '#cbd5e1', hx - 2, hy - 2, 4, 4);
        drawSwordLike(c, bpData, hx + 1, hy, p.angle, p.ext, form);
      }
      break;
    }

    case 'fist_aura_gear': {
      // Heavy gauntlet / boxing glove / ki knuckle + forward energy crest (Zero Empty Hands: x in hx+3..hx+11)
      const s = Math.max(3, Math.round(3 * p.fistScale));
      ibox(c, mid, hx - 1, hy - Math.floor(s / 2), s + 2, s);
      ipx(c, bright, hx, hy - Math.floor(s / 2), s, 1);
      // Forward knuckle impact wave extending hx+3..hx+7
      ipx(c, DARK, hx + 3, hy - 3, 5, 6);
      ipx(c, bright, hx + 3, hy - 2, 4, 4);
      ipx(c, glow, hx + 4, hy - 1, 3, 2);
      // Back hand glove
      ibox(c, mid, bhx - 1, bhy - 1, 3, 3);
      if (form >= 2) {
        ipx(c, '#ffffff', hx + 6, hy - 2, 2, 3);
        ipx(c, glow, bhx + 2, bhy - 1, 2, 2);
      }
      if (form >= 3) {
        ipx(c, glow, hx + 8, hy - 3 + flick, 2, 4);
      }
      break;
    }

    case 'flame_kick_gear': {
      // Sanji: flames around kicking foot (attack) or standing foot (idle) — always using #f97316/#fbbf24/#fde047
      const isHighKick = p.legs === 'kickHigh';
      const isKick = p.legs === 'kick' || isHighKick;
      const fx = isHighKick ? p.rx + 9 : isKick ? p.rx + 10 : p.rx + 2;
      const fy = isHighKick ? p.ry - 20 : isKick ? p.ry - 12 : p.ry - 5;
      ipx(c, '#f97316', fx, fy, 5, 4);
      ipx(c, '#fbbf24', fx + 1, fy - 1, 4, 3);
      ipx(c, '#fde047', fx + 2, fy, 2, 2);
      if (form >= 2) {
        ipx(c, '#fbbf24', fx - 2, fy - 2, 2, 2);
        ipx(c, '#fde047', fx + 4, fy - 2 + flick, 2, 2);
      }
      if (form >= 3) {
        // Ifrit Jambe blue-white plasma rim
        ipx(c, '#38bdf8', fx - 1, fy - 3, 6, 2);
        ipx(c, '#e0f2fe', fx + 1, fy - 2, 3, 1);
      }
      break;
    }

    case 'hand_seal_orb': {
      // Hand seal + elemental orb extending to hx+3..hx+9 (Zero Empty Hands)
      ibox(c, dark, hx - 1, hy - 1, 3, 3);
      const orbX = hx + 4;
      const orbY = hy - 2 + flick;
      ibox(c, mid, orbX, orbY, 5, 5);
      ipx(c, bright, orbX + 1, orbY + 1, 3, 3);
      ipx(c, '#ffffff', orbX + 2, orbY + 1, 1, 1);
      if (bpData.offhand === 'orb') {
        // Dual orb on back hand (e.g. Gojo Red/Blue, Todoroki Ice/Fire)
        ibox(c, bright, bhx - 3, bhy - 3, 4, 4);
        ipx(c, glow, bhx - 2, bhy - 2, 2, 2);
      }
      if (form >= 2) {
        ipx(c, glow, orbX - 1, orbY - 1, 2, 1);
        ipx(c, glow, orbX + 5, orbY + 2, 1, 2);
      }
      if (form >= 3) {
        ipx(c, glow, orbX + 1, orbY - 2, 3, 1);
        ipx(c, '#ffffff', orbX + 2, orbY + 2, 2, 2);
      }
      break;
    }

    case 'throwing_arsenal': {
      // Kunai / Playing cards / Gold throwing knives
      if (bpData.offhand === 'cards') {
        for (let i = 0; i < 3; i++) {
          ibox(c, i % 2 ? '#f8fafc' : bright, hx + 2 + i * 2, hy - 4 + i * 2, 3, 4);
          ipx(c, glow, hx + 3 + i * 2, hy - 3 + i * 2, 1, 2);
        }
      } else {
        ioutlinedLine(c, mid, hx, hy, hx + dx * bpData.length, hy + dy * bpData.length, 2);
        ipx(c, bright, hx + dx * bpData.length, hy + dy * bpData.length, 2, 2);
        ipx(c, glow, hx - dx * 2, hy - dy * 2, 2, 2);
        if (bpData.offhand === 'orb') {
          ibox(c, bright, bhx - 2, bhy - 2, 4, 4);
          ipx(c, '#ffffff', bhx - 1, bhy - 1, 2, 2);
        } else if (bpData.offhand === 'kunai') {
          ioutlinedLine(c, bright, bhx, bhy, bhx + 5, bhy - 3, 1);
        }
      }
      if (form >= 2) ipx(c, glow, hx + 5, hy - 3, 2, 2);
      if (form >= 3) ipx(c, '#ffffff', hx + 7, hy - 1, 2, 2);
      break;
    }

    case 'grimoire_script_pen': {
      // Open grimoire / manuscript in offhand + sword/pen/wand in primary hand
      drawSwordLike(c, bpData, hx, hy, p.angle, p.ext, form);
      ibox(c, bright, bhx - 3, bhy - 3, 6, 5);
      ipx(c, '#f8fafc', bhx - 2, bhy - 2, 2, 3);
      ipx(c, glow, bhx + 1, bhy - 2, 2, 3);
      break;
    }

    case 'tech_gadget_blueprint': {
      // Shovel / Flask / Stage Mic + Blueprint / Capsule
      ioutlinedLine(c, dark, hx - dx * 2, hy - dy * 2, hx + dx * bpData.length, hy + dy * bpData.length, 1);
      const tx = Math.round(hx + dx * bpData.length);
      const ty = Math.round(hy + dy * bpData.length);
      if (bpData.tipStyle === 'cleaver') {
        // Holy Shovel
        ibox(c, bright, tx - 2, ty - 3, 5, 6);
        ipx(c, glow, tx - 1, ty - 2, 3, 3);
      } else {
        ibox(c, bright, tx - 2, ty - 2, 5, 5);
        ipx(c, glow, tx - 1, ty - 1, 2, 2);
      }
      if (form >= 2) ipx(c, '#ffffff', tx + 2, ty - 2, 1, 2);
      if (form >= 3) ibox(c, glow, bhx - 2, bhy - 2, 4, 4);
      break;
    }

    case 'summon_orbit_companion': {
      if (bpData.length >= 14) {
        drawSwordLike(c, bpData, hx, hy, p.angle, p.ext, form);
      } else {
        // Fist / Blood orb / Prayer hand + floating orb
        ibox(c, mid, hx, hy - 1, 4, 4);
        ipx(c, glow, hx + 4, hy - 2, 3, 3);
      }
      // Orbiting summon spark near front-top
      const ox = hx + 3 + flick * 2;
      const oy = hy - 7;
      ibox(c, bright, ox, oy, 3, 3);
      ipx(c, '#ffffff', ox + 1, oy + 1, 1, 1);
      if (form >= 2) ipx(c, glow, ox - 2, oy + 2, 2, 2);
      break;
    }
  }

  if (p.mod) {
    drawWeaponEvolution(c, p.mod, { hx, hy, angle: p.angle, len: Math.round(bpData.length * p.ext), palette: p.palette ?? bpData.palette, time: p.time, form });
  }

  // Form 4: miniature pixel sprite of form4Companion in upper-left behind-shoulder pocket (x <= 13 && y <= 14)
  if (form === 4) {
    drawForm4Companion(c, bpData.form4Companion, p.palette ?? bpData.palette, 3, 3, p.frame);
  }
}
