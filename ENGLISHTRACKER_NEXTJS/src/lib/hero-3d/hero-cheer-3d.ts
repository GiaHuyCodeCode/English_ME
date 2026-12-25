// A won fight: the hero plays with its weapon, strikes a pose and laughs. The weapon's style gives the flourish and the
// pose, the hero's own temper gives the laugh, so six of one and five of the other make thirty shows. Pure maths.
import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { BODY_REST, blend, clamp, easeOut, flow, free, pose, smooth, type BodyKey } from './body-motion-3d';
import { faceAudienceHead } from './face-audience-3d';
import type { Twirl } from './hero-gather-3d';
import type { HurtStyle } from './hero-hurt-3d';

export type LaughKind = 'hearty' | 'belly' | 'smirk' | 'villain' | 'soft';
/** `flourish` ends in the pose; `glee` laughs without leaving it; `turn` leaves it for the whole-body `laugh`; `rest` stands easy again. */
export type CheerAct = 'flourish' | 'glee' | 'turn' | 'laugh' | 'rest';
export interface CheerFrame { act: CheerAct; slot: number }
/** The face of one frame: how far the mouth is open (0: the hero's own closed mouth) and what the eyes do. */
export interface CheerFace { mouth: number; eyes: 'open' | 'narrow' | 'happy'; wide: number }
export interface CheerKey { body: BodyKey; right: Twirl; left: Twirl; orbs: number; face: CheerFace }

export const CHEER_FRAMES: Record<CheerAct, number> = { flourish: 22, glee: 4, turn: 4, laugh: 8, rest: 4 };

const LAUGH_OF: Record<LaughKind, readonly WarriorArchetypeId[]> = {
  hearty: [
    'flame_brawler', 'solar_flux', 'water_breather', 'three_sword', 'steel_alchemist', 'flame_pillar', 'pegasus_knight', 'tower_climber', 'iron_monk',
    'beast_tamer', 'mecha_pilot', 'dragon_emperor', 'sprout_guardian', 'electric_cat', 'boxer_ghost', 'dungeon_farmer', 'soul_swordsman', 'titan_heir',
    'sun_breath', 'black_clover', 'hero_academy', 'devil_hunter', 'blue_exorcist', 'stone_scientist', 'slime_king', 'shield_hero', 'tower_bam', 'tower_rak',
    'murim_log', 'greatest_builder',
    'oni_princess', 'giant_maiden', 'storm_navigator', 'blossom_medic', 'star_dress_mage', 'lycoris_ace', 'railgun_ace',
  ],
  belly: [
    'thunder_ronin', 'caped_puncher', 'estate_engineer', 'spirit_medium', 'dumpling_chef', 'barbarian_survivor', 'nano_murim', 'nine_tails', 'sun_saiyan', 'rubber_captain',
    'fire_fairy', 'chainsaw_heart', 'spear_hero', 'reincarnated_mage', 'time_leaper', 'mount_hua', 'levelling_farmer',
    'slug_hokage', 'water_goddess', 'crimson_explosion', 'psychic_gyaru', 'blood_fiend',
  ],
  smirk: [
    'azure_blade', 'crimson_moon', 'steel_vanguard', 'emerald_saber', 'spiral_ninja', 'sky_scout', 'infinity_sorcerer', 'godspeed_kid', 'storm_avenger', 'frost_flame',
    'shadow_summoner', 'plum_swordsman', 'ink_painter', 'phoenix_saint', 'story_reader', 'insect_shifter', 'scarlet_sharingan', 'hunters_chain', 'wind_yuno', 'esper_child',
    'alchemist_flame', 'solo_monarch', 'solo_iron', 'tower_khun', 'murim_reborn', 'nano_demon', 'reader_omniscient', 'constellation_writer', 'noble_vampire', 'unordinary_ace',
    'yorha_blade', 'cyborg_eighteen', 'darling_pilot', 'phantom_sniper', 'imperial_apothecary', 'crimson_magus', 'titania_knight', 'jade_lightning',
    'crimson_archer', 'zenin_blade', 'time_rebel', 'quantum_bunny', 'hydro_actress',
  ],
  villain: [
    'lunar_samurai', 'ki_master', 'card_magician', 'chain_hunter', 'time_sage', 'abyss_king', 'dream_swordsman', 'saw_berserker', 'hero_hunter', 'blast_hero', 'shadow_atomic',
    'ice_general', 'stone_empress', 'obsidian_guardian', 'clock_spirit', 'control_devil',
  ],
  soft: [
    'void_reaper', 'aurora_valkyrie', 'moon_sailor', 'idol_mage', 'mist_breath', 'insect_breath', 'love_breath', 'gravity_hero', 'spy_thorn', 'bomb_devil', 'alchemy_princess', 'returner_magic',
    'frost_demon_maid', 'frost_spirit', 'snow_dancer', 'goddess_hope', 'water_king_mage', 'auto_memory_doll', 'bloom_scholar', 'flower_breather',
    'cosplay_queen', 'eternal_elf', 'purple_mage', 'card_captor', 'king_of_knights', 'dancer_hunter', 'byakugan_princess', 'red_diva',
    'electro_archon', 'scarf_sentinel', 'bamboo_demon', 'starlight_idol',
  ],
};
const TEMPER = new Map<string, LaughKind>(Object.entries(LAUGH_OF).flatMap(([kind, ids]) => ids.map((id) => [id, kind as LaughKind])));
export const laughOf = (warriorId: string): LaughKind => TEMPER.get(warriorId) ?? 'hearty';

const TAU = Math.PI * 2;
const still: Twirl = { x: 0, y: 0, reach: 1 };

/** Turns the wrist so the weapon points the same way in the world however the arm is bent: 0 straight down, -1.57 level ahead. */
const aim = (k: BodyKey, pitch: number): BodyKey => ({ ...k, wrist: pitch - k.spine[0] - k.armR[0] - k.elbowR });
/** A shaft stood beside the hero: a loose grip leans its head outwards, clear of the hero's own (see the renderer's rest angles). */
const stand = (k: BodyKey): BodyKey => {
  const grip = 0.25;
  const pitch = -0.1 - k.spine[0] - k.armR[0] - k.elbowR;
  return { ...k, grip, wrist: (pitch + 0.22) / grip - 0.22 + 1.45 };
};
/** The laugh's own arms swing too wide for a shaft: it stays planted while the rest of the body laughs. */
const planted = (k: BodyKey): BodyKey => stand({ ...k, armR: [-0.45, 0, 0.2], elbowR: -0.3 });

interface Show {
  /** Bodies on the way, by share of the flourish; it starts standing easy and ends in `pose`. */
  way: readonly (readonly [number, BodyKey])[];
  pose: BodyKey;
  /** Whole turns between these shares, so the weapon is back in the grip. */
  spin?: { from: number; to: number; right?: Partial<Twirl>; left?: Partial<Twirl>; reach: number };
  /** Out of the hand while it turns: where it is, from the hand, in world units. */
  fly?: (k: number) => readonly [number, number, number];
  orbs?: number;
  /** Drawn length in the pose, when the whole weapon would go through the floor. */
  size?: number;
}

const SHOWS: Record<HurtStyle, Show> = {
  // A figure of eight, the blade flicked clean, then drawn in at the hip, the back turned and a look over the shoulder.
  blade: {
    way: [
      [0.16, pose({ yaw: 0.35, spine: [0.05, -0.3, 0], head: [0, 0.2, 0], armR: [-1.2, 0.1, 0.55], elbowR: -0.35, wrist: -0.4, armL: [0.2, 0, -0.55], elbowL: -0.9, cape: 0.5 })],
      [0.34, pose({ yaw: 0.45, spine: [0.08, 0.4, 0.06], head: [0, -0.3, 0], armR: [-1.3, -0.65, 0], elbowR: -0.45, wrist: -0.4, armL: [0.4, 0, -0.7], elbowL: -0.7, legL: [-0.4, 0, -0.14], kneeL: 0.5, cape: 0.8 })],
      [0.52, pose({ yaw: 0.35, spine: [0.05, -0.35, -0.06], head: [0, 0.25, 0], armR: [-1.25, 0.1, 0.65], elbowR: -0.3, wrist: -0.4, armL: [0.2, 0, -0.6], elbowL: -0.9, cape: 0.8 })],
      [0.68, pose({ yaw: 0.3, spine: [0.15, -0.5, 0], head: [0.1, 0.35, 0], armR: [-0.35, 0, 1.15], elbowR: -0.05, wrist: -0.1, armL: [-0.3, 0, -0.5], elbowL: -1.3, legL: [-0.5, 0, -0.2], kneeL: 0.6, legR: [0.3, 0, 0.3], kneeR: 0.4, cape: 1.1 })],
    ],
    pose: aim(pose({ yaw: 1.8, spine: [-0.06, -0.45, 0], head: [-0.05, -0.95, 0], armR: [0.15, 0, 0.35], elbowR: -0.7, armL: [-0.25, 0, -0.3], elbowL: -1.35, legL: [-0.2, 0, -0.16], kneeL: 0.2, legR: [0.15, 0, 0.16], kneeR: 0.1, cape: 0.6 }), 0.75),
    spin: { from: 0.12, to: 0.54, right: { x: 2 }, reach: 0.72 },
  },
  // Three straight punches at the air, knuckles cracked, a leap with both fists up, arms folded and the chin up.
  brawler: {
    way: [
      [0.14, pose({ yaw: 0.7, spine: [0.2, -0.5, 0], head: [-0.05, 0.4, 0], armR: [-1.55, -0.1, 0], elbowR: -0.05, armL: [-0.6, 0, -0.1], elbowL: -2.0, legL: [-0.7, 0, -0.15], kneeL: 0.75, legR: [0.5, 0, 0.15], kneeR: 0.3, cape: 0.8 })],
      [0.28, pose({ yaw: 0.7, spine: [0.2, 0.5, 0], head: [-0.05, -0.4, 0], armR: [-0.6, 0, 0.1], elbowR: -2.0, armL: [-1.55, 0.1, 0], elbowL: -0.05, legL: [-0.7, 0, -0.15], kneeL: 0.8, legR: [0.5, 0, 0.15], kneeR: 0.3, cape: 0.8 })],
      [0.42, pose({ yaw: 0.7, spine: [0.3, -0.6, 0], head: [-0.1, 0.5, 0], armR: [-1.6, -0.1, 0], elbowR: 0, armL: [-0.5, 0, -0.1], elbowL: -2.1, legL: [-0.95, 0, -0.15], kneeL: 0.95, legR: [0.75, 0, 0.15], kneeR: 0.3, cape: 1.1 })],
      [0.56, pose({ yaw: 0.2, spine: [0.12, 0, 0], head: [0.1, 0, 0.12], armR: [-1.0, -0.45, 0.1], elbowR: -1.3, armL: [-1.0, 0.45, -0.1], elbowL: -1.3, legL: [-0.1, 0, -0.25], kneeL: 0.1, legR: [0, 0, 0.25], kneeR: 0.1, cape: 0.3 })],
      [0.68, pose({ yaw: 0.2, spine: [0.32, 0, 0], head: [-0.15, 0, 0], armR: [0.6, 0, 0.45], elbowR: -0.9, armL: [0.6, 0, -0.45], elbowL: -0.9, legL: [-1.15, 0, -0.28], kneeL: 1.5, legR: [-1.0, 0, 0.28], kneeR: 1.4, cape: 0.2 })],
      [0.82, free({ yaw: 0.25, lift: 0.24, spine: [-0.1, 0, 0], head: [-0.1, 0, 0], armR: [-0.3, 0, 2.3], elbowR: -0.2, armL: [-0.3, 0, -2.3], elbowL: -0.2, legL: [-1.3, 0, -0.2], kneeL: 1.6, legR: [-0.2, 0, 0.2], kneeR: 1.3, cape: 1.3 })],
    ],
    pose: pose({ yaw: 0.35, spine: [-0.14, 0.1, 0], head: [-0.2, -0.1, 0.06], armR: [-0.4, -0.55, 0], elbowR: -1.45, armL: [-0.55, 0.55, 0], elbowL: -1.35, legL: [-0.25, 0, -0.32], kneeL: 0.2, legR: [0.15, 0, 0.32], kneeR: 0.15, cape: 0.7 }),
  },
  // The focus leaves the hand, circles the body and comes back; the mage rises with light in its palm.
  mage: {
    way: [
      [0.14, pose({ yaw: 0.2, spine: [0.08, 0.2, 0], head: [0.1, 0, 0], armR: [-1.1, 0, 0.3], elbowR: -0.7, wrist: -0.6, armL: [-0.3, 0, -0.6], elbowL: -0.9, cape: 0.4 })],
      [0.4, free({ yaw: 0.25, lift: 0.1, spine: [-0.1, -0.15, 0], head: [-0.15, 0.1, 0.05], armR: [-1.3, 0, 0.75], elbowR: -0.35, wrist: -0.6, armL: [-1.2, 0, -0.75], elbowL: -0.4, legL: [-0.15, 0, -0.05], kneeL: 0.4, legR: [0.1, 0, 0.05], kneeR: 0.5, cape: 0.8 })],
      [0.66, free({ yaw: 0.2, lift: 0.14, spine: [-0.05, 0.2, 0], head: [-0.1, -0.1, -0.05], armR: [-1.2, 0, 0.5], elbowR: -0.5, wrist: -0.6, armL: [-1.4, 0, -0.9], elbowL: -0.3, legL: [-0.2, 0, -0.05], kneeL: 0.5, legR: [0.15, 0, 0.05], kneeR: 0.5, cape: 0.9 })],
    ],
    pose: free({ yaw: 0.35, lift: 0.16, spine: [-0.1, 0.15, -0.05], head: [-0.1, -0.1, 0.1], armR: [0.1, 0, 0.6], elbowR: -0.5, wrist: -0.4, armL: [-1.75, 0, -0.55], elbowL: -0.55, legL: [-0.75, 0, -0.05], kneeL: 1.35, legR: [0.05, 0, 0.05], kneeR: 0.3, cape: 1.0 }),
    spin: { from: 0.18, to: 0.72, right: { y: 2 }, left: { y: -2 }, reach: 0.9 },
    // Across the front of the body, round the far side and home behind it.
    fly: (k) => { const a = k * TAU, wide = 0.6 + 0.35 * Math.sin(Math.PI * k); return [wide * (Math.cos(a) - 1), 0.12 * Math.sin(a), 0.95 * Math.sin(a)]; },
    orbs: 0.9,
  },
  // Both blades tossed and a tucked leap after them, caught on landing; down low behind them, held wide of the face.
  agile: {
    way: [
      [0.16, pose({ yaw: 0.25, spine: [0.35, 0, 0], head: [-0.1, 0, 0], armR: [-0.35, 0, 0.35], elbowR: -0.7, armL: [-0.35, 0, -0.35], elbowL: -0.7, legL: [-0.8, 0, -0.25], kneeL: 1.2, legR: [-0.5, 0, 0.25], kneeR: 1.1, cape: 0.4 })],
      [0.3, pose({ yaw: 0.2, spine: [-0.15, 0, 0], head: [-0.4, 0, 0], armR: [-1.5, 0, 0.75], elbowR: -0.5, armL: [-1.5, 0, -0.75], elbowL: -0.5, legL: [-0.1, 0, -0.18], kneeL: 0.1, legR: [0.1, 0, 0.18], kneeR: 0.1, cape: 1.0 })],
      [0.46, free({ yaw: 0.2, lift: 0.22, spine: [0, 0, 0], head: [-0.2, 0, 0], armR: [-1.2, 0, 0.95], elbowR: -0.4, armL: [-1.2, 0, -0.95], elbowL: -0.4, legL: [-1.35, 0, -0.22], kneeL: 1.75, legR: [-1.2, 0, 0.22], kneeR: 1.8, cape: 1.2 })],
      [0.62, pose({ yaw: 0.2, spine: [0.1, 0, 0], head: [-0.3, 0, 0], armR: [-1.3, 0, 0.8], elbowR: -0.5, armL: [-1.3, 0, -0.8], elbowL: -0.5, legL: [-0.7, 0, -0.2], kneeL: 0.9, legR: [-0.45, 0, 0.2], kneeR: 0.8, cape: 0.5 })],
    ],
    pose: pose({ yaw: 0.45, spine: [0.42, 0.1, 0], head: [-0.35, -0.05, 0], armR: [-1.0, -0.2, 0.3], elbowR: -0.75, wrist: -0.6, armL: [-1.0, 0.2, -0.45], elbowL: -0.6, legL: [-1.35, 0, -0.3], kneeL: 1.7, legR: [0.2, 0, 0.6], kneeR: 1.0, cape: 1.2 }),
    spin: { from: 0.26, to: 0.62, right: { x: 3 }, left: { x: 3 }, reach: 0.7 },
    fly: (k) => [0, 2 * k * (1 - k), 0],
  },
  // Swung round overhead, then driven into the floor, one hand resting on it.
  heavy: {
    way: [
      [0.16, pose({ yaw: 0.3, spine: [0.15, 0.3, 0], head: [0, -0.2, 0], armR: [-1.4, -0.2, 0.2], elbowR: -0.4, wrist: -1.2, armL: [-1.1, 0.4, 0], elbowL: -0.6, legL: [-0.5, 0, -0.35], kneeL: 0.7, legR: [0.1, 0, 0.35], kneeR: 0.6, cape: 0.5 })],
      [0.3, pose({ yaw: 0.25, spine: [-0.1, -0.1, 0.08], head: [-0.2, 0.1, 0], armR: [-2.1, -0.15, 0], elbowR: -0.1, wrist: -1.5, armL: [0.2, 0, -0.9], elbowL: -0.4, legL: [-0.2, 0, -0.35], kneeL: 0.25, legR: [0.1, 0, 0.35], kneeR: 0.2, cape: 0.8 })],
      [0.64, pose({ yaw: 0.25, spine: [-0.14, 0.15, -0.08], head: [-0.2, -0.1, 0], armR: [-2.2, -0.15, 0], elbowR: -0.1, wrist: -1.5, armL: [0.1, 0, -1.0], elbowL: -0.4, legL: [-0.3, 0, -0.35], kneeL: 0.35, legR: [0.1, 0, 0.35], kneeR: 0.2, cape: 1.1 })],
      [0.8, aim(pose({ yaw: 0.25, spine: [0.45, 0, 0], head: [-0.1, 0, 0], armR: [-1.1, 0, 0], elbowR: -0.2, armL: [0.3, 0, -0.8], elbowL: -0.5, legL: [-0.8, 0, -0.45], kneeL: 1.1, legR: [-0.3, 0, 0.45], kneeR: 0.9, cape: 0.9 }), 0.05)],
    ],
    pose: aim(pose({ yaw: 0.3, spine: [0.02, 0.15, -0.06], head: [-0.2, -0.15, 0.08], armR: [-1.2, 0, 0.08], elbowR: -0.15, armL: [0.35, 0, -0.8], elbowL: -1.6, legL: [-0.15, 0, -0.3], kneeL: 0.15, legR: [0.1, 0, 0.34], kneeR: 0.1, cape: 0.8 }), 0.04),
    size: 0.62,
    spin: { from: 0.26, to: 0.68, right: { y: 2 }, reach: 0.62 },
  },
  // A propeller before the chest, a full turn of the body with it, then stood upright beside the hero, hand on the hip and one foot forward.
  polearm: {
    way: [
      [0.14, pose({ yaw: 0.35, spine: [0, 0.2, 0], head: [0, -0.1, 0], armR: [-1.45, -0.3, 0], elbowR: -0.15, armL: [0.3, 0, -0.7], elbowL: -0.7, cape: 0.5 })],
      [0.46, pose({ yaw: 0.45, spine: [0.08, -0.2, 0], head: [0, 0.1, 0], armR: [-1.55, -0.3, 0], elbowR: -0.1, armL: [0.45, 0, -0.8], elbowL: -0.5, legL: [-0.5, 0, -0.2], kneeL: 0.6, cape: 0.8 })],
      [0.6, pose({ yaw: 0.45 + Math.PI, spine: [0.1, 0.3, 0], head: [0, 0.3, 0], armR: [-1.0, 0, 0.9], elbowR: -0.2, armL: [0.1, 0, -0.9], elbowL: -0.4, legL: [-0.3, 0, -0.2], kneeL: 0.4, legR: [0.2, 0, 0.2], kneeR: 0.4, cape: 1.4 })],
    ],
    pose: stand(pose({ yaw: 0.35 + TAU, spine: [-0.08, -0.1, 0], head: [-0.16, 0.1, -0.1], armR: [-0.75, 0, 0.25], elbowR: -0.25, armL: [0.35, 0, -0.75], elbowL: -1.6, legL: [-0.85, 0, -0.1], kneeL: 0.85, legR: [0.25, 0, 0.18], kneeR: 0.1, cape: 0.7 })),
    spin: { from: 0.12, to: 0.5, right: { y: 3 }, reach: 0.85 },
  },
};

interface LaughBody {
  /** Between two breaths, and at the top of one. */
  low: BodyKey;
  high: BodyKey;
  face: CheerFace;
}

// The right hand carries the weapon as it does standing idle, so the left one, the trunk and the head do the laughing.
const LAUGHS: Record<LaughKind, LaughBody> = {
  // Hand on the hip, head thrown back.
  hearty: {
    low: pose({ yaw: 0.25, spine: [-0.12, 0, 0], head: [-0.2, 0, 0.04], armR: [0.05, 0, 0.45], elbowR: -0.5, armL: [0.35, 0, -0.75], elbowL: -1.6, legL: [-0.1, 0, -0.26], kneeL: 0.12, legR: [0.05, 0, 0.26], kneeR: 0.08, cape: 0.5 }),
    high: pose({ yaw: 0.25, spine: [-0.3, 0, 0], head: [-0.42, 0, -0.05], armR: [0.1, 0, 0.6], elbowR: -0.55, armL: [0.35, 0, -0.95], elbowL: -1.6, legL: [-0.1, 0, -0.26], kneeL: 0.05, legR: [0.05, 0, 0.26], kneeR: 0.03, cape: 0.8 }),
    face: { mouth: 1, eyes: 'happy', wide: 1.1 },
  },
  // Doubled over, holding its belly.
  belly: {
    low: pose({ yaw: 0.35, spine: [0.62, 0.1, 0], head: [-0.35, -0.1, 0.1], armR: [-0.35, 0, 0.4], elbowR: -0.5, armL: [-0.65, 0.75, 0], elbowL: -1.55, legL: [-0.5, 0, -0.28], kneeL: 0.85, legR: [-0.3, 0, 0.28], kneeR: 0.8, cape: 0.9 }),
    high: pose({ yaw: 0.35, spine: [0.3, -0.05, 0.08], head: [-0.5, 0.05, -0.12], armR: [-0.7, 0, 0.55], elbowR: -0.8, armL: [-0.65, 0.75, 0], elbowL: -1.5, legL: [-0.35, 0, -0.28], kneeL: 0.5, legR: [-0.15, 0, 0.28], kneeR: 0.45, cape: 0.5 }),
    face: { mouth: 1, eyes: 'happy', wide: 1 },
  },
  // Side on, a shrug and a palm turned up: hardly worth it.
  smirk: {
    low: pose({ yaw: 0.75, spine: [-0.06, -0.3, 0], head: [0.05, -0.15, 0.08], armR: [0.05, 0, 0.3], elbowR: -0.45, armL: [-0.45, 0, -0.75], elbowL: -1.2, legL: [-0.2, 0, -0.14], kneeL: 0.2, legR: [0.12, 0, 0.16], kneeR: 0.1, cape: 0.5 }),
    high: pose({ yaw: 0.75, spine: [-0.12, -0.3, 0.03], head: [-0.12, -0.2, 0.16], armR: [0.05, 0, 0.45], elbowR: -0.5, armL: [-0.7, 0, -1.05], elbowL: -1.15, legL: [-0.2, 0, -0.14], kneeL: 0.18, legR: [0.12, 0, 0.16], kneeR: 0.08, cape: 0.65 }),
    face: { mouth: 0.4, eyes: 'narrow', wide: 0.75 },
  },
  // Both arms thrown wide, face to the sky.
  villain: {
    low: pose({ yaw: 0.2, spine: [-0.2, 0, 0], head: [-0.25, 0, 0], armR: [-0.35, 0, 1.0], elbowR: -0.4, armL: [-0.35, 0, -1.0], elbowL: -0.45, legL: [-0.2, 0, -0.32], kneeL: 0.25, legR: [0.1, 0, 0.32], kneeR: 0.2, cape: 1.0 }),
    high: pose({ yaw: 0.2, spine: [-0.42, 0, 0], head: [-0.4, 0, 0.05], armR: [-0.5, 0, 1.4], elbowR: -0.35, armL: [-0.5, 0, -1.4], elbowL: -0.4, legL: [-0.2, 0, -0.32], kneeL: 0.3, legR: [0.1, 0, 0.32], kneeR: 0.3, cape: 1.4 }),
    face: { mouth: 1, eyes: 'open', wide: 1.3 },
  },
  // Fingers before the lips, shoulders shaking.
  soft: {
    low: pose({ yaw: 0.3, spine: [0.1, 0.1, 0.04], head: [0.12, -0.05, 0.12], armR: [0.05, 0, 0.22], elbowR: -0.35, armL: [-1.45, 0.55, 0], elbowL: -1.0, legL: [-0.1, 0, -0.04], kneeL: 0.15, legR: [0.05, 0, 0.04], kneeR: 0.08, cape: 0.3 }),
    high: pose({ yaw: 0.3, spine: [0.02, 0.1, 0.08], head: [0, -0.05, 0.2], armR: [0.1, 0, 0.3], elbowR: -0.4, armL: [-1.5, 0.55, 0], elbowL: -1.05, legL: [-0.1, 0, -0.04], kneeL: 0.1, legR: [0.05, 0, 0.04], kneeR: 0.04, cape: 0.4 }),
    face: { mouth: 0.5, eyes: 'happy', wide: 0.6 },
  },
};

const calm: CheerFace = { mouth: 0, eyes: 'open', wide: 1 };
/** Ha: sharp up, soft down, twice a loop. */
const beat = (t: number) => { const k = (t * 2) % 1; return k < 0.3 ? smooth(k / 0.3) : 1 - smooth((k - 0.3) / 0.7); };

/** A battle axe is held like a shaft: it stands on its butt beside the hero, not on its blade. */
const AXE: Show = { ...SHOWS.heavy, pose: stand(SHOWS.heavy.pose) };

/** The hero at `u` (0..1) of an act, its face kept in sight however far it leans back to laugh. */
export function cheerKey(style: HurtStyle, laugh: LaughKind, act: CheerAct, u: number, shaft = style === 'polearm'): CheerKey {
  const key = drawnKey(style, laugh, act, u, shaft);
  const { yaw, tilt, spine, head } = key.body;
  return { ...key, body: { ...key.body, head: faceAudienceHead(yaw, [tilt, 0, 0], spine, head) } };
}

function drawnKey(style: HurtStyle, laugh: LaughKind, act: CheerAct, u: number, shaft: boolean): CheerKey {
  const s = shaft && style === 'heavy' ? AXE : SHOWS[style];
  const l = LAUGHS[laugh];
  const t = clamp(u);
  const small = s.size ?? 1;
  const held = (size: number) => ({ right: { ...still, reach: size }, left: { ...still, reach: size } });
  const plain = { ...held(1), orbs: 0 };
  const laughing = (k: number): CheerFace => ({ ...l.face, mouth: l.face.mouth * (0.45 + 0.55 * k) });
  if (act === 'glee') {
    const k = beat(t / 2);
    const p = s.pose;
    return {
      ...held(small), orbs: s.orbs ?? 0, face: laughing(k),
      body: { ...p, spine: [p.spine[0] - 0.09 * k, p.spine[1], p.spine[2]], head: [p.head[0] - 0.16 * k, p.head[1], p.head[2]], armL: [p.armL[0], p.armL[1], p.armL[2] - 0.08 * k], armR: [p.armR[0], p.armR[1], p.armR[2] + 0.08 * k], cape: p.cape + 0.2 * k },
    };
  }
  if (act === 'laugh') {
    const k = beat(t);
    const breath = blend(l.low, l.high, k);
    return { ...plain, body: shaft ? planted(breath) : { ...breath, grip: 0 }, face: laughing(k) };
  }
  if (act === 'turn') return { ...held(small + (1 - small) * t), orbs: (s.orbs ?? 0) * (1 - t), body: flow(unwound(s.pose), drawnKey(style, laugh, 'laugh', 0, shaft).body, t, smooth, 0.2), face: t < 0.5 ? calm : laughing(0) };
  if (act === 'rest') return { ...plain, body: flow(drawnKey(style, laugh, 'laugh', 0, shaft).body, BODY_REST, t, smooth, 0.2), face: t < 0.4 ? laughing(0) : calm };

  const keys: (readonly [number, BodyKey])[] = [[0, BODY_REST], ...s.way, [1, s.pose]];
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [t0, a] = keys[i - 1], [t1, b] = keys[i];
  const k = clamp((t - t0) / (t1 - t0));
  const last = i === keys.length - 1;
  const body = last ? flow(a, b, k, easeOut, 0.25) : blend(a, b, smooth(k));
  const orbs = (s.orbs ?? 0) * clamp((t - 0.7) / 0.3);
  if (!s.spin) return { body, right: still, left: still, orbs, face: calm };
  const { from, to, reach } = s.spin;
  const turn = clamp((t - from) / (to - from));
  // Drawn short only while it turns, so a long blade stays in the picture.
  const size = t < to ? 1 + (reach - 1) * clamp(t / from) : reach + (small - reach) * clamp((t - to) / (1 - to));
  const fly = s.fly && turn > 0 && turn < 1 ? s.fly(turn) : undefined;
  const wheel = (w: Partial<Twirl> | undefined): Twirl => ({ x: (w?.x ?? 0) * TAU * turn, y: (w?.y ?? 0) * TAU * turn, reach: size, ...(fly && w ? { fly } : {}) });
  return { body, right: wheel(s.spin.right), left: wheel(s.spin.left), orbs, face: calm };
}

/** The same body without the whole turn it was spun through, so leaving it does not spin it back. */
const unwound = (k: BodyKey): BodyKey => ({ ...k, yaw: k.yaw > Math.PI ? k.yaw - TAU : k.yaw });

/** After a boss that is not the last one: it has to fit the pause the lesson already makes there (STAGE_CLEAR_PAUSE_MS). */
export const CHEER_SHORT_MS = 880;
/** On the result screen, once the replay of the best blow is over. */
export const CHEER_FULL_MS = 2600;
/** On the hero's card, over and over. */
export const CHEER_SHOW_MS = 4400;

const loops = (act: CheerAct) => act === 'glee' || act === 'laugh';
/** Loops never show their last share twice; the others end exactly on it. */
export const cheerSlotAt = ({ act, slot }: CheerFrame): number => slot / (CHEER_FRAMES[act] - (loops(act) ? 0 : 1));
const at = (act: CheerAct, u: number): CheerFrame => {
  const n = CHEER_FRAMES[act];
  return loops(act) ? { act, slot: (u % 1) * n } : { act, slot: clamp(u) * (n - 1) };
};
const LAUGH_LOOP_MS = 620;

/** Where a show of `total` ms is after `ms`, between two painted frames: for a hero drawn live. */
export function cheerMomentAt(ms: number, total: number): CheerFrame {
  if (total <= CHEER_SHORT_MS) return ms < 540 ? at('flourish', ms / 540) : at('glee', (ms - 540) / (LAUGH_LOOP_MS / 2));
  const flourish = total * 0.32, held = total * 0.18, turn = 180, rest = 200;
  if (ms < flourish) return at('flourish', ms / flourish);
  if (ms < flourish + held) return at('flourish', 1);
  const since = ms - flourish - held;
  if (since < turn) return at('turn', since / turn);
  if (ms < total - rest) return at('laugh', (since - turn) / LAUGH_LOOP_MS);
  return at('rest', (ms - total + rest) / rest);
}

/** The painted frame to show `ms` into a show of `total` ms; null once it is over. */
export function cheerFrameAt(ms: number, total: number): CheerFrame | null {
  if (ms >= total) return null;
  const { act, slot } = cheerMomentAt(ms, total);
  return { act, slot: loops(act) ? Math.floor(slot) : Math.round(slot) };
}

/** What a show needs painted: the short one never leaves its pose. */
export function cheerWarmFrames(full: boolean): CheerFrame[] {
  const acts: CheerAct[] = full ? ['flourish', 'turn', 'laugh', 'rest'] : ['flourish', 'glee'];
  return acts.flatMap((act) => Array.from({ length: CHEER_FRAMES[act] }, (_, slot) => ({ act, slot })));
}
