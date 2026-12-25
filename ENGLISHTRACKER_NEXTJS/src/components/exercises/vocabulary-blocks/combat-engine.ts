import { DEFEAT_FALL_MS, DEFEAT_MS } from './boss-defeat';
import { DEFAULT_BOSS_ORDER, type BossArchetypeId } from './boss-stages';
import { NEW_ATTACKS, NEW_WARRIORS, type NewWarriorId } from '../../../lib/warrior-expansion';
import { HERO_IDENTITY, heroKitAt, type HeroKit, heroTempo } from './hero-identity/index';
import { firesFromAfar } from './hero-identity/long-range';
import { HERO_PALETTE, heroPaletteFor } from './hero-palettes';

export type HeroForm = 0 | 1 | 2 | 3 | 4;

export type WarriorArchetypeId =
  | 'azure_blade'
  | 'crimson_moon'
  | 'flame_brawler'
  | 'steel_vanguard'
  | 'lunar_samurai'
  | 'solar_flux'
  | 'emerald_saber'
  | 'thunder_ronin'
  | 'void_reaper'
  | 'aurora_valkyrie'
  // Anime-inspired newcomers (original designs that nod to famous shonen archetypes).
  | 'spiral_ninja'
  | 'ki_master'
  | 'water_breather'
  | 'three_sword'
  | 'sky_scout'
  | 'infinity_sorcerer'
  | 'steel_alchemist'
  | 'moon_sailor'
  | 'flame_pillar'
  | 'godspeed_kid'
  | 'storm_avenger'
  | 'caped_puncher'
  | 'frost_flame'
  | 'pegasus_knight'
  // Batch 3: original warriors inspired by manga, anime and manhwa archetypes.
  | 'shadow_summoner'
  | 'tower_climber'
  | 'iron_monk'
  | 'plum_swordsman'
  | 'card_magician'
  | 'chain_hunter'
  | 'beast_tamer'
  | 'mecha_pilot'
  | 'idol_mage'
  | 'ink_painter'
  | 'dragon_emperor'
  | 'time_sage'
  | 'phoenix_saint'
  | 'abyss_king'
  | 'sprout_guardian'
  | 'dumpling_chef'
  | 'story_reader'
  | 'spirit_medium'
  | 'electric_cat'
  | 'estate_engineer'
  | 'insect_shifter'
  | 'dream_swordsman'
  | 'saw_berserker'
  | 'boxer_ghost'
  | 'barbarian_survivor'
  | 'nano_murim'
  | 'hero_hunter'
  | 'dungeon_farmer'
  | NewWarriorId;

export interface WarriorDef {
  id: WarriorArchetypeId;
  name: string;
  title: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
}

export const WARRIOR_ROSTER: readonly WarriorDef[] = [
  {
    id: 'azure_blade',
    name: 'Kirito',
    title: 'Song Kiếm Tinh Vân',
    primaryColor: '#38bdf8',
    secondaryColor: '#fbbf24',
    accentColor: '#1e3a8a',
    glowColor: '#bae6fd',
  },
  {
    id: 'crimson_moon',
    name: 'Uzui Tengen',
    title: 'Hư Vô Huyết Trảm',
    primaryColor: '#ef4444',
    secondaryColor: '#111827',
    accentColor: '#991b1b',
    glowColor: '#fecaca',
  },
  {
    id: 'flame_brawler',
    name: 'Portgas D. Ace',
    title: 'Xích Viêm Đại Quyền',
    primaryColor: '#f97316',
    secondaryColor: '#facc15',
    accentColor: '#7c2d12',
    glowColor: '#fef08a',
  },
  {
    id: 'steel_vanguard',
    name: 'Guts',
    title: 'Bát Liên Trảm Kích',
    primaryColor: '#e2e8f0',
    secondaryColor: '#60a5fa',
    accentColor: '#475569',
    glowColor: '#ffffff',
  },
  {
    id: 'lunar_samurai',
    name: 'Kokushibo',
    title: 'Ánh Trăng Cực Quang',
    primaryColor: '#22d3ee',
    secondaryColor: '#f8fafc',
    accentColor: '#164e63',
    glowColor: '#a5f3fc',
  },
  {
    id: 'solar_flux',
    name: 'Escanor',
    title: 'Ngũ Hành Hắc Kim',
    primaryColor: '#f59e0b',
    secondaryColor: '#a855f7',
    accentColor: '#3b0764',
    glowColor: '#fde68a',
  },
  {
    id: 'emerald_saber',
    name: 'Shinazugawa Sanemi',
    title: 'Lục Quang Đoạn Nhạc',
    primaryColor: '#22c55e',
    secondaryColor: '#f43f5e',
    accentColor: '#14532d',
    glowColor: '#bbf7d0',
  },
  {
    id: 'thunder_ronin',
    name: 'Agatsuma Zenitsu',
    title: 'Thiên Lôi Phán Quyết',
    primaryColor: '#facc15',
    secondaryColor: '#6366f1',
    accentColor: '#312e81',
    glowColor: '#fef9c3',
  },
  {
    id: 'void_reaper',
    name: 'Maka Albarn & Soul',
    title: 'Hắc Động Diệt Thế',
    primaryColor: '#a855f7',
    secondaryColor: '#0f0a1e',
    accentColor: '#3b0764',
    glowColor: '#e9d5ff',
  },
  {
    id: 'aurora_valkyrie',
    name: 'Asuna',
    title: 'Thánh Thương Ragnarok',
    primaryColor: '#f472b6',
    secondaryColor: '#5eead4',
    accentColor: '#831843',
    glowColor: '#fdf2f8',
  },
  {
    id: 'spiral_ninja',
    name: 'Namikaze Minato',
    title: 'Ảnh Phân Thân Loạn Vũ',
    primaryColor: '#f97316',
    secondaryColor: '#3b82f6',
    accentColor: '#1e3a8a',
    glowColor: '#fed7aa',
  },
  {
    id: 'ki_master',
    name: 'Vegeta',
    title: 'Thiên Ba Khí Công Pháo',
    primaryColor: '#fbbf24',
    secondaryColor: '#38bdf8',
    accentColor: '#c2410c',
    glowColor: '#fef9c3',
  },
  {
    id: 'water_breather',
    name: 'Tomioka Giyu',
    title: 'Lưu Thủy Long Vũ',
    primaryColor: '#3b82f6',
    secondaryColor: '#22c55e',
    accentColor: '#14532d',
    glowColor: '#bfdbfe',
  },
  {
    id: 'three_sword',
    name: 'Roronoa Zoro',
    title: 'Cửu Kiếm A Tu La',
    primaryColor: '#4ade80',
    secondaryColor: '#e2e8f0',
    accentColor: '#14532d',
    glowColor: '#dcfce7',
  },
  {
    id: 'sky_scout',
    name: 'Levi Ackerman',
    title: 'Bão Kiếm Cơ Động',
    primaryColor: '#94a3b8',
    secondaryColor: '#15803d',
    accentColor: '#3f2a1d',
    glowColor: '#f1f5f9',
  },
  {
    id: 'infinity_sorcerer',
    name: 'Gojo Satoru',
    title: 'Lãnh Địa Hư Không',
    primaryColor: '#818cf8',
    secondaryColor: '#ef4444',
    accentColor: '#1e1b4b',
    glowColor: '#e0e7ff',
  },
  {
    id: 'steel_alchemist',
    name: 'Edward Elric',
    title: 'Trận Đồ Luyện Thành',
    primaryColor: '#dc2626',
    secondaryColor: '#fbbf24',
    accentColor: '#450a0a',
    glowColor: '#fef3c7',
  },
  {
    id: 'moon_sailor',
    name: 'Tsukino Usagi',
    title: 'Nguyệt Quang Thánh Vũ',
    primaryColor: '#ec4899',
    secondaryColor: '#facc15',
    accentColor: '#1d4ed8',
    glowColor: '#fce7f3',
  },
  {
    id: 'flame_pillar',
    name: 'Rengoku Kyojuro',
    title: 'Luyện Ngục Hỏa Hổ',
    primaryColor: '#f97316',
    secondaryColor: '#fde047',
    accentColor: '#9a3412',
    glowColor: '#ffedd5',
  },
  {
    id: 'godspeed_kid',
    name: 'Killua Zoldyck',
    title: 'Lôi Chưởng Thần Tốc',
    primaryColor: '#60a5fa',
    secondaryColor: '#e0f2fe',
    accentColor: '#1e3a8a',
    glowColor: '#dbeafe',
  },
  {
    id: 'storm_avenger',
    name: 'Uchiha Sasuke',
    title: 'Thiên Lôi Kỳ Lân',
    primaryColor: '#6366f1',
    secondaryColor: '#dc2626',
    accentColor: '#1e1b4b',
    glowColor: '#c7d2fe',
  },
  {
    id: 'caped_puncher',
    name: 'Saitama',
    title: 'Nghiêm Túc Nhất Quyền',
    primaryColor: '#facc15',
    secondaryColor: '#dc2626',
    accentColor: '#78350f',
    glowColor: '#fefce8',
  },
  {
    id: 'frost_flame',
    name: 'Todoroki Shoto',
    title: 'Băng Hỏa Đại Bạo Phá',
    primaryColor: '#67e8f9',
    secondaryColor: '#ef4444',
    accentColor: '#1e3a8a',
    glowColor: '#ecfeff',
  },
  {
    id: 'pegasus_knight',
    name: 'Pegasus Seiya',
    title: 'Thiên Mã Lưu Tinh Quyền',
    primaryColor: '#e2e8f0',
    secondaryColor: '#dc2626',
    accentColor: '#1e3a8a',
    glowColor: '#f8fafc',
  },
  {
    id: 'shadow_summoner',
    name: 'Fushiguro Megumi',
    title: 'Đạo Quân Bóng Tối Trỗi Dậy',
    primaryColor: '#7c3aed',
    secondaryColor: '#111827',
    accentColor: '#2e1065',
    glowColor: '#ddd6fe',
  },
  {
    id: 'tower_climber',
    name: 'Cu Chulainn',
    title: 'Thần Thương Tầng Trăm',
    primaryColor: '#f59e0b',
    secondaryColor: '#1e3a8a',
    accentColor: '#78350f',
    glowColor: '#fef3c7',
  },
  {
    id: 'iron_monk',
    name: 'Isaac Netero',
    title: 'Bách Thức Quan Âm',
    primaryColor: '#eab308',
    secondaryColor: '#ea580c',
    accentColor: '#713f12',
    glowColor: '#fef9c3',
  },
  {
    id: 'plum_swordsman',
    name: 'Yu Iseol',
    title: 'Nhị Thập Tứ Mai Hoa Kiếm',
    primaryColor: '#f472b6',
    secondaryColor: '#f8fafc',
    accentColor: '#831843',
    glowColor: '#fce7f3',
  },
  {
    id: 'card_magician',
    name: 'Hisoka Morow',
    title: 'Thùng Phá Sảnh Hoàng Gia',
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    accentColor: '#7f1d1d',
    glowColor: '#fee2e2',
  },
  {
    id: 'chain_hunter',
    name: 'Suzuya Juuzou',
    title: 'Lồng Xích Phán Quyết',
    primaryColor: '#94a3b8',
    secondaryColor: '#ef4444',
    accentColor: '#1e293b',
    glowColor: '#f1f5f9',
  },
  {
    id: 'beast_tamer',
    name: 'Inuzuka Kiba',
    title: 'Bầy Sói Linh Hồn',
    primaryColor: '#16a34a',
    secondaryColor: '#a16207',
    accentColor: '#14532d',
    glowColor: '#dcfce7',
  },
  {
    id: 'mecha_pilot',
    name: 'Simon',
    title: 'Pháo Quỹ Đạo Tận Diệt',
    primaryColor: '#ef4444',
    secondaryColor: '#e2e8f0',
    accentColor: '#334155',
    glowColor: '#fecaca',
  },
  {
    id: 'idol_mage',
    name: 'Hatsune Miku',
    title: 'Đại Nhạc Hội Tinh Tú',
    primaryColor: '#38bdf8',
    secondaryColor: '#f472b6',
    accentColor: '#1e3a8a',
    glowColor: '#e0f2fe',
  },
  {
    id: 'ink_painter',
    name: 'Sai',
    title: 'Vạn Lý Giang Sơn Đồ',
    primaryColor: '#1f2937',
    secondaryColor: '#dc2626',
    accentColor: '#030712',
    glowColor: '#f5f5f4',
  },
  {
    id: 'dragon_emperor',
    name: 'Dragon Shiryu',
    title: 'Cửu Long Thăng Thiên',
    primaryColor: '#facc15',
    secondaryColor: '#16a34a',
    accentColor: '#7c2d12',
    glowColor: '#fefce8',
  },
  {
    id: 'time_sage',
    name: 'DIO',
    title: 'Thời Gian Ngưng Đọng',
    primaryColor: '#a78bfa',
    secondaryColor: '#facc15',
    accentColor: '#312e81',
    glowColor: '#ede9fe',
  },
  {
    id: 'phoenix_saint',
    name: 'Phoenix Ikki',
    title: 'Phượng Hoàng Bất Tử',
    primaryColor: '#f97316',
    secondaryColor: '#facc15',
    accentColor: '#9a3412',
    glowColor: '#fff7ed',
  },
  {
    id: 'abyss_king',
    name: 'Ryomen Sukuna',
    title: 'Cổng Địa Ngục Khai Mở',
    primaryColor: '#b91c1c',
    secondaryColor: '#111827',
    accentColor: '#450a0a',
    glowColor: '#fecaca',
  },
  {
    id: 'sprout_guardian', name: 'Senju Hashirama', title: 'Khu Vườn Thức Giấc',
    primaryColor: '#4ade80', secondaryColor: '#f9a8d4', accentColor: '#166534', glowColor: '#dcfce7',
  },
  {
    id: 'dumpling_chef', name: 'Vinsmoke Sanji', title: 'Hắc Cước Quỷ Diêm',
    primaryColor: '#fbbf24', secondaryColor: '#fb7185', accentColor: '#92400e', glowColor: '#fef3c7',
  },
  {
    id: 'story_reader', name: 'Noelle Silva', title: 'Thủy Long Giáp Thánh',
    primaryColor: '#a78bfa', secondaryColor: '#fbbf24', accentColor: '#312e81', glowColor: '#ede9fe',
  },
  {
    id: 'spirit_medium', name: 'Miroku', title: 'Bách Quỷ Phong Ấn',
    primaryColor: '#fb7185', secondaryColor: '#67e8f9', accentColor: '#831843', glowColor: '#ffe4e6',
  },
  { id: 'electric_cat', name: 'Shihoin Yoruichi', title: 'Thiên Lôi Miêu Ảnh', primaryColor: '#a855f7', secondaryColor: '#ff9f1c', accentColor: '#3b0764', glowColor: '#fde047' },
  { id: 'estate_engineer', name: 'Lloyd Frontera', title: 'Pháo Đài Một Nét', primaryColor: '#38bdf8', secondaryColor: '#fbbf24', accentColor: '#164e63', glowColor: '#e0f2fe' },
  { id: 'insect_shifter', name: 'Aburame Shino', title: 'Thiên Dực Biến Hình', primaryColor: '#84cc16', secondaryColor: '#a855f7', accentColor: '#365314', glowColor: '#ecfccb' },
  { id: 'dream_swordsman', name: 'Aizen Sosuke', title: 'Nhất Kiếm Tỉnh Mộng', primaryColor: '#c4b5fd', secondaryColor: '#f8fafc', accentColor: '#312e81', glowColor: '#f5f3ff' },
  { id: 'saw_berserker', name: 'Zaraki Kenpachi', title: 'Vòng Cưa Cuồng Nộ', primaryColor: '#f97316', secondaryColor: '#e2e8f0', accentColor: '#7c2d12', glowColor: '#ffedd5' },
  { id: 'boxer_ghost', name: 'Makunouchi Ippo', title: 'Nhất Quyền Vô Thanh', primaryColor: '#e2e8f0', secondaryColor: '#ef4444', accentColor: '#334155', glowColor: '#ffffff' },
  { id: 'barbarian_survivor', name: 'Thorkell', title: 'Cuồng Phong Sinh Tồn', primaryColor: '#f59e0b', secondaryColor: '#22c55e', accentColor: '#78350f', glowColor: '#fef3c7' },
  { id: 'nano_murim', name: 'Lucy', title: 'Dây Quang Netrunner', primaryColor: '#22d3ee', secondaryColor: '#a78bfa', accentColor: '#164e63', glowColor: '#cffafe' },
  { id: 'hero_hunter', name: 'Garou', title: 'Huyết Ấn Phản Công', primaryColor: '#fb7185', secondaryColor: '#facc15', accentColor: '#881337', glowColor: '#ffe4e6' },
  { id: 'dungeon_farmer', name: 'Bell Cranel', title: 'Lưỡi Dao Hestia', primaryColor: '#4ade80', secondaryColor: '#fbbf24', accentColor: '#14532d', glowColor: '#dcfce7' },
  ...NEW_WARRIORS.map(([id, name, title, primaryColor, secondaryColor, accentColor]) => ({
    id, name, title, primaryColor, secondaryColor, accentColor, glowColor: secondaryColor,
  })),
];

const WARRIOR_MAP: Record<WarriorArchetypeId, WarriorDef> = Object.fromEntries(
  WARRIOR_ROSTER.map((w) => [w.id, w])
) as Record<WarriorArchetypeId, WarriorDef>;

/** One warrior per form: index = HeroForm (base, streak 5, 10, 15, 20). */
export type MatchWarriors = readonly [
  WarriorArchetypeId,
  WarriorArchetypeId,
  WarriorArchetypeId,
  WarriorArchetypeId,
  WarriorArchetypeId,
];

export const DEFAULT_MATCH_WARRIORS: MatchWarriors = [
  'steel_vanguard', 'azure_blade', 'flame_brawler', 'crimson_moon', 'thunder_ronin',
];

/**
 * Form 4 (streak 20) is always one of the legendary warriors: the 50 best-known characters of famous anime,
 * manga and manhwa. Everyone else sits in the seven ordinary ranks.
 */
export const LEGENDARY_WARRIORS: readonly WarriorArchetypeId[] = [
  'sun_saiyan', 'nine_tails', 'rubber_captain', 'soul_swordsman', 'sun_breath', 'titan_heir',
  'hero_academy', 'levelling_farmer', 'steel_alchemist', 'fire_fairy', 'solo_monarch', 'azure_blade',
  'caped_puncher', 'infinity_sorcerer', 'black_clover', 'chainsaw_heart', 'moon_sailor', 'pegasus_knight',
  'slime_king', 'time_leaper', 'stone_scientist', 'reader_omniscient', 'tower_bam', 'mount_hua',
  'three_sword', 'sky_scout', 'aurora_valkyrie', 'time_sage', 'shield_hero', 'storm_avenger',
  'eternal_elf', 'king_of_knights', 'electro_archon', 'yorha_blade',
  'card_captor', 'scarf_sentinel', 'bamboo_demon', 'control_devil',
  'frost_demon_maid', 'darling_pilot', 'byakugan_princess', 'storm_navigator',
  'stone_empress', 'titania_knight', 'crimson_explosion', 'quantum_bunny',
  'crimson_magus', 'railgun_ace', 'clock_spirit', 'cosplay_queen',
];

export function getWarriorDef(id?: WarriorArchetypeId | null): WarriorDef {
  if (!id || !(id in WARRIOR_MAP)) return WARRIOR_ROSTER[0];
  return WARRIOR_MAP[id];
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Shuffles, then moves the warriors seen recently to the back so the front of the list is fresh. */
function freshFirst(ids: readonly WarriorArchetypeId[], rng: () => number, recent: readonly WarriorArchetypeId[]): WarriorArchetypeId[] {
  const seen = new Set(recent);
  const mixed = shuffled(ids, rng);
  return [...mixed.filter((id) => !seen.has(id)), ...mixed.filter((id) => seen.has(id))];
}

/**
 * Picks the five warriors of a match. `recent` lists warriors shown in earlier matches (newest first):
 * they are used only after every other warrior, so back-to-back matches cycle through the whole roster.
 */
export function rollMatchWarriors(
  rng: () => number = Math.random,
  recent: readonly WarriorArchetypeId[] = [],
  recentLegendary: readonly WarriorArchetypeId[] = [],
): MatchWarriors {
  const legend = freshFirst(LEGENDARY_WARRIORS, rng, recentLegendary)[0];
  // Forms 0-3 only use the regular warriors so the legendary at streak 20 always feels like a step up.
  const ids = freshFirst(WARRIOR_ROSTER.map((w) => w.id).filter((id) => !LEGENDARY_WARRIORS.includes(id)), rng, recent);
  return [ids[0], ids[1], ids[2], ids[3], legend];
}

/**
 * Re-rolls the warrior a form will use, every time the hero lands on that form (streak milestone reached, or
 * dropped back after a wrong answer), so no streak level is ever predictable: forms 0-3 draw from the regular
 * warriors, form 4 from the legendaries, never anyone already in this match's lineup nor the one leaving.
 */
export function rerollWarriorForForm(
  current: MatchWarriors,
  form: HeroForm,
  rng: () => number = Math.random,
  leaving?: WarriorArchetypeId,
  /** Warriors shown in earlier matches (newest first): used only once every other warrior has been seen. */
  recent: readonly WarriorArchetypeId[] = [],
): MatchWarriors {
  const pool = form === 4
    ? LEGENDARY_WARRIORS
    : WARRIOR_ROSTER.map((w) => w.id).filter((id) => !LEGENDARY_WARRIORS.includes(id));
  const banned = new Set<WarriorArchetypeId>(current);
  if (leaving) banned.add(leaving);
  let candidates = pool.filter((id) => !banned.has(id));
  if (candidates.length === 0) candidates = pool.filter((id) => id !== current[form] && id !== leaving);
  if (candidates.length === 0) return current;
  const fresh = candidates.filter((id) => !recent.includes(id));
  if (fresh.length > 0) candidates = fresh;
  else {
    const oldest = Math.max(...candidates.map((id) => recent.indexOf(id)));
    candidates = candidates.filter((id) => recent.indexOf(id) === oldest);
  }
  const pick = candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))];
  const next = [...current] as WarriorArchetypeId[];
  next[form] = pick;
  return next as unknown as MatchWarriors;
}

export interface HeroTransformState {
  form: HeroForm;
  streak: number;
  hitsInForm: number;
}

/** Correct-answer streaks that switch the hero to the next warrior: 5 -> Form 1, 10 -> 2, 15 -> 3, 20 -> 4. */
export const HERO_FORM_MILESTONES = [5, 10, 15, 20] as const;

export function isWarriorMilestone(streak: number): boolean {
  return Number.isInteger(streak) && streak > 0 && streak % 5 === 0;
}

export const INITIAL_HERO_TRANSFORM_STATE: HeroTransformState = {
  form: 0,
  streak: 0,
  hitsInForm: 0,
};

function formForStreak(streak: number): HeroForm {
  return HERO_FORM_MILESTONES.filter((m) => streak >= m).length as HeroForm;
}

export function advanceHeroTransform(
  state: HeroTransformState,
  isCorrect: boolean,
  totalWords: number
): HeroTransformState {
  if (!Number.isFinite(totalWords) || totalWords <= 0) {
    return { form: 0, streak: 0, hitsInForm: 0 };
  }

  if (!isCorrect) {
    // Drop exactly one warrior; keep the charge at that warrior's milestone so the next one is 5 away.
    const form = Math.max(0, state.form - 1) as HeroForm;
    return { form, streak: form === 0 ? 0 : HERO_FORM_MILESTONES[form - 1], hitsInForm: 0 };
  }

  const streak = state.streak + 1;
  const form = Math.max(state.form, formForStreak(streak)) as HeroForm;
  return { form, streak, hitsInForm: isWarriorMilestone(streak) ? 0 : state.hitsInForm + 1 };
}

export type HeroSkillId =
  | 'slash'
  | 'palmStrike'
  | 'cyberThrust'
  | 'rapidBarrage'
  | 'dragonTail'
  | 'dragonImpact'
  | 'cosmicNova'
  | 'xCrossFinish'
  | 'dualCrescent'
  | 'starFlurry'
  | 'blazingFist'
  | 'titanSmash'
  | 'crescentWave'
  | 'octaTempest'
  | 'lunarCrossSlash'
  | 'triadSaber'
  | 'gigaBuster'
  | 'thunderRain'
  | 'meteorStorm';

export type MotionArchetype = 'slash' | 'thrust' | 'barrage' | 'smash' | 'wave';

export type UltiId =
  | 'tideBreaker'
  | 'moonEclipse'
  | 'infernoRush'
  | 'ironTempest'
  | 'lunarDawn'
  | 'elementalConvergence'
  | 'verdantRupture'
  | 'stormJudgement'
  | 'voidSingularity'
  | 'valkyrieRagnarok'
  | 'spiralShuriken'
  | 'heavenWave'
  | 'waterDragon'
  | 'asuraNineBlades'
  | 'bladeStorm'
  | 'infiniteVoid'
  | 'transmutationCircle'
  | 'moonHealing'
  | 'purgatoryBlaze'
  | 'divineThunderbolt'
  | 'skyKirin'
  | 'oneSeriousPunch'
  | 'glacialInferno'
  | 'constellationComet'
  | 'shadowLegion'
  | 'towerAscent'
  | 'goldenBuddhaPalm'
  | 'plumStorm'
  | 'royalFlush'
  | 'chainPrison'
  | 'spiritWolfPack'
  | 'orbitalCannon'
  | 'starlightConcert'
  | 'inkLandscape'
  | 'heavenDragon'
  | 'chronoStasis'
  | 'phoenixRebirth'
  | 'abyssGate'
  | 'livingGarden'
  | 'grandBanquet'
  | 'fatePages'
  | 'spiritSeal'
  | 'catStorm'
  | 'instantFortress'
  | 'swarmWings'
  | 'dreamCleave'
  | 'sawCyclone'
  | 'silentKnockout'
  | 'wildRampage'
  | 'nanoStorm'
  | 'hunterMark'
  | 'miracleHarvest'
  | NewWarriorId;

/** One beat of a melee combo; the chibi rig and VFX both key off the move. */
export type HeroMove =
  | 'slashDown'
  | 'slashUp'
  | 'slashFlat'
  | 'thrust'
  | 'uppercut'
  | 'spinSlash'
  | 'diveSlam'
  | 'roundKick'
  | 'rushJab'
  /** Rising cleave that throws the boss higher than an uppercut; the hero jumps with it. */
  | 'launcher'
  /** Leap + ground slam: an energy pillar erupts under the boss and bounces it into the air. */
  | 'quakeStomp'
  /** Air-only zig-zag flurry around the juggled boss. */
  | 'aerialRave'
  /** Iaido: dash straight through the boss, sheathe, then the delayed cuts burst. */
  | 'phantomDash'
  /** Corkscrew drill charge, many small hits that push the boss back. */
  | 'drillSpin'
  /** Air-only axe kick that spikes the boss into the floor (ground bounce). */
  | 'heelDrop'
  // ---- Exclusive moves: each belongs to exactly one warrior's kit.
  /** spiral_ninja: shadow clones pile onto the boss. */
  | 'cloneRush'
  /** spiral_ninja: grinding wind orb pushed into the boss, then it launches. */
  | 'spiralOrb'
  /** ki_master: two-palm charged energy beam. */
  | 'kiBeam'
  /** water_breather: flowing water-ribbon sword dance. */
  | 'flowingDance'
  /** three_sword: rising three-blade tornado (launch). */
  | 'tripleTornado'
  /** sky_scout: grapple onto the boss and spin around it, blades out. */
  | 'grappleSpin'
  /** infinity_sorcerer: red + blue orbs fuse into a violet sphere. */
  | 'hollowOrb'
  /** steel_alchemist: clap, palms to the floor, stone spears erupt (launch). */
  | 'earthSpikes'
  /** moon_sailor: thrown glowing tiara disc that returns. */
  | 'tiaraDisc'
  /** flame_pillar: rising cut that roars into a flame tiger (launch). */
  | 'flameTiger'
  /** godspeed_kid: lightning blinks around the boss, striking from every side. */
  | 'godspeedBlink'
  /** storm_avenger: lightning-wrapped hand driven through the boss on a dash. */
  | 'chidoriLance'
  /** caped_puncher: one plain, absurdly strong punch (launch). */
  | 'seriousPunch'
  /** frost_flame: ice stamp that raises a glacier under the boss (launch). */
  | 'glacierWall'
  /** pegasus_knight: a rain of meteor punches. */
  | 'meteorFist'
  /** shadow_summoner: shadow hands rise from the floor and hurl the boss up (launch). */
  | 'shadowRise'
  /** plum_swordsman: a flurry of pinpoint thrusts that leaves plum petals. */
  | 'plumBlossom'
  /** card_magician: a fan of razor cards thrown one after another. */
  | 'cardStorm'
  /** chain_hunter: the chain-blade hooks the boss and yanks it skyward (launch). */
  | 'chainLash'
  /** iron_monk: a giant golden palm print crashes down on the boss. */
  | 'giantPalm'
  /** mecha_pilot: the gauntlet fires off on a rocket trail. */
  | 'rocketPunch'
  /** dragon_emperor: a dragon spirit coils around the blade and spirals up (launch). */
  | 'dragonCoil'
  /** time_sage: time stops; a dozen cuts appear at once when it resumes. */
  | 'chronoSlash'
  | 'finisher';

export { WARRIOR_WEAPON, isHandWeapon, type WeaponKind } from '../../../lib/warrior-weapons';
import { WARRIOR_WEAPON, isHandWeapon, isBladeWeapon, type WeaponKind } from '../../../lib/warrior-weapons';

export interface ComboBeat {
  move: HeroMove;
  hits: number;
  /** Hero (and the juggled boss) start this beat airborne. */
  air: boolean;
  /** Fired from the hero's own side of the arena: it back-dashes there first (always so for kiBeam and hollowOrb). */
  beam?: boolean;
}

export interface ComboScript {
  beats: readonly ComboBeat[];
  totalHits: number;
  /** A blade wielder: cuts and thrusts carry the hero through the boss and out behind it. */
  pierce?: boolean;
}

export interface HeroSkillSpec {
  id: HeroSkillId;
  motion: MotionArchetype;
  ultiId?: UltiId;
  hitCount: number;
  paletteTier: HeroForm;
  isUlti: boolean;
  colors: readonly [string, string, string];
  warriorId?: WarriorArchetypeId;
  combo: ComboScript;
  /**
   * Farewell ultimate: the outgoing warrior (form/warrior above) unleashes its ultimate on the answer that
   * reaches a streak milestone; the scene only swaps in the next warrior once this exchange has finished.
   */
  promotion?: boolean;
}

export type BossSkillId =
  | 'soulReap'
  | 'azurePhantomBolt'
  | 'necroticNova'
  | 'magmaClaw'
  | 'infernoManeRoar'
  | 'volcanicEruption'
  | 'shieldRam'
  | 'runeGauntletSmash'
  | 'crimsonOverdrive'
  | 'shadowLegion'
  | 'curseCleave'
  | 'moonCrescent'
  | 'antRush'
  | 'dragonThunder'
  // Second and third moves of the five later bosses (each boss owns three normal attacks).
  | 'shadowExchange'
  | 'rulerAuthority'
  | 'dismantleGrid'
  | 'flameArrow'
  | 'moonDragonTail'
  | 'crescentFlurry'
  | 'clawFrenzy'
  | 'royalRoar'
  | 'thunderBagua'
  | 'dragonTwister'
  // Fourth and fifth moves of every boss.
  | 'graspHeart'
  | 'summonUndead'
  | 'meigoHound'
  | 'magmaKick'
  | 'quakeStomp'
  | 'hardenCounter'
  | 'twinFangs'
  | 'shadowClaws'
  | 'spiderWeb'
  | 'fourArmRush'
  | 'catastropheMoon'
  | 'drawSlash'
  | 'shockWave'
  | 'venomClaw'
  | 'boroBlast'
  | 'clubSweep';

/** One ultimate per boss, fired when the rage meter is full (manga/manhwa inspired). */
export type BossUltimateId =
  | 'deathKnell'
  | 'meteorVolcano'
  | 'titanFall'
  | 'ariseLegion'
  | 'malevolentShrine'
  | 'moonbowCascade'
  | 'swarmApocalypse'
  | 'boroBreath';

export type CombatActorPose =
  | 'idle'
  | 'dash'
  | 'windup'
  | 'attack'
  | 'hit'
  | 'stunned'
  | 'defeated';

/**
 * The boss acts out more than the hero rig: it powers up (flex) before big moves, laughs at the hero after
 * landing a blow, and is knocked off its feet (fall) by heavy hits.
 */
export type BossActorPose = CombatActorPose | 'flex' | 'laugh' | 'fall';

export type MeleeBeat = 'idle' | 'approach' | 'strike' | 'hitstop' | 'retreat';

export interface CombatSnapshot {
  beat: MeleeBeat;
  heroX: number;
  bossX: number;
  heroYOffset: number;
  bossYOffset: number;
  heroPose: CombatActorPose;
  bossPose: BossActorPose;
  shakePx: number;
  /** Combo beat the hero is performing (null outside the strike window). */
  heroMove: HeroMove | null;
  /** 0..1 inside the current beat, with hit-stop freezes already applied. */
  heroMoveT: number;
  /** Where the 3D pose is: 0..1 through the rush in, through one swing (contact at 0.5), or through the back flip. */
  heroPoseT: number;
  /** Every other hit of a beat, so a flurry swaps fists. */
  heroAlt: boolean;
  /** Backflip back to the start line after the combo, 0..1 (0 when not flipping). */
  heroFlip: number;
  /** What the body does while it travels, when it is not the rush in ('dash' pose): see moves-3d. */
  heroTravel: 'backdash' | 'flip' | 'land' | null;
  /** The swing the body plays, when it is not the move's own (a beam finisher pushes both palms out). */
  heroBodyMove: HeroMove | null;
  /** Off the floor: the legs hang and tuck instead of standing. */
  heroAir: boolean;
  /** Index of the beat in the combo, -1 outside the strike window. */
  beatIndex: number;
  /** Hits landed so far in this exchange. */
  hitIndex: number;
  /** 1 on the frame a hit lands, decays to 0 during its hit-stop. */
  hitPulse: number;
}

export interface BattlePauseState {
  startTimeMs: number;
  pausedAtMs: number | null;
  totalPausedMs: number;
}

export type SealStatus = 'pending' | 'broken' | 'restored' | 'missed';

export const STAGE_CLEAR_PAUSE_MS = 900;
export const HERO_TRANSFORM_MS = 1100;
/** How long the transformation scene of a star lasts (matches hero-evolution's EVOLUTION_MS), so the word waits for it. */
export const heroTransformMsFor = (form?: number): number => (form === 4 ? 2300 : form === 3 ? 1500 : HERO_TRANSFORM_MS);
export const OVERCLOCK_WINDOW_MS = 3500;
export const MELEE_DURATION_NORMAL_MS = 1500;
export const MELEE_DURATION_KEYBOARD_MS = 1100;
export const MELEE_DURATION_ULTIMATE_MS = 3550;

/** Extra time per combo beat above the base 3, so 6-7 beat legendary combos are not rushed. */
export function meleeDurationMs(params: {
  isUlti: boolean;
  keyboardOpen: boolean;
  beats: number;
}): number {
  const extra = Math.max(0, params.beats - 3) * 110;
  if (params.isUlti) return MELEE_DURATION_ULTIMATE_MS + Math.max(0, params.beats - 6) * 120;
  return (params.keyboardOpen ? MELEE_DURATION_KEYBOARD_MS : MELEE_DURATION_NORMAL_MS) + extra;
}

export const HERO_SKILL_MOTION: Record<HeroSkillId, MotionArchetype> = {
  slash: 'slash',
  dualCrescent: 'slash',
  lunarCrossSlash: 'slash',
  xCrossFinish: 'slash',
  triadSaber: 'slash',
  cyberThrust: 'thrust',
  palmStrike: 'thrust',
  dragonTail: 'thrust',
  rapidBarrage: 'barrage',
  octaTempest: 'barrage',
  starFlurry: 'barrage',
  blazingFist: 'smash',
  dragonImpact: 'smash',
  titanSmash: 'smash',
  cosmicNova: 'wave',
  crescentWave: 'wave',
  gigaBuster: 'barrage',
  thunderRain: 'wave',
  meteorStorm: 'smash',
};

export const WARRIOR_ULTI = {
  azure_blade: 'tideBreaker',
  crimson_moon: 'moonEclipse',
  flame_brawler: 'infernoRush',
  steel_vanguard: 'ironTempest',
  lunar_samurai: 'lunarDawn',
  solar_flux: 'elementalConvergence',
  emerald_saber: 'verdantRupture',
  thunder_ronin: 'stormJudgement',
  void_reaper: 'voidSingularity',
  aurora_valkyrie: 'valkyrieRagnarok',
  spiral_ninja: 'spiralShuriken',
  ki_master: 'heavenWave',
  water_breather: 'waterDragon',
  three_sword: 'asuraNineBlades',
  sky_scout: 'bladeStorm',
  infinity_sorcerer: 'infiniteVoid',
  steel_alchemist: 'transmutationCircle',
  moon_sailor: 'moonHealing',
  flame_pillar: 'purgatoryBlaze',
  godspeed_kid: 'divineThunderbolt',
  storm_avenger: 'skyKirin',
  caped_puncher: 'oneSeriousPunch',
  frost_flame: 'glacialInferno',
  pegasus_knight: 'constellationComet',
  shadow_summoner: 'shadowLegion',
  tower_climber: 'towerAscent',
  iron_monk: 'goldenBuddhaPalm',
  plum_swordsman: 'plumStorm',
  card_magician: 'royalFlush',
  chain_hunter: 'chainPrison',
  beast_tamer: 'spiritWolfPack',
  mecha_pilot: 'orbitalCannon',
  idol_mage: 'starlightConcert',
  ink_painter: 'inkLandscape',
  dragon_emperor: 'heavenDragon',
  time_sage: 'chronoStasis',
  phoenix_saint: 'phoenixRebirth',
  abyss_king: 'abyssGate',
  sprout_guardian: 'livingGarden',
  dumpling_chef: 'grandBanquet',
  story_reader: 'fatePages',
  spirit_medium: 'spiritSeal',
  electric_cat: 'catStorm',
  estate_engineer: 'instantFortress',
  insect_shifter: 'swarmWings',
  dream_swordsman: 'dreamCleave',
  saw_berserker: 'sawCyclone',
  boxer_ghost: 'silentKnockout',
  barbarian_survivor: 'wildRampage',
  nano_murim: 'nanoStorm',
  hero_hunter: 'hunterMark',
  dungeon_farmer: 'miracleHarvest',
  ...Object.fromEntries(NEW_WARRIORS.map(([id]) => [id, id])),
} as Record<WarriorArchetypeId, UltiId>;

const HERO_SKILL_POOLS: Record<HeroForm, readonly HeroSkillId[]> = {
  0: ['slash', 'palmStrike', 'octaTempest', 'dualCrescent'],
  1: ['cyberThrust', 'rapidBarrage', 'dualCrescent', 'lunarCrossSlash'],
  2: ['dragonTail', 'dragonImpact', 'blazingFist', 'triadSaber'],
  3: ['cosmicNova', 'crescentWave', 'starFlurry', 'titanSmash', 'xCrossFinish'],
  4: ['gigaBuster', 'thunderRain', 'meteorStorm', 'cosmicNova', 'crescentWave'],
};

const HERO_STAGE_CLEAR_SKILLS: Record<HeroForm, HeroSkillId> = {
  0: 'xCrossFinish',
  1: 'starFlurry',
  2: 'blazingFist',
  3: 'crescentWave',
  4: 'meteorStorm',
};

const BOSS_SKILL_MAP: Record<BossArchetypeId, readonly BossSkillId[]> = {
  spectral_lich: ['soulReap', 'azurePhantomBolt', 'necroticNova', 'graspHeart', 'summonUndead'],
  magma_demon: ['magmaClaw', 'infernoManeRoar', 'volcanicEruption', 'meigoHound', 'magmaKick'],
  crimson_juggernaut: ['shieldRam', 'runeGauntletSmash', 'crimsonOverdrive', 'quakeStomp', 'hardenCounter'],
  shadow_monarch: ['shadowLegion', 'shadowExchange', 'rulerAuthority', 'twinFangs', 'shadowClaws'],
  curse_king: ['curseCleave', 'dismantleGrid', 'flameArrow', 'spiderWeb', 'fourArmRush'],
  six_eyed_swordsman: ['moonCrescent', 'moonDragonTail', 'crescentFlurry', 'catastropheMoon', 'drawSlash'],
  ant_emperor: ['antRush', 'clawFrenzy', 'royalRoar', 'shockWave', 'venomClaw'],
  storm_dragon: ['dragonThunder', 'thunderBagua', 'dragonTwister', 'boroBlast', 'clubSweep'],
};

/** The ?classic=1 vector attacks only know each boss's first three moves: the newer ones borrow the closest. */
const CLASSIC_BOSS_SKILL = {
  graspHeart: 'soulReap', summonUndead: 'necroticNova',
  meigoHound: 'magmaClaw', magmaKick: 'volcanicEruption',
  quakeStomp: 'crimsonOverdrive', hardenCounter: 'shieldRam',
  twinFangs: 'shadowExchange', shadowClaws: 'shadowLegion',
  spiderWeb: 'dismantleGrid', fourArmRush: 'curseCleave',
  catastropheMoon: 'moonCrescent', drawSlash: 'crescentFlurry',
  shockWave: 'royalRoar', venomClaw: 'clawFrenzy',
  boroBlast: 'dragonTwister', clubSweep: 'thunderBagua',
} as const satisfies Partial<Record<BossSkillId, BossSkillId>>;

export type ClassicBossSkillId = Exclude<BossSkillId, keyof typeof CLASSIC_BOSS_SKILL>;

export function classicBossSkill(skill: BossSkillId): ClassicBossSkillId {
  return (CLASSIC_BOSS_SKILL as Partial<Record<BossSkillId, ClassicBossSkillId>>)[skill] ?? (skill as ClassicBossSkillId);
}

const BOSS_ULTIMATE: Record<BossArchetypeId, BossUltimateId> = {
  spectral_lich: 'deathKnell',
  magma_demon: 'meteorVolcano',
  crimson_juggernaut: 'titanFall',
  shadow_monarch: 'ariseLegion',
  curse_king: 'malevolentShrine',
  six_eyed_swordsman: 'moonbowCascade',
  ant_emperor: 'swarmApocalypse',
  storm_dragon: 'boroBreath',
};

/** Which boss owns a normal attack (the attack VFX borrow the boss's colors and acting). */
export function bossOfSkill(skill: BossSkillId): BossArchetypeId {
  for (const id of DEFAULT_BOSS_ORDER) {
    if (BOSS_SKILL_MAP[id].includes(skill)) return id;
  }
  return 'spectral_lich';
}

/** The five normal moves of one boss, in the order a fight cycles them. */
export function bossSkillsFor(boss: BossArchetypeId): readonly BossSkillId[] {
  return BOSS_SKILL_MAP[boss] ?? BOSS_SKILL_MAP.spectral_lich;
}

export function bossUltimateFor(boss: BossArchetypeId): BossUltimateId {
  return BOSS_ULTIMATE[boss] ?? 'deathKnell';
}

/** One normal boss attack, with the keyboard closed and open. */
export const BOSS_ATTACK_MS = 950;
export const BOSS_ATTACK_KEYBOARD_MS = 650;
/** A boss ultimate takes longer than a normal counter: power-up, four blows, then the boss gloats. */
export const BOSS_ULTIMATE_MS = 2100;
export const BOSS_ULTIMATE_KEYBOARD_MS = 1600;
export const BOSS_ULTIMATE_HITS: readonly number[] = [0.5, 0.6, 0.7, 0.82];
/** Normal boss attacks: the three blows land at these points of the exchange. */
export const BOSS_ATTACK_HITS: readonly number[] = [0.39, 0.52, 0.65];
/** Each move keeps three blows but its own rhythm: a slow heavy smash, a fast flurry, or two cuts and a finisher. */
const BOSS_HIT_RHYTHM = {
  heavy: [0.44, 0.58, 0.7],
  flurry: [0.4, 0.47, 0.54],
  twin: [0.36, 0.44, 0.64],
} as const;
const BOSS_SKILL_RHYTHM: Partial<Record<BossSkillId, keyof typeof BOSS_HIT_RHYTHM>> = {
  shieldRam: 'heavy',
  runeGauntletSmash: 'heavy',
  volcanicEruption: 'heavy',
  royalRoar: 'heavy',
  rulerAuthority: 'heavy',
  clawFrenzy: 'flurry',
  crescentFlurry: 'flurry',
  antRush: 'flurry',
  dismantleGrid: 'flurry',
  dragonThunder: 'flurry',
  curseCleave: 'twin',
  moonCrescent: 'twin',
  moonDragonTail: 'twin',
  shadowExchange: 'twin',
  magmaClaw: 'twin',
  flameArrow: 'twin',
  graspHeart: 'heavy',
  magmaKick: 'heavy',
  quakeStomp: 'heavy',
  hardenCounter: 'twin',
  meigoHound: 'twin',
  twinFangs: 'flurry',
  fourArmRush: 'flurry',
  catastropheMoon: 'flurry',
  drawSlash: 'twin',
  venomClaw: 'twin',
  clubSweep: 'heavy',
};
export function bossAttackHits(skill?: BossSkillId): readonly number[] {
  const rhythm = skill ? BOSS_SKILL_RHYTHM[skill] : undefined;
  return rhythm ? BOSS_HIT_RHYTHM[rhythm] : BOSS_ATTACK_HITS;
}

const RANGED_BOSS_SKILLS: ReadonlySet<BossSkillId> = new Set<BossSkillId>([
  'azurePhantomBolt',
  'necroticNova',
  'infernoManeRoar',
  'crimsonOverdrive',
  'shadowLegion',
  'moonCrescent',
  'dragonThunder',
  'rulerAuthority',
  'dismantleGrid',
  'flameArrow',
  'moonDragonTail',
  'royalRoar',
  'dragonTwister',
  'summonUndead',
  'quakeStomp',
  'shadowClaws',
  'spiderWeb',
  'catastropheMoon',
  'shockWave',
  'boroBlast',
]);

function normalizeIndex(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.abs(Math.trunc(index));
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function easeOutCubic(t: number): number {
  const clamped = clamp01(t);
  return 1 - (1 - clamped) ** 3;
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function computeHeroForm(streak: number, totalWords: number): HeroForm {
  if (!Number.isFinite(totalWords) || totalWords <= 0 || !Number.isFinite(streak) || streak <= 0) {
    return 0;
  }
  return formForStreak(streak);
}

export function getUnlockedHeroSkills(form: HeroForm): readonly HeroSkillId[] {
  return HERO_SKILL_POOLS[form];
}

export function selectHeroSkill(
  form: HeroForm,
  attackIndex: number,
  opts?: {
    isStageClear?: boolean;
    isOverclock?: boolean;
    isFinalBoss?: boolean;
    /** Previous non-ulti skills, newest last: the pick avoids repeating the last 2. */
    recent?: readonly HeroSkillId[];
  },
): HeroSkillId {
  if (opts?.isFinalBoss && opts?.isStageClear) {
    return form === 4 ? 'meteorStorm' : form === 3 ? 'crescentWave' : 'xCrossFinish';
  }
  if (opts?.isStageClear) {
    return HERO_STAGE_CLEAR_SKILLS[form];
  }
  const normalized = normalizeIndex(attackIndex);
  const pool = getUnlockedHeroSkills(form);
  const banned = new Set((opts?.recent ?? []).slice(-2));
  const start = opts?.isOverclock && form >= 1 && normalized % 2 === 0 ? 0 : normalized;
  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[(start + i) % pool.length];
    if (!banned.has(candidate)) return candidate;
  }
  return pool[start % pool.length];
}

export function buildHeroSkillSpec(params: {
  form: HeroForm;
  skillId: HeroSkillId;
  streak: number;
  warriorId?: WarriorArchetypeId;
  isStageClear?: boolean;
  /** Varies the combo route; defaults to a hash of skill + streak. */
  seed?: number;
}): HeroSkillSpec {
  const { form, skillId, streak, warriorId, isStageClear = false } = params;
  const safeStreak = Number.isFinite(streak) ? Math.max(0, Math.trunc(streak)) : 0;
  // Ulti only on stage clear (and the promotion send-off), never on every legendary hit.
  const isUlti = isStageClear;
  const combo = buildComboScript({
    form,
    skillId,
    warriorId,
    isStageClear,
    seed: params.seed ?? (hashString(skillId) ^ Math.imul(safeStreak + 1, 2654435761) ^ (form * 7919)),
  });
  const hitCount = combo.totalHits;

  const warrior = getWarriorDef(warriorId);
  const own = heroPaletteFor(warriorId, form);
  const colors: readonly [string, string, string] = warriorId
    ? [own?.[1] ?? warrior.primaryColor, warrior.secondaryColor, own?.[2] ?? warrior.glowColor]
    : form >= 3
      ? ['#ef4444', '#a855f7', '#ffffff']
      : form === 2
        ? ['#f97316', '#facc15', '#fef08a']
        : form === 1
          ? ['#22d3ee', '#3b82f6', '#e0f2fe']
          : ['#38bdf8', '#fbbf24', '#ffffff'];

  return {
    id: skillId,
    motion: HERO_SKILL_MOTION[skillId],
    ultiId: isUlti && warriorId ? WARRIOR_ULTI[warriorId] : undefined,
    hitCount,
    paletteTier: form,
    isUlti,
    colors,
    warriorId,
    combo,
  };
}

/**
 * The answer that reaches a streak milestone: instead of the new warrior's normal attack, the outgoing
 * warrior fires its own ultimate (longest combo of its form + its signature ulti overlay) as a send-off.
 */
export function buildPromotionUltiSpec(params: {
  fromForm: HeroForm;
  fromWarriorId?: WarriorArchetypeId;
  streak: number;
  isFinalBoss?: boolean;
}): HeroSkillSpec {
  const skillId = selectHeroSkill(params.fromForm, 0, { isStageClear: true, isFinalBoss: params.isFinalBoss });
  const spec = buildHeroSkillSpec({
    form: params.fromForm,
    skillId,
    streak: params.streak,
    warriorId: params.fromWarriorId,
    isStageClear: true,
  });
  return {
    ...spec,
    isUlti: true,
    ultiId: params.fromWarriorId ? WARRIOR_ULTI[params.fromWarriorId] : spec.ultiId,
    promotion: true,
  };
}

/** How long the hero's exchange plays on screen (ultimates and farewell ultimates get the long timing). */
/** Longest an ultimate exchange may become once a school's tempo slows it (the old cap, kept for Simple's tests). */
export const ULTI_EXCHANGE_MAX_MS = 4800;

/**
 * How a battle mode paces the hero's exchanges. Every pose, blow and effect start is a fraction of the exchange, so a
 * longer exchange plays each technique slower and spreads the effects out instead of stacking them in a few frames.
 */
export interface ExchangePacing {
  /** Stretch of an ordinary combo. */
  combo: number;
  /** Stretch of an ultimate (milestone farewell or boss stage clear). */
  ulti: number;
  /** Longest an ultimate may become, ms; Infinity lets every ultimate take the time it needs. */
  ultiMaxMs: number;
  /** An ultimate that floors the boss holds the next word until the boss has lain down and stood back up. */
  bossGetUp: boolean;
  /** The hero turns its back after an ultimate only on the lesson's last word; the others skip that pose and its time. */
  turnAwayOnlyLast: boolean;
}

export const DEFAULT_PACING: ExchangePacing = { combo: 1, ulti: 1, ultiMaxMs: ULTI_EXCHANGE_MAX_MS, bossGetUp: false, turnAwayOnlyLast: false };

/** Share of an ultimate exchange spent gathering power before the dash. */
export const ULTI_CHARGE = 0.1;
/** Share of an ultimate exchange spent on the closing pose: the hero turned away while the title shatters. */
export const ULTI_POSE = 0.3;

/**
 * Share of an ultimate exchange after its last blow. The full closing pose turns the hero's back; without it (every
 * ultimate but the last word's, when the mode asks) a short tail is left, longer when a boss falls and shatters.
 */
export function ultiPoseShare(turnAway: boolean, isStageClear: boolean): number {
  return turnAway ? ULTI_POSE : isStageClear ? 0.18 : 0.1;
}

/** One phase of an ultimate: where in the combo (0..1) it starts, how long it must play and when its blow is spent, ms. */
export interface UltiEffectSpan { at: number; lenMs: number; spentMs: number }

/**
 * Time an ultimate keeps for the boss after its very last blow: a cleared boss falls and comes apart on screen, any
 * other is seen going down before the exchange hands over.
 */
export const ultiFallMs = (isStageClear: boolean): number => (isStageClear ? DEFEAT_FALL_MS + DEFEAT_MS : 380);

export interface HeroExchangeParams {
  combo: ComboScript;
  keyboardOpen: boolean;
  isUlti: boolean;
  /** The attacker: its school's tempo slows the exchange so each technique reads. */
  warriorId?: string | null;
  pacing?: ExchangePacing;
  /** An ultimate ends on the turned-away pose (default); false drops that pose and its time (see ultiPoseShare). */
  turnAway?: boolean;
  isStageClear?: boolean;
  /** Shortest ultimate that still plays all of the hero's effects (see ulti-tail.ts); never cut by the cap or the pose. */
  effectsFloor?: (comboShare: number, finisherStart: number) => number;
  effectSpans?: (finisherStart: number) => UltiEffectSpan[];
  /** Where each phase of the ultimate starts in the combo and how long it must play (ulti-tail.ts). */
  /** On-screen speed of the exchange (rhythm bonus < 1 shortens it); an ultimate never goes below its effects' floor. */
  speed?: number;
}

export interface HeroExchangeTiming {
  totalMs: number;
  /**
   * An ultimate whose stretch is applied to the blows only: the length of its five parts, ms, in order: wind-up, run in
   * to the boss, blows, run back, closing pose. Undefined when the exchange is simply played at one pace.
   */
  segmentsMs?: readonly [number, number, number, number, number];
  /** Engine progress (0..1) at the end of each of the parts above, with 0 in front: six values. */
  knots?: readonly number[];
}

/** Real ms the combo spans (0..1 of the combo's own progress): everything between the wind-up and the closing pose. */
export function comboSpanMs(t: HeroExchangeTiming, fallbackMs: number): number {
  return t.segmentsMs ? t.segmentsMs[1] + t.segmentsMs[2] + t.segmentsMs[3] : fallbackMs;
}

/**
 * How long the hero's exchange plays and how it splits. An ultimate's stretch (Cinematic) slows the blows only: the
 * wind-up, the run in to the boss, the run back and the closing pose keep the time they have at normal pacing.
 */
export function heroExchangeTiming(params: HeroExchangeParams): HeroExchangeTiming {
  const timing = effectsTiming(params);
  if (!params.isUlti || !params.effectSpans) return timing;
  // The boss only goes down once the whole ultimate is spent, so the closing pose lasts until it has.
  const missing = Math.round(ultiReleaseMs(timing, params, params.effectSpans) + ultiFallMs(!!params.isStageClear) - timing.totalMs);
  if (missing <= 0) return timing;
  const { knots, segmentsMs } = timing.segmentsMs && timing.knots ? { knots: timing.knots, segmentsMs: timing.segmentsMs } : evenParts(params, timing.totalMs);
  const [charge, approach, strike, retreat, pose] = segmentsMs;
  return { totalMs: timing.totalMs + missing, segmentsMs: [charge, approach, strike, retreat, pose + missing], knots };
}

/** The five parts of an ultimate played at one pace. */
function evenParts(params: HeroExchangeParams, totalMs: number): Required<Pick<HeroExchangeTiming, 'segmentsMs' | 'knots'>> {
  const knots = ultiKnots(params);
  return { knots, segmentsMs: [1, 2, 3, 4, 5].map((i) => (knots[i] - knots[i - 1]) * totalMs) as unknown as [number, number, number, number, number] };
}

function ultiKnots(params: HeroExchangeParams): readonly number[] {
  const tl = buildComboTimeline(params.combo);
  const poseShare = ultiPoseShare(params.turnAway !== false, !!params.isStageClear);
  const comboShare = 1 - ULTI_CHARGE - poseShare;
  return [0, ULTI_CHARGE, ULTI_CHARGE + tl.approachEnd * comboShare, ULTI_CHARGE + tl.strikeEnd * comboShare, 1 - poseShare, 1];
}

/** When, ms into the exchange, the last blow of an ultimate is spent and the boss may fall. */
export function ultiReleaseMs(
  timing: HeroExchangeTiming,
  params: Pick<HeroExchangeParams, 'combo' | 'turnAway' | 'isStageClear'>,
  effectSpans: (finisherStart: number) => UltiEffectSpan[],
): number {
  const tl = buildComboTimeline(params.combo);
  const comboShare = 1 - ULTI_CHARGE - ultiPoseShare(params.turnAway !== false, !!params.isStageClear);
  const at = (combo: number) => ultiElapsedAt(ULTI_CHARGE + combo * comboShare, timing);
  return Math.max(at(tl.hitAt.at(-1) ?? 1), ...effectSpans(tl.beats.at(-1)?.start ?? 0.5).map((s) => at(s.at) + s.spentMs));
}

/** The exchange's length and split before any time is kept for the boss's fall. */
function effectsTiming(params: HeroExchangeParams): HeroExchangeTiming {
  const pacing = params.pacing ?? DEFAULT_PACING;
  const beamTrips = params.combo.beats.filter((_, i, beats) => travelsToBeam(beats, i)).length;
  const base = meleeDurationMs({ isUlti: params.isUlti, keyboardOpen: params.keyboardOpen, beats: Math.round(comboWeight(params.combo)) }) + beamTrips * BEAM_TRAVEL_MS;
  // The combo keeps its length: without the closing pose the exchange is the shorter by that pose's share.
  const poseCut = params.isUlti && params.turnAway === false
    ? (1 - ULTI_CHARGE - ULTI_POSE) / (1 - ULTI_CHARGE - ultiPoseShare(false, Boolean(params.isStageClear)))
    : 1;
  const tempo = heroTempo(params.warriorId);
  const slowed = Math.round(base * tempo * (params.isUlti ? pacing.ulti * poseCut : pacing.combo));
  const speed = params.speed ?? 1;
  if (!params.isUlti) return { totalMs: Math.round(slowed * speed) };
  const poseShare = ultiPoseShare(params.turnAway !== false, !!params.isStageClear);
  const comboShare = 1 - ULTI_CHARGE - poseShare;
  // The mode's cap on an ultimate (never below the ultimate's own base length)...
  const capped = Math.min(slowed, Math.max(base, pacing.ultiMaxMs));
  const plain = Math.round(base * tempo * poseCut);
  const tl = buildComboTimeline(params.combo);
  const finisherStart = tl.beats.at(-1)?.start ?? 0.5;
  const floorMs = params.effectsFloor ? params.effectsFloor(comboShare, finisherStart) : 0;
  if (capped <= plain) {
    // No stretch: one pace throughout, as before.
    return { totalMs: Math.max(Math.round(capped * speed), floorMs) };
  }
  // ...with every part but the blows at its length at normal pacing: only the blows take the stretch.
  const plainCombo = plain * comboShare;
  const parts = {
    charge: ULTI_CHARGE * plain * speed,
    approach: tl.approachEnd * plainCombo * speed,
    retreat: (1 - tl.strikeEnd) * plainCombo * speed,
    pose: poseShare * plain * speed,
  };
  const fixed = parts.charge + parts.approach + parts.retreat + parts.pose;
  // The blows get what they had in the stretched exchange.
  let strike = (tl.strikeEnd - tl.approachEnd) * capped * comboShare * speed;
  // ...and the exchange never ends before an effect does (the effects canvas is cleared when it ends): what the
  // effects still need after the blows goes onto the closing pose (the hero standing), never onto the run in or back.
  const spans = params.effectSpans?.(finisherStart);
  if (spans) {
    const at = (f: number) => parts.charge + (f <= tl.approachEnd
      ? (f / tl.approachEnd) * parts.approach
      : f <= tl.strikeEnd
        ? parts.approach + ((f - tl.approachEnd) / (tl.strikeEnd - tl.approachEnd)) * strike
        : parts.approach + strike + ((f - tl.strikeEnd) / (1 - tl.strikeEnd)) * parts.retreat);
    const lastEnd = Math.max(0, ...spans.map((s) => at(s.at) + s.lenMs));
    parts.pose += Math.max(0, lastEnd - (fixed + strike));
  } else if (floorMs > fixed + strike) {
    parts.pose += floorMs - (fixed + strike);
  }
  const knots = ultiKnots(params);
  return {
    totalMs: Math.round(parts.charge + parts.approach + strike + parts.retreat + parts.pose),
    segmentsMs: [parts.charge, parts.approach, strike, parts.retreat, parts.pose].map(Math.round) as unknown as [number, number, number, number, number],
    knots,
  };
}

export function heroExchangeDurationMs(params: HeroExchangeParams): number {
  return heroExchangeTiming(params).totalMs;
}

/**
 * Where an ultimate is (0..1, the engine's progress) `elapsedMs` into an exchange of this timing. With a split
 * timing each part runs at its own pace (linear between the knots); otherwise progress is simply elapsed / total.
 */
export function ultiProgressAt(elapsedMs: number, timing: HeroExchangeTiming): number {
  const { totalMs, segmentsMs, knots } = timing;
  if (!(totalMs > 0)) return 1;
  const e = Math.max(0, elapsedMs);
  if (!segmentsMs || !knots) return Math.min(1, e / totalMs);
  let from = 0;
  for (let i = 0; i < segmentsMs.length; i++) {
    const len = segmentsMs[i];
    if (e < from + len || i === segmentsMs.length - 1) {
      return len > 0 ? Math.min(1, knots[i] + ((knots[i + 1] - knots[i]) * (e - from)) / len) : knots[i + 1];
    }
    from += len;
  }
  return 1;
}

/** The inverse of ultiProgressAt: how far into the exchange, ms, it reaches this progress. */
export function ultiElapsedAt(progress: number, { totalMs, segmentsMs, knots }: HeroExchangeTiming): number {
  if (!segmentsMs || !knots) return clamp01(progress) * totalMs;
  let from = 0;
  for (let i = 0; i < segmentsMs.length; i++) {
    if (progress <= knots[i + 1]) return from + (segmentsMs[i] * (progress - knots[i])) / (knots[i + 1] - knots[i]);
    from += segmentsMs[i];
  }
  return totalMs;
}

/** Keep the current word through the boss exit and warrior reveal. */
export function heroSequenceDurationMs(params: {
  combo: ComboScript;
  keyboardOpen: boolean;
  isUlti: boolean;
  isStageClear: boolean;
  isPromoting: boolean;
  /** Length of the transformation scene when promoting (heroTransformMsFor of the new star). */
  transformMs?: number;
  warriorId?: string | null;
  /** On-screen speed of the combo itself (rhythm bonus); the stage-clear and transform pauses keep their length. */
  speed?: number;
  pacing?: ExchangePacing;
  /** See heroExchangeDurationMs: false when this ultimate skips the turned-away pose. */
  turnAway?: boolean;
  effectsFloor?: (comboShare: number, finisherStart: number) => number;
  effectSpans?: (finisherStart: number) => UltiEffectSpan[];
  /** An ultimate that leaves the boss on the floor: with `pacing.bossGetUp` the word waits until it is up again. */
  bossGetUpMs?: number;
}): number {
  // Same tail as exchange-skip's heroSequenceTailMs (kept inline: that module imports this one).
  return heroExchangeDurationMs(params)
    + (params.isStageClear ? STAGE_CLEAR_PAUSE_MS : 0)
    + (params.isPromoting ? params.transformMs ?? HERO_TRANSFORM_MS : 0) + 200
    + (params.pacing?.bossGetUp && params.isUlti && !params.isStageClear ? params.bossGetUpMs ?? 0 : 0);
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Small deterministic PRNG so the same answer replays the same combo. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Hit-effect families shared by the Canvas renderer; a warrior's name, move route and palette define its attack.
 */
export type TechniqueFx =
  | 'tide'
  | 'bubble'
  | 'gale'
  | 'fang'
  | 'shadow'
  | 'crescent'
  | 'flame'
  | 'stone'
  | 'shock'
  | 'frost'
  | 'prism'
  | 'radiant'
  | 'leaf'
  | 'bolt'
  | 'void'
  | 'feather'
  | 'smoke'
  | 'chakra'
  | 'rune'
  | 'sparkle'
  | 'soul'
  | 'gold'
  | 'petal'
  | 'card'
  | 'chain'
  | 'howl'
  | 'laser'
  | 'note'
  | 'ink'
  | 'scale'
  | 'clock'
  | 'inferno'
  | 'blood'
  | 'vine'
  | 'steam'
  | 'page'
  | 'spirit'
  | 'static'
  | 'mortar'
  | 'chitin'
  | 'dream'
  | 'saw'
  | 'impact'
  | 'wildfire'
  | 'circuit'
  | 'hunt'
  | 'harvest';

export interface TechniqueDef {
  move: HeroMove;
  /** Callout shown over the boss when the beat lands. */
  name: string;
  fx: TechniqueFx;
}

export interface WarriorKit {
  techniques: readonly TechniqueDef[];
  /** Effect the warrior's own finisher bursts with. */
  finisherFx: TechniqueFx;
}

const T = (move: HeroMove, name: string, fx: TechniqueFx): TechniqueDef => ({ move, name, fx });

/**
 * Each warrior's personal move list: 6 named techniques (always a launcher, a landing move and 2+ air moves so
 * the juggle routes work). Technique names and move sets are unique across the whole roster.
 */
const BASE_WARRIOR_KITS = {
  azure_blade: {
    finisherFx: 'tide',
    techniques: [
      T('slashFlat', 'SONG LƯU TRẢM!', 'tide'),
      T('rushJab', 'BỌT NƯỚC LIÊN KÍCH!', 'bubble'),
      T('drillSpin', 'XOÁY LỐC LAM NGỌC!', 'tide'),
      T('launcher', 'THỦY LONG THĂNG!', 'tide'),
      T('aerialRave', 'HẢI TRIỀU LOẠN VŨ!', 'tide'),
      T('diveSlam', 'HẢI KHIẾU GIÁNG!', 'tide'),
    ],
  },
  crimson_moon: {
    finisherFx: 'fang',
    techniques: [
      T('slashDown', 'HUYẾT NGUYỆT TRẢM!', 'fang'),
      T('slashFlat', 'HƯ ẢNH HOÀNH TRẢM!', 'crescent'),
      T('spinSlash', 'HẮC LUÂN TOÀN!', 'shadow'),
      T('roundKick', 'MA ẢNH CƯỚC!', 'shadow'),
      T('uppercut', 'NGUYỆT THỰC THƯỢNG TRẢM!', 'fang'),
      T('heelDrop', 'HẮC THIÊN CƯỚC!', 'shadow'),
    ],
  },
  flame_brawler: {
    finisherFx: 'flame',
    techniques: [
      T('rushJab', 'HỎA QUYỀN LIÊN ĐẢ!', 'flame'),
      T('thrust', 'XÍCH VIÊM TRỰC QUYỀN!', 'flame'),
      T('roundKick', 'VIÊM LONG CƯỚC!', 'flame'),
      T('quakeStomp', 'HỎA SƠN ĐỊA CHẤN!', 'flame'),
      T('aerialRave', 'HỎA ĐIỂU LOẠN VŨ!', 'flame'),
      T('heelDrop', 'THIÊN HỎA CƯỚC!', 'flame'),
    ],
  },
  steel_vanguard: {
    finisherFx: 'stone',
    techniques: [
      T('slashDown', 'THIẾT SƠN TRẢM!', 'stone'),
      T('slashFlat', 'BÁT PHƯƠNG HOÀNH TRẢM!', 'shock'),
      T('thrust', 'THIẾT THƯƠNG ĐỘT!', 'shock'),
      T('spinSlash', 'CƯƠNG PHONG TOÀN!', 'shock'),
      T('quakeStomp', 'THIẾT GIÁP ĐỊA CHẤN!', 'stone'),
      T('diveSlam', 'ĐẠI KIẾM GIÁNG THIÊN!', 'stone'),
    ],
  },
  lunar_samurai: {
    finisherFx: 'crescent',
    techniques: [
      T('phantomDash', 'NGUYỆT ẢNH BẠT ĐAO!', 'crescent'),
      T('slashUp', 'THĂNG NGUYỆT TRẢM!', 'crescent'),
      T('slashFlat', 'BĂNG NGUYỆT HOÀNH!', 'frost'),
      T('launcher', 'BÁN NGUYỆT THĂNG LONG!', 'crescent'),
      T('aerialRave', 'TUYẾT NGUYỆT LOẠN VŨ!', 'frost'),
      T('diveSlam', 'VẪN NGUYỆT GIÁNG!', 'crescent'),
    ],
  },
  solar_flux: {
    finisherFx: 'prism',
    techniques: [
      T('thrust', 'NGŨ SẮC XẠ KÍCH!', 'prism'),
      T('rushJab', 'KIM QUANG LIÊN XẠ!', 'radiant'),
      T('drillSpin', 'LĂNG KÍNH TOÀN!', 'prism'),
      T('launcher', 'THÁI DƯƠNG THĂNG!', 'radiant'),
      T('aerialRave', 'THẤT SẮC KHÔNG VŨ!', 'prism'),
      T('heelDrop', 'NHẬT LUÂN CƯỚC!', 'radiant'),
    ],
  },
  emerald_saber: {
    finisherFx: 'leaf',
    techniques: [
      T('slashDown', 'LỤC QUANG ĐOẠN!', 'leaf'),
      T('slashUp', 'THĂNG DIỆP TRẢM!', 'leaf'),
      T('spinSlash', 'PHONG DIỆP TOÀN!', 'leaf'),
      T('launcher', 'LỤC LONG THĂNG!', 'leaf'),
      T('aerialRave', 'LỤC ẢNH LOẠN VŨ!', 'leaf'),
      T('diveSlam', 'ĐOẠN NHẠC GIÁNG!', 'leaf'),
    ],
  },
  thunder_ronin: {
    finisherFx: 'bolt',
    techniques: [
      T('phantomDash', 'LÔI QUANG BẠT ĐAO!', 'bolt'),
      T('slashFlat', 'THIÊN LÔI HOÀNH!', 'bolt'),
      T('slashDown', 'LÔI ĐÌNH TRẢM!', 'bolt'),
      T('spinSlash', 'LÔI LUÂN TOÀN!', 'bolt'),
      T('uppercut', 'LÔI LONG THƯỢNG!', 'bolt'),
      T('heelDrop', 'LÔI THẦN CƯỚC!', 'bolt'),
    ],
  },
  void_reaper: {
    finisherFx: 'void',
    techniques: [
      T('spinSlash', 'HƯ KHÔNG LUÂN!', 'void'),
      T('slashUp', 'TỬ THẦN THĂNG!', 'void'),
      T('drillSpin', 'HẮC ĐỘNG KHOAN!', 'void'),
      T('launcher', 'MINH PHỦ THĂNG!', 'void'),
      T('aerialRave', 'U LINH LOẠN VŨ!', 'void'),
      T('diveSlam', 'DIỆT THẾ GIÁNG!', 'void'),
    ],
  },
  aurora_valkyrie: {
    finisherFx: 'feather',
    techniques: [
      T('thrust', 'THÁNH THƯƠNG ĐỘT!', 'feather'),
      T('rushJab', 'THIÊN VŨ LIÊN THƯƠNG!', 'feather'),
      T('drillSpin', 'CỰC QUANG KHOAN!', 'feather'),
      T('spinSlash', 'VŨ DỰC TOÀN!', 'feather'),
      T('uppercut', 'THIÊN SỨ THƯỢNG KÍCH!', 'feather'),
      T('heelDrop', 'THẦN PHẠT GIÁNG!', 'feather'),
    ],
  },
  spiral_ninja: {
    finisherFx: 'chakra',
    techniques: [
      T('cloneRush', 'ẢNH PHÂN THÂN LOẠN ĐẢ!', 'smoke'),
      T('rushJab', 'KHỔ VÔ LIÊN KÍCH!', 'smoke'),
      T('slashUp', 'THĂNG PHONG KHỔ VÔ!', 'chakra'),
      T('spiralOrb', 'PHONG XOÁY CẦU!', 'chakra'),
      T('aerialRave', 'NHẪN PHONG LOẠN VŨ!', 'chakra'),
      T('heelDrop', 'TOÀN PHONG CƯỚC!', 'smoke'),
    ],
  },
  ki_master: {
    finisherFx: 'radiant',
    techniques: [
      T('kiBeam', 'KHÍ CÔNG BA!', 'radiant'),
      T('rushJab', 'BÁCH LIỆT QUYỀN!', 'shock'),
      T('roundKick', 'THẦN LONG CƯỚC!', 'shock'),
      T('uppercut', 'KIM CANG THĂNG LONG QUYỀN!', 'radiant'),
      T('aerialRave', 'THIÊN KHÔNG LIÊN ĐẢ!', 'radiant'),
      T('diveSlam', 'THIÊN GIÁNG QUYỀN!', 'shock'),
    ],
  },
  water_breather: {
    finisherFx: 'bubble',
    techniques: [
      T('flowingDance', 'LƯU LƯU VŨ!', 'tide'),
      T('slashFlat', 'THỦY DIỆN TRẢM!', 'bubble'),
      T('slashUp', 'THỦY XA!', 'tide'),
      T('phantomDash', 'TĨNH THỦY NHẤT THIỂM!', 'tide'),
      T('launcher', 'BỘC LƯU THĂNG!', 'bubble'),
      T('diveSlam', 'THÁC ĐỔ GIÁNG!', 'bubble'),
    ],
  },
  three_sword: {
    finisherFx: 'gale',
    techniques: [
      T('slashFlat', 'TAM ĐAO HOÀNH TRẢM!', 'gale'),
      T('thrust', 'TAM ĐAO ĐỘT KÍCH!', 'gale'),
      T('spinSlash', 'PHONG MA TOÀN!', 'gale'),
      T('tripleTornado', 'TAM KIẾM LONG QUYỂN!', 'gale'),
      T('aerialRave', 'LỤC ĐẠO KHÔNG TRẢM!', 'gale'),
      T('diveSlam', 'HỔ GIÁNG TAM ĐAO!', 'gale'),
    ],
  },
  sky_scout: {
    finisherFx: 'smoke',
    techniques: [
      T('grappleSpin', 'PHI CÂU TOÀN TRẢM!', 'feather'),
      T('slashFlat', 'SONG ĐAO PHI TRẢM!', 'feather'),
      T('slashUp', 'PHI DỰC THĂNG TRẢM!', 'feather'),
      T('launcher', 'CƠ ĐỘNG THĂNG KÍCH!', 'feather'),
      T('aerialRave', 'BÃO KIẾM KHÔNG TRUNG!', 'feather'),
      T('diveSlam', 'ĐOẠT MỆNH GIÁNG TRẢM!', 'feather'),
    ],
  },
  infinity_sorcerer: {
    finisherFx: 'rune',
    techniques: [
      T('hollowOrb', 'TỬ CẦU HƯ THỨC!', 'void'),
      T('thrust', 'XÍCH THỨC CHƯỞNG!', 'rune'),
      T('rushJab', 'LAM THỨC LIÊN CHƯỞNG!', 'rune'),
      T('uppercut', 'VÔ HẠN THƯỢNG CHƯỞNG!', 'void'),
      T('aerialRave', 'VÔ HẠN LOẠN VŨ!', 'rune'),
      T('heelDrop', 'HƯ KHÔNG GIÁNG CƯỚC!', 'rune'),
    ],
  },
  steel_alchemist: {
    finisherFx: 'stone',
    techniques: [
      T('earthSpikes', 'LUYỆN THÀNH THẠCH THƯƠNG!', 'stone'),
      T('slashDown', 'THIẾT THỦ TRẢM!', 'rune'),
      T('thrust', 'THIẾT THỦ ĐỘT!', 'stone'),
      T('roundKick', 'THẠCH CƯỚC!', 'stone'),
      T('spinSlash', 'TRẬN ĐỒ TOÀN!', 'rune'),
      T('diveSlam', 'GIẢ KIM GIÁNG!', 'rune'),
    ],
  },
  moon_sailor: {
    finisherFx: 'sparkle',
    techniques: [
      T('tiaraDisc', 'NGUYỆT MIỆN PHI LUÂN!', 'sparkle'),
      T('thrust', 'NGUYỆT TRƯỢNG XẠ!', 'sparkle'),
      T('slashUp', 'TINH QUANG THĂNG!', 'sparkle'),
      T('uppercut', 'ÁI TÂM THĂNG THIÊN!', 'sparkle'),
      T('aerialRave', 'TINH VÂN KHÔNG VŨ!', 'sparkle'),
      T('heelDrop', 'NGUYỆT QUANG GIÁNG CƯỚC!', 'sparkle'),
    ],
  },
  // Flame-breathing swordsman: numbered forms, every cut on fire.
  flame_pillar: {
    finisherFx: 'flame',
    techniques: [
      T('phantomDash', 'NHẤT THỨC: BẤT TRI HỎA!', 'flame'),
      T('slashUp', 'NHỊ THỨC: THĂNG VIÊM THIÊN!', 'flame'),
      T('slashDown', 'TAM THỨC: KHÍ VIÊM VẠN TƯỢNG!', 'flame'),
      T('spinSlash', 'TỨ THỨC: THỊNH VIÊM UYỂN TOÀN!', 'flame'),
      T('flameTiger', 'NGŨ THỨC: VIÊM HỔ!', 'flame'),
      T('diveSlam', 'CỬU THỨC: LUYỆN NGỤC!', 'flame'),
    ],
  },
  // Assassin kid: claw hands and lightning speed.
  godspeed_kid: {
    finisherFx: 'bolt',
    techniques: [
      T('godspeedBlink', 'THẦN TỐC: TẬT PHONG TẤN LÔI!', 'bolt'),
      T('rushJab', 'LÔI CHƯỞNG LIÊN KÍCH!', 'bolt'),
      T('thrust', 'THIẾT TRẢO ĐỘT TÂM!', 'bolt'),
      T('uppercut', 'LÔI QUANG THĂNG TRẢO!', 'shock'),
      T('roundKick', 'LÔI ẢNH CƯỚC!', 'bolt'),
      T('heelDrop', 'THIÊN LÔI GIÁNG CƯỚC!', 'shock'),
    ],
  },
  // Avenger with a straight blade, a red eye and lightning in the palm.
  storm_avenger: {
    finisherFx: 'shadow',
    techniques: [
      T('chidoriLance', 'THIÊN ĐIỂU LÔI THIỂM!', 'bolt'),
      T('slashFlat', 'ẢNH ĐAO HOÀNH TRẢM!', 'shadow'),
      T('slashUp', 'LÔI ĐAO THĂNG!', 'bolt'),
      T('launcher', 'SƯ TỬ LIÊN THĂNG!', 'shadow'),
      T('aerialRave', 'XÍCH NHÃN LOẠN VŨ!', 'shadow'),
      T('heelDrop', 'HẮC VIÊM GIÁNG CƯỚC!', 'void'),
    ],
  },
  // Bald hero in a cape: every move is "normal", which is the joke.
  caped_puncher: {
    finisherFx: 'shock',
    techniques: [
      T('seriousPunch', 'NGHIÊM TÚC NHẤT QUYỀN!', 'shock'),
      T('rushJab', 'LIÊN HOÀN QUYỀN BÌNH THƯỜNG!', 'gale'),
      T('thrust', 'NHẤT QUYỀN BÌNH THƯỜNG!', 'radiant'),
      T('roundKick', 'CƯỚC BÌNH THƯỜNG!', 'gale'),
      T('aerialRave', 'KHÔNG TRUNG LIÊN QUYỀN!', 'shock'),
      T('diveSlam', 'NGHIÊM TÚC GIÁNG QUYỀN!', 'radiant'),
    ],
  },
  // Half-cold half-hot: ice from one hand, fire from the other.
  frost_flame: {
    finisherFx: 'frost',
    techniques: [
      T('glacierWall', 'BĂNG SƠN TRÙNG LẬP!', 'frost'),
      T('thrust', 'HÀN BĂNG CHƯỞNG!', 'frost'),
      T('roundKick', 'BĂNG TINH CƯỚC!', 'frost'),
      T('uppercut', 'XÍCH VIÊM THĂNG CHƯỞNG!', 'flame'),
      T('spinSlash', 'BĂNG HỎA TOÀN VŨ!', 'frost'),
      T('heelDrop', 'BĂNG HÀ GIÁNG CƯỚC!', 'frost'),
    ],
  },
  // Armored star-knight: punches as fast as falling meteors.
  pegasus_knight: {
    finisherFx: 'sparkle',
    techniques: [
      T('meteorFist', 'THIÊN MÃ LƯU TINH QUYỀN!', 'sparkle'),
      T('rushJab', 'THẤT TINH LIÊN QUYỀN!', 'prism'),
      T('drillSpin', 'THIÊN MÃ TUỆ TINH!', 'sparkle'),
      T('uppercut', 'THIÊN MÃ THĂNG TOÀN!', 'gale'),
      T('roundKick', 'THIÊN MÃ DỰC CƯỚC!', 'feather'),
      T('heelDrop', 'THIÊN MÃ GIÁNG CƯỚC!', 'gale'),
    ],
  },
  // Thợ Săn Bóng Đêm: Đạo Quân Bóng Tối Trỗi Dậy.
  shadow_summoner: {
    finisherFx: 'soul',
    techniques: [
      T('shadowRise', 'BÓNG TỐI TRỖI DẬY!', 'soul'),
      T('slashFlat', 'ÁM ẢNH ĐOẢN KIẾM!', 'soul'),
      T('thrust', 'HẮC NHA ĐỘT KÍCH!', 'soul'),
      T('phantomDash', 'ẢNH BỘ XUYÊN TÂM!', 'soul'),
      T('aerialRave', 'VŨ ĐIỆU BÓNG ĐÊM!', 'soul'),
      T('heelDrop', 'BÓNG ĐÊM GIÁNG LÂM!', 'soul'),
    ],
  },
  // Lữ Khách Leo Tháp: Thần Thương Tầng Trăm.
  tower_climber: {
    finisherFx: 'gold',
    techniques: [
      T('thrust', 'THẦN THƯƠNG XUYÊN TẦNG!', 'gold'),
      T('drillSpin', 'TOÀN THƯƠNG PHÁ THẠCH!', 'gold'),
      T('launcher', 'THĂNG TẦNG THƯƠNG!', 'gold'),
      T('slashUp', 'THƯƠNG ẢNH THĂNG THIÊN!', 'gold'),
      T('spinSlash', 'VŨ THƯƠNG LUÂN HỒI!', 'gold'),
      T('diveSlam', 'THƯƠNG GIÁNG ĐỈNH THÁP!', 'gold'),
    ],
  },
  // Thiết Côn La Hán: Kim Cương Đại Thủ Ấn.
  iron_monk: {
    finisherFx: 'gold',
    techniques: [
      T('giantPalm', 'KIM CƯƠNG CHƯỞNG!', 'gold'),
      T('rushJab', 'BÁCH THỨC LIÊN CHƯỞNG!', 'gold'),
      T('roundKick', 'QUAN ÂM TẢO ĐỊA!', 'gold'),
      T('uppercut', 'ĐỆ NHẤT THỨC KHỞI!', 'gold'),
      T('slashDown', 'HỢP CHƯỞNG TRI ÂN!', 'gold'),
      T('heelDrop', 'PHẬT CƯỚC TRẤN MA!', 'gold'),
    ],
  },
  // Mai Hoa Kiếm Khách: Nhị Thập Tứ Mai Hoa Kiếm.
  plum_swordsman: {
    finisherFx: 'petal',
    techniques: [
      T('plumBlossom', 'MAI HOA LẠC ANH!', 'petal'),
      T('slashUp', 'MAI HOA THĂNG KIẾM!', 'petal'),
      T('slashFlat', 'NHẤT KIẾM TÀN HOA!', 'petal'),
      T('uppercut', 'HOA KHAI KIẾM KHỞI!', 'petal'),
      T('spinSlash', 'HOA VŨ TOÀN KIẾM!', 'petal'),
      T('diveSlam', 'MAI HOA GIÁNG TUYẾT!', 'petal'),
    ],
  },
  // Ảo Thuật Gia Lá Bài: Thùng Phá Sảnh Hoàng Gia.
  card_magician: {
    finisherFx: 'card',
    techniques: [
      T('cardStorm', 'BÃO LÁ BÀI!', 'card'),
      T('thrust', 'ÁT CHỦ BÀI XUYÊN TÂM!', 'card'),
      T('roundKick', 'XOAY BÀI ẢO THUẬT!', 'card'),
      T('launcher', 'BÀI TẨY BẬT TUNG!', 'card'),
      T('slashDown', 'CHÉM BÀI CƠ!', 'card'),
      T('heelDrop', 'HẠ MÀN ẢO THUẬT!', 'card'),
    ],
  },
  // Thợ Săn Xích Kiếm: Lồng Xích Phán Quyết.
  chain_hunter: {
    finisherFx: 'chain',
    techniques: [
      T('chainLash', 'XÍCH LIÊM KÉO HỒN!', 'chain'),
      T('slashFlat', 'XÍCH KIẾM HOÀNH QUÉT!', 'chain'),
      T('spinSlash', 'XÍCH LUÂN CUỒNG VŨ!', 'chain'),
      T('thrust', 'XÍCH NHA ĐOẠT MỆNH!', 'chain'),
      T('aerialRave', 'XÍCH ẢNH LOẠN KÍCH!', 'chain'),
      T('diveSlam', 'XÍCH TỎA GIÁNG ĐỊA!', 'chain'),
    ],
  },
  // Thú Vương Rừng Thẳm: Bầy Sói Linh Hồn.
  beast_tamer: {
    finisherFx: 'howl',
    techniques: [
      T('rushJab', 'LANG TRẢO LIÊN HOÀN!', 'howl'),
      T('uppercut', 'HỔ TRẢO THĂNG THIÊN!', 'howl'),
      T('roundKick', 'BÁO CƯỚC TẬT PHONG!', 'howl'),
      T('slashDown', 'ƯNG TRẢO GIÁNG KÍCH!', 'howl'),
      T('aerialRave', 'BẦY THÚ CUỒNG LOẠN!', 'howl'),
      T('heelDrop', 'GẤU VƯƠNG GIÁNG CƯỚC!', 'howl'),
    ],
  },
  // Phi Công Giáp Sắt: Pháo Quỹ Đạo Tận Diệt.
  mecha_pilot: {
    finisherFx: 'laser',
    techniques: [
      T('rocketPunch', 'QUYỀN TÊN LỬA!', 'laser'),
      T('thrust', 'MŨI KHOAN PLASMA!', 'laser'),
      T('quakeStomp', 'GIẪM ĐẤT CHẤN ĐỘNG!', 'laser'),
      T('rushJab', 'LIÊN THANH QUYỀN THÉP!', 'laser'),
      T('slashUp', 'TIA LASER THĂNG!', 'laser'),
      T('diveSlam', 'PHẢN LỰC GIÁNG KÍCH!', 'laser'),
    ],
  },
  // Ca Cơ Ma Pháp: Đại Nhạc Hội Tinh Tú.
  idol_mage: {
    finisherFx: 'note',
    techniques: [
      T('slashFlat', 'NỐT NHẠC SẮC BÉN!', 'note'),
      T('spinSlash', 'VŨ KHÚC XOAY TRÒN!', 'note'),
      T('launcher', 'ĐIỆP KHÚC BẬT CAO!', 'note'),
      T('thrust', 'NỐT CAO XUYÊN THẤU!', 'note'),
      T('drillSpin', 'GIAI ĐIỆU XOÁY ỐC!', 'note'),
      T('heelDrop', 'KẾT KHÚC HẠ MÀN!', 'note'),
    ],
  },
  // Họa Sư Mặc Thủy: Vạn Lý Giang Sơn Đồ.
  ink_painter: {
    finisherFx: 'ink',
    techniques: [
      T('slashDown', 'NÉT BÚT TRẢM!', 'ink'),
      T('slashUp', 'MỰC VẪY THĂNG LONG!', 'ink'),
      T('launcher', 'SƠN THỦY BẬT KHỞI!', 'ink'),
      T('phantomDash', 'NHẤT BÚT XUYÊN SƠN!', 'ink'),
      T('spinSlash', 'VÒNG MỰC CUỘN SÓNG!', 'ink'),
      T('diveSlam', 'MỰC ĐỔ GIÁNG THIÊN!', 'ink'),
    ],
  },
  // Long Hoàng Thiên Tử: Cửu Long Thăng Thiên.
  dragon_emperor: {
    finisherFx: 'scale',
    techniques: [
      T('dragonCoil', 'LONG VĨ CUỐN THIÊN!', 'scale'),
      T('slashDown', 'LONG TRẢO GIÁNG!', 'scale'),
      T('slashFlat', 'LONG KIẾM HOÀNH THIÊN!', 'scale'),
      T('thrust', 'LONG NHA ĐỘT!', 'scale'),
      T('aerialRave', 'LONG VŨ CỬU THIÊN!', 'scale'),
      T('diveSlam', 'THIÊN LONG GIÁNG THẾ!', 'scale'),
    ],
  },
  // Thời Không Hiền Giả: Thời Gian Ngưng Đọng.
  time_sage: {
    finisherFx: 'clock',
    techniques: [
      T('chronoSlash', 'NHẤT KHẮC VẠN KIẾM!', 'clock'),
      T('thrust', 'KIM GIÂY XUYÊN!', 'clock'),
      T('uppercut', 'NGHỊCH THỜI THĂNG!', 'clock'),
      T('slashUp', 'KIM PHÚT THĂNG KIẾM!', 'clock'),
      T('spinSlash', 'VÒNG XOAY THỜI GIAN!', 'clock'),
      T('heelDrop', 'THỜI KHẮC KẾT THÚC!', 'clock'),
    ],
  },
  // Phượng Hoàng Thánh Nữ: Phượng Hoàng Niết Bàn.
  phoenix_saint: {
    finisherFx: 'inferno',
    techniques: [
      T('slashFlat', 'PHƯỢNG DỰC HOÀNH KHÔNG!', 'inferno'),
      T('launcher', 'PHƯỢNG HOÀNG CẤT CÁNH!', 'inferno'),
      T('aerialRave', 'VẠN VŨ HỎA PHƯỢNG!', 'inferno'),
      T('thrust', 'PHƯỢNG MỎ XUYÊN TÂM!', 'inferno'),
      T('roundKick', 'HỎA VŨ TOÀN CƯỚC!', 'inferno'),
      T('diveSlam', 'PHƯỢNG HOÀNG LAO XUỐNG!', 'inferno'),
    ],
  },
  // Ma Vương Vực Thẳm: Cổng Địa Ngục Khai Mở.
  abyss_king: {
    finisherFx: 'blood',
    techniques: [
      T('slashDown', 'MA KIẾM TRẢM THIÊN!', 'blood'),
      T('quakeStomp', 'MA VƯƠNG CHẤN ĐỊA!', 'blood'),
      T('spinSlash', 'HUYẾT NGUYỆT TOÀN TRẢM!', 'blood'),
      T('slashFlat', 'HUYẾT HẢI HOÀNH TRẢM!', 'blood'),
      T('drillSpin', 'VỰC THẲM XOÁY HỒN!', 'blood'),
      T('heelDrop', 'MA VƯƠNG GIÁNG LÂM!', 'blood'),
    ],
  },
  sprout_guardian: {
    finisherFx: 'vine',
    techniques: [
      T('slashFlat', 'DÂY LEO QUẤT!', 'vine'),
      T('thrust', 'MẦM NON XUYÊN ĐẤT!', 'vine'),
      T('spinSlash', 'VÒNG LÁ XANH!', 'vine'),
      T('launcher', 'RỄ CÂY BẬT MẦM!', 'vine'),
      T('aerialRave', 'MƯA CÁNH HOA!', 'petal'),
      T('diveSlam', 'CỔ THỤ GIÁNG!', 'vine'),
    ],
  },
  dumpling_chef: {
    finisherFx: 'inferno',
    techniques: [
      T('slashFlat', 'HẮC CƯỚC LIÊN HOÀN!', 'inferno'),
      T('thrust', 'CƯỚC PHÁP ÁC QUỶ!', 'inferno'),
      T('spinSlash', 'BÀN XOAY CƯỚC VŨ!', 'inferno'),
      T('uppercut', 'PHI CƯỚC THƯỢNG ĐẲNG!', 'inferno'),
      T('aerialRave', 'NGUYỆT BỘ KHÔNG TRUNG!', 'inferno'),
      T('heelDrop', 'IFRIT JAMBE GIÁNG CƯỚC!', 'inferno'),
    ],
  },
  story_reader: {
    finisherFx: 'tide',
    techniques: [
      T('slashDown', 'THỦY LONG HỐNG!', 'tide'),
      T('thrust', 'THỦY XÀ LIÊN THÍCH!', 'tide'),
      T('spinSlash', 'THỦY LONG SÀO HUYỆT!', 'tide'),
      T('launcher', 'THỦY LONG CHI NÔI!', 'tide'),
      T('aerialRave', 'CHIẾN GIÁP VALKYRIE!', 'tide'),
      T('diveSlam', 'THÁNH THƯƠNG THỦY TRIỀU!', 'tide'),
    ],
  },
  spirit_medium: {
    finisherFx: 'spirit',
    techniques: [
      T('slashDown', 'PHÙ GIẤY HẠ XUỐNG!', 'spirit'),
      T('thrust', 'LINH QUANG XUYÊN TÂM!', 'spirit'),
      T('spinSlash', 'PHÁP TRẬN XOAY VÒNG!', 'spirit'),
      T('uppercut', 'QUỶ KHÍ BẬT LÊN!', 'spirit'),
      T('aerialRave', 'PHÙ VŨ LIÊN HOÀN!', 'spirit'),
      T('heelDrop', 'ẤN CHÚ GIÁNG TRẦN!', 'spirit'),
    ],
  },
  electric_cat: {
    finisherFx: 'static',
    techniques: [
      T('rushJab', 'ZOẮT ĐIỆN!', 'static'),
      T('roundKick', 'LÔI VĨ!', 'static'),
      T('spinSlash', 'MÓNG SẤM!', 'static'),
      T('launcher', 'MIÊU ẢNH!', 'static'),
      T('aerialRave', 'BÃO MÈO!', 'static'),
      T('heelDrop', 'THIÊN LÔI!', 'static'),
    ],
  },
  estate_engineer: {
    finisherFx: 'mortar',
    techniques: [
      T('slashDown', 'BẢN VẼ!', 'mortar'),
      T('thrust', 'ĐỊA KHỐI!', 'mortar'),
      T('quakeStomp', 'TRỤ ĐÁ!', 'mortar'),
      T('launcher', 'THÀNH LŨY!', 'mortar'),
      T('aerialRave', 'CẦU TRỜI!', 'mortar'),
      T('diveSlam', 'PHÁO ĐÀI!', 'mortar'),
    ],
  },
  insect_shifter: {
    finisherFx: 'chitin',
    techniques: [
      T('slashFlat', 'CÀNG SẮT!', 'chitin'),
      T('thrust', 'CÁNH SẮC!', 'chitin'),
      T('drillSpin', 'GIÁP CỨNG!', 'chitin'),
      T('uppercut', 'NHỆN BẬT!', 'chitin'),
      T('aerialRave', 'ĐÀN CÁNH!', 'chitin'),
      T('diveSlam', 'BƯỚM GIÁNG!', 'chitin'),
    ],
  },
  dream_swordsman: {
    finisherFx: 'dream',
    techniques: [
      T('slashDown', 'MỘNG TRẢM!', 'dream'),
      T('slashUp', 'MƠ XUYÊN!', 'dream'),
      T('phantomDash', 'GIẤC NGỦ!', 'dream'),
      T('launcher', 'TỈNH KIẾM!', 'dream'),
      T('aerialRave', 'ẢO KIẾM!', 'dream'),
      T('heelDrop', 'BÌNH MINH!', 'dream'),
    ],
  },
  saw_berserker: {
    finisherFx: 'saw',
    techniques: [
      T('slashFlat', 'RĂNG CƯA!', 'saw'),
      T('roundKick', 'TỐC CƯA!', 'saw'),
      T('drillSpin', 'LƯỠI CƯA!', 'saw'),
      T('launcher', 'CƯA BẬT!', 'saw'),
      T('aerialRave', 'CƯA BAY!', 'saw'),
      T('diveSlam', 'CƯA GIÁNG!', 'saw'),
    ],
  },
  boxer_ghost: {
    finisherFx: 'impact',
    techniques: [
      T('rushJab', 'QUYỀN THẲNG!', 'impact'),
      T('thrust', 'QUYỀN MÓC!', 'impact'),
      T('roundKick', 'BƯỚC TRÁNH!', 'impact'),
      T('uppercut', 'THƯỢNG QUYỀN!', 'impact'),
      T('aerialRave', 'MƯA QUYỀN!', 'impact'),
      T('heelDrop', 'HẠ QUYỀN!', 'impact'),
    ],
  },
  barbarian_survivor: {
    finisherFx: 'wildfire',
    techniques: [
      T('slashDown', 'RÌU QUÉT!', 'wildfire'),
      T('quakeStomp', 'RÌU CHẶT!', 'wildfire'),
      T('spinSlash', 'GẦM RÚ!', 'wildfire'),
      T('uppercut', 'BẬT RÌU!', 'wildfire'),
      T('aerialRave', 'RÌU BAY!', 'wildfire'),
      T('diveSlam', 'RÌU NỆN!', 'wildfire'),
    ],
  },
  nano_murim: {
    finisherFx: 'circuit',
    techniques: [
      T('slashUp', 'NANO TRẢM!', 'circuit'),
      T('thrust', 'MẠCH XUNG!', 'circuit'),
      T('phantomDash', 'LƯỠI SỐ!', 'circuit'),
      T('launcher', 'VỌT KIẾM!', 'circuit'),
      T('aerialRave', 'ẢNH SỐ!', 'circuit'),
      T('diveSlam', 'MẠCH GIÁNG!', 'circuit'),
    ],
  },
  hero_hunter: {
    finisherFx: 'hunt',
    techniques: [
      T('slashFlat', 'SAO SĂN!', 'hunt'),
      T('roundKick', 'DẤU ẤN!', 'hunt'),
      T('phantomDash', 'BẪY ẢNH!', 'hunt'),
      T('uppercut', 'SĂN BẬT!', 'hunt'),
      T('aerialRave', 'SAO BAY!', 'hunt'),
      T('heelDrop', 'PHÁN QUYẾT!', 'hunt'),
    ],
  },
  dungeon_farmer: {
    finisherFx: 'flame',
    techniques: [
      T('slashDown', 'HESTIA KNIFE TRẢM!', 'flame'),
      T('thrust', 'HỎA TIỄN FIREBOLT!', 'flame'),
      T('spinSlash', 'LIARIS FREESE XOÁY!', 'flame'),
      T('launcher', 'CHUÔNG ANH HÙNG!', 'flame'),
      T('aerialRave', 'MƯA HỎA CẦU!', 'flame'),
      T('heelDrop', 'ARGONAUT GIÁNG LÂM!', 'flame'),
    ],
  },
} satisfies Record<Exclude<WarriorArchetypeId, NewWarriorId>, WarriorKit>;

const groundMoves: HeroMove[] = ['slashDown', 'slashUp', 'slashFlat', 'thrust', 'spinSlash', 'roundKick', 'rushJab', 'phantomDash', 'drillSpin'];
const usedMoveSets = new Set(Object.values(BASE_WARRIOR_KITS).map((kit) => kit.techniques.map((t) => t.move).sort().join(',')));
const expansionMoves: HeroMove[][] = [];
const expansionMoveSets = new Set<string>();
for (const airMove of ['slashDown', 'slashUp', 'slashFlat', 'spinSlash', 'thrust'] as const) {
  for (let a = 0; a < groundMoves.length; a++) for (let b = a + 1; b < groundMoves.length; b++) {
    if (groundMoves[a] === airMove || groundMoves[b] === airMove) continue;
    for (const launch of ['launcher', 'uppercut', 'quakeStomp'] as const) for (const landing of ['diveSlam', 'heelDrop'] as const) {
      const moves: HeroMove[] = [groundMoves[a], groundMoves[b], airMove, launch, 'aerialRave', landing];
      const signature = [...moves].sort().join(',');
      if (!usedMoveSets.has(signature) && !expansionMoveSets.has(signature)) {
        expansionMoves.push(moves);
        expansionMoveSets.add(signature);
      }
    }
  }
}

const accentFx: Partial<Record<TechniqueFx, TechniqueFx>> = {
  chakra: 'gale', radiant: 'prism', impact: 'shock', shadow: 'void', bolt: 'static',
  flame: 'inferno', stone: 'shock', chain: 'fang', frost: 'tide', chitin: 'petal',
  petal: 'sparkle', gale: 'leaf', void: 'shadow', mortar: 'flame', sparkle: 'radiant',
  fang: 'blood', soul: 'rune', saw: 'impact', circuit: 'laser', rune: 'prism',
  tide: 'bubble', blood: 'fang', page: 'clock', harvest: 'leaf', bubble: 'tide',
  prism: 'radiant', inferno: 'flame', shock: 'impact',
};

/** The pre-identity kits: only their vector effect families (fx) are still used, as each warrior's colors. */
const LEGACY_KITS = {
  ...BASE_WARRIOR_KITS,
  ...Object.fromEntries(NEW_WARRIORS.map(([id, , signature, , , , , fx], index) => {
    const names = [signature, ...NEW_ATTACKS[id]];
    const moves = expansionMoves[Math.floor(index * expansionMoves.length / NEW_WARRIORS.length)];
    return [id, { finisherFx: fx, techniques: moves.map((move, i) => T(move, `${names[i].toUpperCase()}!`, i === 0 || i === 3 || i === 5 ? fx : accentFx[fx] ?? fx)) }];
  })),
} as unknown as Record<WarriorArchetypeId, WarriorKit>;

const kitFrom = ({ techniques }: HeroKit, legacy: WarriorKit): WarriorKit => ({
  finisherFx: legacy.finisherFx,
  techniques: techniques.map(({ move, name }) => T(move, name, legacy.techniques.find((t) => t.move === move)?.fx ?? legacy.finisherFx)),
});

/**
 * Each warrior's kit, from its identity: the source character's technique names and moves. The vector effect
 * family of a move it already had stays; a new move takes the family of the warrior's finisher.
 */
export const WARRIOR_KITS = Object.fromEntries(Object.entries(LEGACY_KITS).map(([id, legacy]) => {
  const identity = HERO_IDENTITY[id];
  if (!identity) return [id, legacy];
  return [id, kitFrom(identity, legacy)];
})) as Record<WarriorArchetypeId, WarriorKit>;

/** Generic route used only when no warrior is known (previews, fallbacks). */
const DEFAULT_MOVES: readonly HeroMove[] = ['slashDown', 'slashUp', 'thrust', 'slashFlat', 'launcher', 'aerialRave', 'diveSlam'];

const starKits = new Map<HeroKit, WarriorKit>();

/** A warrior's kit at a star (★1 by default): heroes whose stars rewrite techniques fight with the new ones. */
export function getWarriorKit(warriorId?: WarriorArchetypeId | null, form = 1): WarriorKit | null {
  const base = warriorId ? WARRIOR_KITS[warriorId] ?? null : null;
  const kit = base && heroKitAt(warriorId, form);
  if (!warriorId || !base || !kit || kit === HERO_IDENTITY[warriorId]) return base;
  let evolved = starKits.get(kit);
  if (!evolved) starKits.set(kit, evolved = kitFrom(kit, LEGACY_KITS[warriorId]));
  return evolved;
}

/** The named technique a warrior performs for a combo beat (null for the finisher or unknown warriors). */
export function getWarriorTechnique(warriorId: WarriorArchetypeId | null | undefined, move: HeroMove, form = 1): TechniqueDef | null {
  return getWarriorKit(warriorId, form)?.techniques.find((t) => t.move === move) ?? null;
}

function warriorMovePool(warriorId: WarriorArchetypeId | undefined, form: HeroForm): readonly HeroMove[] {
  const kit = getWarriorKit(warriorId, form);
  return kit ? kit.techniques.map((t) => t.move) : DEFAULT_MOVES;
}

export const AIR_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>([
  'slashDown', 'slashUp', 'slashFlat', 'spinSlash', 'rushJab', 'thrust', 'aerialRave', 'flowingDance', 'grappleSpin', 'tiaraDisc',
  'godspeedBlink', 'meteorFist',
  'plumBlossom', 'cardStorm', 'chronoSlash',
]);
/** Ground moves that throw the boss into the air. */
export const LAUNCH_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>([
  'uppercut', 'launcher', 'quakeStomp', 'spiralOrb', 'tripleTornado', 'earthSpikes',
  'flameTiger', 'seriousPunch', 'glacierWall',
  'shadowRise', 'chainLash', 'dragonCoil',
]);
/** Moves that only exist in one warrior's kit. */
export const EXCLUSIVE_MOVES: readonly HeroMove[] = [
  'cloneRush', 'spiralOrb', 'kiBeam', 'flowingDance', 'tripleTornado', 'grappleSpin', 'hollowOrb', 'earthSpikes', 'tiaraDisc',
  'flameTiger', 'godspeedBlink', 'chidoriLance', 'seriousPunch', 'glacierWall', 'meteorFist',
  'shadowRise', 'plumBlossom', 'cardStorm', 'chainLash', 'giantPalm', 'rocketPunch', 'dragonCoil', 'chronoSlash',
];
/** Air moves that bring both fighters back down. */
export const LANDING_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>(['diveSlam', 'heelDrop']);
/** Moves that only make sense from the air. */
const AIR_ONLY_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>(['aerialRave', 'diveSlam', 'heelDrop']);

const OPENER_BY_MOTION: Record<MotionArchetype, HeroMove> = {
  slash: 'slashDown',
  thrust: 'thrust',
  barrage: 'rushJab',
  smash: 'uppercut',
  wave: 'spinSlash',
};

function movesHits(move: HeroMove, form: HeroForm): number {
  switch (move) {
    case 'rushJab': return form >= 3 ? 4 : 3;
    case 'aerialRave': return form >= 3 ? 5 : 4;
    case 'drillSpin': return form >= 3 ? 5 : 4;
    case 'phantomDash': return form >= 3 ? 4 : 3;
    case 'cloneRush': return form >= 3 ? 5 : 4;
    case 'kiBeam': return form >= 3 ? 4 : 3;
    case 'flowingDance': return form >= 3 ? 4 : 3;
    case 'grappleSpin': return form >= 3 ? 5 : 4;
    case 'godspeedBlink': return form >= 3 ? 5 : 4;
    case 'meteorFist': return form >= 3 ? 6 : 5;
    case 'chidoriLance': return form >= 3 ? 4 : 3;
    case 'plumBlossom': return form >= 3 ? 6 : 5;
    case 'cardStorm': return form >= 3 ? 5 : 4;
    case 'chronoSlash': return form >= 3 ? 6 : 5;
    case 'dragonCoil': return form >= 3 ? 4 : 3;
    case 'shadowRise':
    case 'chainLash':
      return 3;
    case 'giantPalm':
    case 'rocketPunch':
      return 2;
    case 'flameTiger':
    case 'glacierWall':
      return 3;
    case 'seriousPunch':
    case 'spiralOrb':
    case 'tripleTornado':
      return 3;
    case 'hollowOrb':
    case 'earthSpikes':
    case 'tiaraDisc':
    case 'spinSlash':
    case 'roundKick':
    case 'launcher':
    case 'quakeStomp':
    case 'heelDrop':
      return 2;
    default:
      return 1;
  }
}

/** Relative time a beat gets inside the strike window. */
export function moveWeight(move: HeroMove): number {
  switch (move) {
    case 'finisher': return 2.2;
    case 'phantomDash': return 1.6;
    case 'aerialRave':
    case 'cloneRush':
    case 'kiBeam':
      return 1.5;
    case 'grappleSpin': return 1.4;
    case 'chronoSlash': return 1.5;
    case 'plumBlossom': return 1.45;
    case 'cardStorm':
    case 'dragonCoil':
      return 1.4;
    case 'shadowRise':
    case 'chainLash':
    case 'giantPalm':
      return 1.3;
    case 'rocketPunch': return 1.25;
    case 'meteorFist':
    case 'godspeedBlink':
      return 1.45;
    case 'seriousPunch':
    case 'chidoriLance':
      return 1.35;
    case 'flameTiger':
    case 'glacierWall':
      return 1.3;
    case 'spiralOrb':
    case 'hollowOrb':
      return 1.35;
    case 'flowingDance':
    case 'tripleTornado':
    case 'earthSpikes':
      return 1.3;
    case 'tiaraDisc': return 1.2;
    case 'drillSpin': return 1.35;
    case 'quakeStomp': return 1.3;
    case 'rushJab': return 1.2;
    case 'launcher':
    case 'heelDrop':
      return 1.15;
    default:
      return 1;
  }
}

const isBeamBeat = (b: ComboBeat | undefined): boolean => b !== undefined && (b.move === 'kiBeam' || b.move === 'hollowOrb' || Boolean(b.beam));

/** Extra weight of a beam beat for the way back to the hero's side; none when the hero is already standing there. */
const BEAM_TRAVEL_WEIGHT = 1.6;
/** What that way adds to the exchange, ms, so the other beats keep their time. */
const BEAM_TRAVEL_MS = 260;
const travelsToBeam = (beats: readonly ComboBeat[], i: number): boolean => isBeamBeat(beats[i]) && !isBeamBeat(beats[i - 1]);

/** Sum of beat weights: drives how long the whole exchange lasts. */
export function comboWeight(combo: ComboScript): number {
  return combo.beats.reduce((sum, b) => sum + moveWeight(b.move), 0);
}

/** Showcase moves (launches, iaido, air rave, drill, heel drop) come up more often than plain cuts. */
const SHOWCASE_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>([
  'launcher', 'quakeStomp', 'aerialRave', 'phantomDash', 'drillSpin', 'heelDrop', ...EXCLUSIVE_MOVES,
]);

function pickWeighted(options: readonly HeroMove[], rng: () => number): HeroMove {
  const weights = options.map((m) => (SHOWCASE_MOVES.has(m) ? 2.4 : 1));
  let roll = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < options.length; i++) {
    roll -= weights[i];
    if (roll < 0) return options[i];
  }
  return options[options.length - 1];
}

/**
 * Builds the melee route: 4 beats at the base form up to 8 for the legendary form (+1 on stage clear),
 * always closing with a finisher. A launch move (uppercut / launcher / quake stomp) throws the boss up for
 * 1-2 aerial beats, then a dive slam or heel drop (or an aerial finisher) brings both back down.
 * From form 1 on (and on stage clear), every combo launches the boss at least once.
 */
export function buildComboScript(params: {
  form: HeroForm;
  skillId: HeroSkillId;
  warriorId?: WarriorArchetypeId;
  isStageClear?: boolean;
  seed?: number;
}): ComboScript {
  const { form, skillId, warriorId, isStageClear = false } = params;
  const rng = mulberry32(params.seed ?? hashString(skillId));
  const pool = warriorMovePool(warriorId, form);
  const total = ([4, 5, 6, 7, 8][form] ?? 4) + (isStageClear ? 1 : 0);
  const wantsLaunch = form >= 1 || isStageClear;
  let launched = false;
  // The guaranteed launch lands on a random beat (never the first), leaving room for ground moves before it.
  const launchAt = 1 + Math.floor(rng() * Math.max(1, total - 3));
  // The skill's signature opener is likely, not certain, so combos do not always start the same way.
  const useOpener = rng() < 0.55;
  const opener = OPENER_BY_MOTION[HERO_SKILL_MOTION[skillId] ?? 'slash'];

  const beats: ComboBeat[] = [];
  let air = false;
  let airLeft = 0;
  let prev: HeroMove | null = null;
  for (let i = 0; i < total - 1; i++) {
    const remaining = total - 1 - i; // beats left before the finisher, this one included
    let move: HeroMove;
    if (air && airLeft <= 0) {
      const landings = pool.filter((m) => LANDING_MOVES.has(m) && m !== prev);
      move = landings.length > 0
        ? landings[Math.floor(rng() * landings.length) % landings.length]
        : pool.find((m) => LANDING_MOVES.has(m)) ?? 'diveSlam';
    } else {
      // Guarantee the boss gets thrown at least once from form 1 on.
      const forceLaunch = !air && wantsLaunch && !launched && i >= launchAt && remaining >= 2;
      const options = pool.filter((m) => {
        if (m === prev) return false;
        if (air) return AIR_MOVES.has(m);
        if (AIR_ONLY_MOVES.has(m)) return false; // only from the air
        if (LAUNCH_MOVES.has(m)) return remaining >= 2; // at least one air beat before the finisher
        return !forceLaunch;
      });
      const fallback = pool.find((m) => m !== prev && (air ? AIR_MOVES.has(m) : !AIR_ONLY_MOVES.has(m) && !LAUNCH_MOVES.has(m)))
        ?? (air ? 'slashDown' : 'slashFlat');
      move = i === 0 && useOpener && options.includes(opener)
        ? opener
        : options.length > 0
          ? pickWeighted(options, rng)
          : fallback;
    }

    beats.push({ move, hits: movesHits(move, form), air });
    prev = move;

    if (LAUNCH_MOVES.has(move)) {
      air = true;
      launched = true;
      // Air beats may run straight into an aerial finisher, or end early with a dive slam / heel drop.
      airLeft = Math.min(form >= 2 ? 2 : 1, Math.max(0, remaining - 1));
    } else if (LANDING_MOVES.has(move)) {
      air = false;
      airLeft = 0;
    } else if (air) {
      airLeft -= 1;
    }
  }

  const finisherHits = 2 + (form >= 3 ? 1 : 0) + (isStageClear ? 1 : 0);
  // A hero fires from afar only when its own technique does; without a hero, the skill is all there is to draw.
  const beam = warriorId ? firesFromAfar(warriorId, form, isStageClear) : heroMotionProfile(HERO_SKILL_MOTION[skillId]) === 'buster';
  beats.push({ move: 'finisher', hits: finisherHits, air, ...(beam ? { beam } : {}) });
  const pierce = warriorId ? isBladeWeapon(WARRIOR_WEAPON[warriorId]) : false;
  return { beats, totalHits: beats.reduce((sum, b) => sum + b.hits, 0), ...(pierce ? { pierce } : {}) };
}

export interface ComboTimelineBeat extends ComboBeat {
  start: number;
  end: number;
  /** Progress values (0..1 of the whole exchange) where each hit lands. */
  hitAt: readonly number[];
  /** Hits within the beat, as 0..1 of the beat in visual (frozen) time. */
  localHits: readonly number[];
  /** Hit-stop after each hit, as a fraction of the beat (0: the motion flows straight on). */
  freezes: readonly number[];
}

export interface ComboTimeline {
  approachEnd: number;
  strikeEnd: number;
  beats: readonly ComboTimelineBeat[];
  hitAt: readonly number[];
}

const HIT_WINDOWS: Partial<Record<HeroMove, readonly [number, number]>> = {
  finisher: [0.5, 0.86],
  launcher: [0.34, 0.52],
  quakeStomp: [0.42, 0.6],
  heelDrop: [0.4, 0.62],
  aerialRave: [0.16, 0.86],
  drillSpin: [0.24, 0.84],
  cloneRush: [0.2, 0.86],
  spiralOrb: [0.4, 0.62],
  kiBeam: [0.42, 0.72],
  flowingDance: [0.22, 0.82],
  tripleTornado: [0.32, 0.6],
  grappleSpin: [0.26, 0.84],
  hollowOrb: [0.56, 0.72],
  earthSpikes: [0.42, 0.58],
  tiaraDisc: [0.36, 0.72],
  flameTiger: [0.34, 0.6],
  godspeedBlink: [0.18, 0.86],
  chidoriLance: [0.4, 0.78],
  seriousPunch: [0.5, 0.62],
  glacierWall: [0.36, 0.6],
  meteorFist: [0.22, 0.84],
  shadowRise: [0.4, 0.58],
  plumBlossom: [0.2, 0.84],
  cardStorm: [0.24, 0.82],
  chainLash: [0.3, 0.56],
  giantPalm: [0.48, 0.66],
  rocketPunch: [0.44, 0.7],
  dragonCoil: [0.32, 0.62],
  // Time stops first: every cut lands together near the end.
  chronoSlash: [0.6, 0.86],
  // The cuts burst only after the hero has passed through and sheathed.
  phantomDash: [0.56, 0.84],
};

function localHitTimes(move: HeroMove, hits: number): number[] {
  if (hits <= 1) return [move === 'finisher' ? 0.55 : 0.42];
  const [from, to] = HIT_WINDOWS[move] ?? [0.3, 0.82];
  return Array.from({ length: hits }, (_, i) => from + ((to - from) * i) / (hits - 1));
}

/** Beats whose last blow holds the frame, as a fraction of the beat. */
const HEAVY_HOLD: Partial<Record<HeroMove, number>> = {
  finisher: 0.1,
  launcher: 0.16,
  diveSlam: 0.18,
  heelDrop: 0.16,
  quakeStomp: 0.14,
  seriousPunch: 0.14,
};

/** Lays the combo out on 0..1 progress; finisher beats get 2.2x the time of a normal beat. */
export function buildComboTimeline(combo: ComboScript, counter = false): ComboTimeline {
  const approachEnd = counter ? 0.2 : 0.14;
  const strikeEnd = 0.84;
  const weights = combo.beats.map((b, i) => moveWeight(b.move) + (travelsToBeam(combo.beats, i) ? BEAM_TRAVEL_WEIGHT : 0));
  const weightSum = weights.reduce((a, b) => a + b, 0) || 1;
  let cursor = approachEnd;
  const hitAt: number[] = [];
  const beats = combo.beats.map((beat, i) => {
    const len = ((strikeEnd - approachEnd) * weights[i]) / weightSum;
    const start = cursor;
    const end = cursor + len;
    cursor = end;
    const localHits = localHitTimes(beat.move, beat.hits);
    // Hit-stop only on the last blow of a heavy beat: a 1-frame hold after every hit read as dropped frames,
    // not as impact. The one that stays is long enough (~50 ms and up) to read as a deliberate hold.
    const hold = HEAVY_HOLD[beat.move] ?? 0;
    const freezes = localHits.map((_, k) => (k === localHits.length - 1 ? hold : 0));
    const scale = 1 - hold;
    let held = 0;
    const beatHitAt = localHits.map((h, k) => {
      const at = start + (h * scale + held) * len;
      held += freezes[k];
      return at;
    });
    hitAt.push(...beatHitAt);
    return { ...beat, start, end, hitAt: beatHitAt, localHits, freezes };
  });
  return { approachEnd, strikeEnd, beats, hitAt };
}

/** Impact without stopping time: boss flinch and a light shake fade over a sliver of the beat. */
const FLINCH = 0.08;
const flinch = (since: number) => (since >= 0 && since < FLINCH ? 1 - since / FLINCH : 0);

/** Shortest swing the eye can follow, ms (about seven frames): blows closer than this share one. */
export const MIN_SWING_MS = 110;
/** Moves held out through all their blows: a beam or a held seal is pushed once, not pumped once per hit. */
const HELD_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>(['kiBeam', 'hollowOrb', 'spiralOrb', 'cloneRush', 'shadowRise']);

/**
 * The blows the body swings for, out of a beat's evenly spaced ones. A swing per blow at 40 ms apart showed three frames
 * of each: the arms flickered. The first blow always has its swing, and so has the last when there is more than one.
 */
export function swingHits(hits: readonly number[], beatMs: number): readonly number[] {
  const last = hits.length - 1;
  if (last < 1 || !(beatMs > 0)) return hits;
  const gap = ((hits[last] - hits[0]) / last) * beatMs;
  for (let step = 1; step <= last; step++) {
    if (last % step === 0 && gap * step >= MIN_SWING_MS) return hits.filter((_, i) => i % step === 0);
  }
  return [hits[0]];
}

/** One long push: contact on the first blow, braced until the last, then back to guard. */
export function heldPhase(vt: number, hits: readonly number[]): number {
  const from = hits[0];
  const to = hits[hits.length - 1];
  if (vt < from) return clamp01((0.5 * vt) / from);
  if (vt < to) return 0.5 + (0.16 * (vt - from)) / (to - from);
  const rest = to > from ? 0.66 : 0.5;
  return clamp01(rest + ((1 - rest) * (vt - to)) / (1 - to));
}

/** Splits a beat into one swing per hit: ready (0) → contact (0.5, exactly on the hit) → ready again (1). */
export function strikePhase(vt: number, hits: readonly number[]): { t: number; hit: number } {
  let k = 0;
  while (k < hits.length - 1 && vt >= (hits[k] + hits[k + 1]) / 2) k++;
  const from = k === 0 ? 0 : (hits[k - 1] + hits[k]) / 2;
  const to = k === hits.length - 1 ? 1 : (hits[k] + hits[k + 1]) / 2;
  const h = hits[k];
  const t = vt < h ? (0.5 * (vt - from)) / (h - from) : 0.5 + (0.5 * (vt - h)) / (to - h);
  return { t: clamp01(t), hit: k };
}

/** Maps real beat time to visual time with a freeze-frame after every hit (fighting-game hit-stop). */
function hitStopTime(t: number, beat: ComboTimelineBeat): { vt: number; pulse: number; landed: number } {
  const n = beat.localHits.length;
  const fz = beat.freezes;
  const scale = 1 - fz.reduce((a, b) => a + b, 0);
  let landed = 0;
  let held = 0; // freeze time already spent before hit k
  for (let k = 0; k < n; k++) {
    const h = beat.localHits[k];
    const realStart = h * scale + held;
    if (t < realStart) {
      const prev = k === 0 ? 0 : beat.localHits[k - 1];
      const vt = prev + (t - (prev * scale + held)) / scale;
      // A held blow already had its pulse during the hold; only flowing blows flinch afterwards.
      return { vt, pulse: k === 0 || fz[k - 1] > 0 ? 0 : flinch(vt - prev), landed };
    }
    landed = k + 1;
    if (fz[k] > 0 && t < realStart + fz[k]) return { vt: h, pulse: 1 - (t - realStart) / fz[k], landed };
    held += fz[k];
  }
  const last = beat.localHits[n - 1];
  const vt = Math.min(1, last + (t - (last * scale + held)) / scale);
  return { vt, pulse: fz[n - 1] > 0 ? 0 : flinch(vt - last), landed };
}

export function selectBossSkill(
  boss: number | BossArchetypeId,
  bossAttackIndex: number
): BossSkillId {
  let bossId: BossArchetypeId;
  if (typeof boss === 'string') {
    bossId = boss in BOSS_SKILL_MAP ? boss : 'spectral_lich';
  } else {
    const safeBossIdx = Number.isFinite(boss)
      ? Math.max(0, Math.min(DEFAULT_BOSS_ORDER.length - 1, Math.trunc(boss)))
      : 0;
    bossId = DEFAULT_BOSS_ORDER[safeBossIdx];
  }
  const pool = BOSS_SKILL_MAP[bossId];
  const normalizedAttack = normalizeIndex(bossAttackIndex);
  return pool[normalizedAttack % pool.length];
}

export function isRangedBossSkill(skill: BossSkillId): boolean {
  return RANGED_BOSS_SKILLS.has(skill);
}

/** How the hero moves for a skill: Mega Man X style jump-slash, slam, buster barrage or ground dash. Whether it is fired from afar is the script's to say (`beam`). */
export type HeroMotionProfile = 'ground' | 'jump' | 'slam' | 'buster';

export function heroMotionProfile(motion?: MotionArchetype): HeroMotionProfile {
  if (motion === 'slash' || motion === 'wave') return 'jump';
  if (motion === 'smash') return 'slam';
  if (motion === 'barrage') return 'buster';
  return 'ground';
}

/** Defender knockback: shoved fast, launched into the air, lands and slides back. k is 0..1 after impact. */
function knockback(k: number, push: number, lift: number): { dx: number; dy: number } {
  const t = clamp01(k);
  const dx = push * Math.sin(Math.PI * Math.sqrt(t));
  const air = t < 0.6 ? Math.sin((t / 0.6) * Math.PI) : 0.18 * Math.sin(((t - 0.6) / 0.4) * Math.PI);
  return { dx, dy: -lift * air };
}

function shake(p: number, amp: number): number {
  const t = (p - 0.48) / 0.18;
  const sign = Math.floor(t * 4) % 2 === 0 ? 1 : -1;
  return sign * amp * (1 - t * 0.5);
}

const NO_COMBO_FIELDS = { heroMove: null, heroMoveT: 0, heroPoseT: 0, heroAlt: false, heroFlip: 0, heroTravel: null, heroBodyMove: null, heroAir: false, beatIndex: -1, hitIndex: 0, hitPulse: 0 } as const;

const DEFAULT_SKILL_FOR_MOTION: Record<MotionArchetype, HeroSkillId> = {
  slash: 'slash',
  thrust: 'cyberThrust',
  barrage: 'rapidBarrage',
  smash: 'titanSmash',
  wave: 'cosmicNova',
};

function seg(t: number, a: number, b: number): number {
  return b <= a ? (t >= b ? 1 : 0) : clamp01((t - a) / (b - a));
}

function easeInCubic(t: number): number {
  const c = clamp01(t);
  return c * c * c;
}

function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - (-2 * c + 2) ** 2 / 2;
}

/** Higher than this (share of the arena) the hero has left the floor: hops of a step or a cut stay below it. */
const AIRBORNE_Y = -0.12;
/** Share of a beat over which a gap between it and the one before is closed. */
const SEAM = 0.22;
/** Share of the run home spent in the air; the rest is the landing, where the hero sinks, rises and faces the front. */
const FLIGHT = 0.74;
const HERO_AIR_Y = -0.28;
const BOSS_AIR_Y = -0.24;

/** Whether the hero already stands on its own side when a beam beat starts, and stays there when it ends. */
interface BeamRange { from: boolean; to: boolean }
const BEAM_BACK_END = 0.36;
const BEAM_CLOSE_FROM = 0.76;
const easeInOutSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));

/** Back-dash to the hero's own side, fire across the whole arena, then run back in (unless the next beat fires too). */
function beamOffset(vt: number, backSpan: number, base: number, range: BeamRange): { dx: number; y: number } {
  const back = range.from ? 1 : seg(vt, 0, BEAM_BACK_END);
  const close = range.to ? 0 : seg(vt, BEAM_CLOSE_FROM, 1);
  const hop = -0.12 * Math.sin(back * Math.PI) - 0.05 * Math.sin(close * Math.PI);
  return { dx: backSpan * (easeInOutSine(back) - easeInOutSine(close)), y: lerp(base, 0, easeInOutSine(back)) + hop };
}

/** Blows that cut or stab forward: in a blade wielder's hands they go right through. */
const PIERCE_MOVES: ReadonlySet<HeroMove> = new Set<HeroMove>(['slashDown', 'slashUp', 'slashFlat', 'thrust', 'spinSlash', 'rushJab', 'drillSpin']);
/** How far past the contact point a cut can carry the hero and still leave it inside the arena. */
const pierceDepth = (gap: number) => Math.min(gap * 2 + 0.05, gap + 0.1);
/** When the hero is back from behind the boss. */
const PIERCE_RETURN = 0.76;

/**
 * A cut that goes through: the hero crosses the boss while its blows land, holds a blink with its back turned,
 * then vaults back over to the contact point, where the next beat finds it.
 */
function pierceOffset(beat: ComboTimelineBeat, vt: number, off: { dx: number; y: number }, gap: number): { dx: number; y: number } {
  const from = beat.localHits[0] - 0.2;
  const to = Math.min(PIERCE_RETURN - 0.04, beat.localHits[beat.localHits.length - 1] + 0.12);
  const home = seg(vt, PIERCE_RETURN, 1);
  const out = easeInOutSine(seg(vt, from, to));
  return {
    dx: lerp(off.dx, pierceDepth(gap), out) * (1 - easeInOutSine(home)) + off.dx * easeInOutSine(home),
    y: off.y - 0.1 * Math.sin(Math.PI * home),
  };
}

/** The last cut goes through and stays there: the run home starts from behind the boss. */
function finisherThrough(beat: ComboTimelineBeat, vt: number, off: { dx: number; y: number }, gap: number): { dx: number; y: number } {
  const h = beat.localHits[0];
  const out = easeInOutSine(seg(vt, h - 0.2, Math.min(0.95, beat.localHits[beat.localHits.length - 1] + 0.12)));
  return { dx: lerp(off.dx, pierceDepth(gap), out), y: off.y };
}

/** Hero offset inside one beat, relative to the contact point. Every beat starts/ends on its air height. */
function heroBeatOffset(
  beat: ComboTimelineBeat,
  vt: number,
  profile: HeroMotionProfile,
  gap = 0.11,
  backSpan = -0.44,
  beamFinisher = false,
  range: BeamRange = { from: false, to: false },
): { dx: number; y: number } {
  const h = beat.localHits[0];
  const h2 = beat.localHits[beat.localHits.length - 1];
  const base = beat.air ? HERO_AIR_Y : 0;
  switch (beat.move) {
    case 'launcher': {
      // Crouch, then rise with the blade, overshooting before settling on the air line.
      const rise = seg(vt, h - 0.1, 1);
      return {
        dx: 0.015 * Math.sin(Math.PI * vt),
        y: HERO_AIR_Y * easeOutCubic(rise) - 0.1 * Math.sin(Math.PI * rise),
      };
    }
    case 'quakeStomp': {
      // Small hop, slam the floor, then leap after the bounced boss.
      if (vt < h) return { dx: 0.02 * seg(vt, 0, h), y: -0.14 * Math.sin(Math.PI * seg(vt, 0, h)) };
      return { dx: 0.02, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2 + 0.05, 1)) };
    }
    case 'aerialRave': {
      // Zig-zag above and below the boss, one pass per hit; starts and ends on the air line.
      const n = Math.max(1, beat.hits);
      return {
        dx: 0.025 * Math.sin(vt * Math.PI * n),
        y: base + 0.07 * Math.sin(vt * Math.PI * 2 * n),
      };
    }
    case 'phantomDash': {
      // Draw stance, flash THROUGH the boss, hold with the back turned, then dash back to contact.
      const through = gap * 2 + 0.05;
      if (vt < 0.22) return { dx: -0.03 * easeOutCubic(vt / 0.22), y: 0 };
      if (vt < 0.32) return { dx: lerp(-0.03, through, easeOutCubic(seg(vt, 0.22, 0.32))), y: 0 };
      if (vt < 0.86) return { dx: through, y: 0 };
      return { dx: lerp(through, 0, easeInOutQuad(seg(vt, 0.86, 1))), y: -0.06 * Math.sin(Math.PI * seg(vt, 0.86, 1)) };
    }
    case 'drillSpin': {
      // Pull back, corkscrew forward shaking with each drill hit, then recoil.
      const push = Math.sin(Math.PI * seg(vt, 0.12, 0.95));
      return { dx: -0.02 * Math.sin(Math.PI * seg(vt, 0, 0.12)) + 0.035 * push + 0.004 * Math.sin(vt * 60) * push, y: base };
    }
    case 'heelDrop': {
      // Flip above the juggled boss, axe-kick it, follow it down to the floor.
      const peak = HERO_AIR_Y - 0.12;
      if (vt < h - 0.1) return { dx: 0.01 * seg(vt, 0, h), y: lerp(base, peak, easeOutCubic(seg(vt, 0, h - 0.1))) };
      if (vt < h) return { dx: 0.015, y: lerp(peak, HERO_AIR_Y + 0.04, easeInCubic(seg(vt, h - 0.1, h))) };
      if (vt < h2) return { dx: 0.015, y: lerp(HERO_AIR_Y + 0.04, 0, easeInCubic(seg(vt, h, h2))) };
      return { dx: 0.015 * (1 - seg(vt, h2, 1)), y: 0 };
    }
    case 'cloneRush':
      // Hero holds the middle while the clones pile in; small jitter on every blow.
      return { dx: 0.01 * Math.sin(vt * Math.PI * beat.hits * 2), y: base - 0.03 * Math.abs(Math.sin(vt * Math.PI * beat.hits)) };
    case 'spiralOrb':
      // Pull back to grow the orb, then grind it into the boss and follow the launch up.
      if (vt < h2) return { dx: -0.03 * Math.sin(Math.PI * seg(vt, 0, h - 0.05)) + 0.03 * seg(vt, h - 0.1, h), y: 0 };
      return { dx: 0.03, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2, 1)) };
    case 'kiBeam':
    case 'hollowOrb':
      return beamOffset(vt, backSpan, base, range);
    case 'flowingDance':
      // Water flows: a gentle sine glide in and out of reach.
      return { dx: 0.03 * Math.sin(vt * Math.PI * 2), y: base - 0.05 * Math.sin(vt * Math.PI * 3) * Math.sin(Math.PI * vt) };
    case 'tripleTornado': {
      // Spin in place, then ride the tornado up with the boss.
      const rise = seg(vt, h - 0.05, 1);
      return { dx: 0, y: HERO_AIR_Y * easeOutCubic(rise) - 0.08 * Math.sin(Math.PI * rise) };
    }
    case 'grappleSpin':
      // Hook on, swing in an arc over the boss's head, land back on the contact line.
      return { dx: 0.05 * Math.sin(Math.PI * vt), y: base - 0.14 * Math.sin(Math.PI * vt) };
    case 'earthSpikes':
      // Clap, slap the floor, then leap after the speared boss.
      if (vt < h2) return { dx: -0.015 * Math.sin(Math.PI * seg(vt, 0, h)), y: 0 };
      return { dx: 0.01, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2 + 0.05, 1)) };
    case 'tiaraDisc':
      // Step back for the throw, then catch the returning disc.
      return { dx: -0.03 * Math.sin(Math.PI * vt), y: base - 0.03 * Math.sin(Math.PI * vt) };
    case 'flameTiger': {
      // Low draw, then ride the rising flame up with the boss.
      const rise = seg(vt, h - 0.08, 1);
      return { dx: 0.02 * Math.sin(Math.PI * vt), y: HERO_AIR_Y * easeOutCubic(rise) - 0.08 * Math.sin(Math.PI * rise) };
    }
    case 'godspeedBlink': {
      // Blinks: snap between front, above and behind the boss, one spot per hit, then settle.
      const n = Math.max(1, beat.hits);
      const k = Math.min(n - 1, Math.floor(vt * n));
      const spots = [[0.02, 0], [0.06, -0.12], [-0.02, -0.06], [0.08, -0.03]] as const;
      const [sx, sy] = spots[k % spots.length];
      const settle = seg(vt, 0.9, 1);
      return { dx: lerp(sx, 0, settle), y: lerp(base + sy, base, settle) };
    }
    case 'chidoriLance':
      // Charge low with the crackling hand, run it through the boss, ease back.
      if (vt < h - 0.04) return { dx: -0.04 * easeOutCubic(seg(vt, 0, h - 0.04)), y: 0 };
      return { dx: lerp(-0.04, 0.05, easeOutCubic(seg(vt, h - 0.04, h + 0.06))) * (1 - seg(vt, 0.85, 1)), y: 0 };
    case 'seriousPunch':
      // Wind back almost lazily, one step in, then hop after the flying boss.
      if (vt < h) return { dx: -0.03 * easeOutCubic(seg(vt, 0, h - 0.05)) + 0.05 * seg(vt, h - 0.05, h), y: 0 };
      return { dx: 0.02, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2 + 0.1, 1)) };
    case 'glacierWall':
      // Stamp the floor, then ride the glacier up.
      if (vt < h2) return { dx: -0.02 * Math.sin(Math.PI * seg(vt, 0, h)), y: 0 };
      return { dx: 0.01, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2, 1)) };
    case 'meteorFist':
      // Planted stance, shaking with the punch rain.
      return { dx: 0.008 * Math.sin(vt * Math.PI * beat.hits * 3), y: base - (beat.air ? 0.02 * Math.sin(vt * Math.PI) : 0) };
    case 'shadowRise':
      // Palm to the floor while the shadows gather, then ride them up after the boss.
      if (vt < h2) return { dx: -0.02 * Math.sin(Math.PI * seg(vt, 0, h)), y: 0 };
      return { dx: 0.01, y: HERO_AIR_Y * easeOutCubic(seg(vt, h2, 1)) };
    case 'chainLash':
    case 'dragonCoil': {
      // Whip / coil upward and rise with the hooked boss.
      const rise = seg(vt, h - 0.06, 1);
      return { dx: 0.015 * Math.sin(Math.PI * vt), y: HERO_AIR_Y * easeOutCubic(rise) - 0.07 * Math.sin(Math.PI * rise) };
    }
    case 'plumBlossom':
      return { dx: 0.01 * Math.sin(vt * Math.PI * beat.hits * 2), y: base - (beat.air ? 0.02 * Math.sin(Math.PI * vt) : 0) };
    case 'cardStorm':
      // Hop back to throw from range.
      return { dx: -0.03 * Math.sin(Math.PI * vt), y: base - (beat.air ? 0.02 * Math.sin(Math.PI * vt) : 0) };
    case 'chronoSlash':
      // Freeze in place, then everything resolves in one instant.
      return { dx: vt < 0.55 ? 0.02 * easeOutCubic(seg(vt, 0, 0.3)) : 0.02 * (1 - seg(vt, 0.55, 1)), y: base };
    case 'giantPalm':
      if (vt < h) return { dx: -0.02 * easeOutCubic(seg(vt, 0, h)), y: 0 };
      return { dx: lerp(-0.02, 0.03, easeOutCubic(seg(vt, h, h + 0.1))) * (1 - seg(vt, 0.85, 1)), y: 0 };
    case 'rocketPunch':
      // Brace and recoil as the fist launches.
      return { dx: -0.04 * Math.sin(Math.PI * seg(vt, 0, h + 0.1)), y: 0 };
    case 'thrust':
      return {
        dx: -0.025 * Math.sin(Math.PI * seg(vt, 0, h - 0.08)) + 0.035 * Math.sin(Math.PI * seg(vt, h - 0.12, 1)),
        y: base,
      };
    case 'rushJab':
      return { dx: 0.012 * Math.sin(vt * Math.PI * beat.hits * 2), y: base - (beat.air ? 0.02 * Math.sin(vt * Math.PI) : 0) };
    case 'slashFlat':
      return { dx: 0.025 * Math.sin(Math.PI * seg(vt, h - 0.15, 1)), y: base };
    case 'slashDown':
      return { dx: 0.01 * Math.sin(Math.PI * vt), y: base - (beat.air ? 0.03 : 0.07) * Math.sin(Math.PI * seg(vt, 0, h + 0.15)) };
    case 'slashUp':
      return { dx: 0, y: base - 0.1 * Math.sin(Math.PI * seg(vt, h - 0.1, 1)) };
    case 'uppercut':
      return { dx: 0.01 * Math.sin(Math.PI * vt), y: HERO_AIR_Y * easeOutCubic(seg(vt, h - 0.08, 1)) };
    case 'spinSlash':
      return { dx: 0, y: base - 0.09 * Math.sin(Math.PI * vt) };
    case 'roundKick':
      return { dx: 0.01 * Math.sin(Math.PI * vt), y: base - 0.05 * Math.sin(Math.PI * vt) };
    case 'diveSlam': {
      const peak = beat.air ? HERO_AIR_Y - 0.05 : HERO_AIR_Y - 0.02;
      if (vt < h - 0.16) return { dx: -0.01 * Math.sin(Math.PI * seg(vt, 0, h)), y: lerp(base, peak, easeOutCubic(seg(vt, 0, h - 0.16))) };
      if (vt < h) return { dx: 0.02 * seg(vt, h - 0.16, h), y: lerp(peak, 0, easeInCubic(seg(vt, h - 0.16, h))) };
      return { dx: 0.02 * (1 - seg(vt, h, 1)), y: 0 };
    }
    case 'finisher': {
      // The last beat: whatever comes next, the hero is where it belongs.
      if (beamFinisher) return beamOffset(vt, backSpan, base, { from: range.from, to: true });
      if (profile === 'ground' || profile === 'buster') {
        // Crouch, then a dash-through strike.
        const dx = vt < h ? -0.025 * easeOutCubic(seg(vt, 0, h - 0.1)) : lerp(-0.025, 0.05, easeOutCubic(seg(vt, h, h + 0.15)));
        return { dx, y: vt < h ? lerp(base, 0, seg(vt, 0, h - 0.2)) : 0 };
      }
      // jump / slam: rise above the boss, then cleave straight down onto it.
      const peak = profile === 'slam' ? -0.46 : -0.4;
      if (vt < h - 0.12) return { dx: -0.03 * easeOutCubic(seg(vt, 0, h - 0.12)), y: lerp(base, peak, easeOutCubic(seg(vt, 0, h - 0.12))) };
      if (vt < h) return { dx: lerp(-0.03, 0.03, seg(vt, h - 0.12, h)), y: lerp(peak, 0, easeInCubic(seg(vt, h - 0.12, h))) };
      return { dx: 0.03, y: 0 };
    }
  }
  return { dx: 0, y: base };
}

/** Boss height while being juggled: launched by an uppercut, floats during air beats, slammed by a dive. */
function bossBeatY(beat: ComboTimelineBeat, vt: number): number {
  const h = beat.localHits[0];
  const h2 = beat.localHits[beat.localHits.length - 1];
  if (beat.move === 'uppercut') return vt < h ? 0 : BOSS_AIR_Y * easeOutCubic(seg(vt, h, 1));
  if (LAUNCH_MOVES.has(beat.move)) {
    // Thrown well above the juggle line (big launch), then floats back down onto it.
    const from = beat.move === 'quakeStomp' || beat.move === 'spiralOrb' || beat.move === 'earthSpikes' || beat.move === 'glacierWall' || beat.move === 'shadowRise' ? h2 : h;
    if (vt < from) return 0;
    const k = seg(vt, from, 1);
    return BOSS_AIR_Y * easeOutCubic(k) - 0.16 * Math.sin(Math.PI * k);
  }
  if (beat.move === 'heelDrop') {
    if (vt < h) return BOSS_AIR_Y - 0.02 * Math.sin(vt * Math.PI * 2);
    if (vt < h2) return BOSS_AIR_Y * (1 - easeInCubic(seg(vt, h, h2)));
    const k = seg(vt, h2, 1);
    return -0.1 * Math.sin(Math.PI * Math.min(1, k * 1.6)) * (1 - k); // ground bounce
  }
  if (beat.move === 'aerialRave') {
    // Rattled by every pass.
    return BOSS_AIR_Y - 0.03 * Math.abs(Math.sin(vt * Math.PI * beat.hits));
  }
  if (beat.move === 'diveSlam' || (beat.move === 'finisher' && beat.air)) {
    if (!beat.air) return 0;
    if (vt < h) return BOSS_AIR_Y * (1 - easeInCubic(seg(vt, h - 0.2, h)));
    const k = seg(vt, h, 1);
    return -0.07 * Math.sin(Math.PI * Math.min(1, k * 2)) * (1 - k); // floor bounce
  }
  if (beat.air) return BOSS_AIR_Y - 0.025 * Math.sin(vt * Math.PI * 2);
  return 0;
}

export function computeCombatSnapshot(params: {
  progress: number;
  attacker: 'hero' | 'boss';
  isStageClear: boolean;
  isRangedBossSkill?: boolean;
  keyboardOpen?: boolean;
  reducedMotion?: boolean;
  /** Hero skill motion; decides a close finisher: jump cleave / slam / dash-through. */
  heroMotion?: MotionArchetype;
  /** Combo counter: the boss swings first, the hero dodges up and air-dashes in. */
  counter?: boolean;
  /** Ultimate: bigger launch and shake. */
  isUlti?: boolean;
  /** Melee route; defaults to a base-form combo for the hero motion. */
  combo?: ComboScript;
  /** Distance between hero and boss at contact, as a fraction of the arena width. */
  contactGap?: number;
  /** Boss turn only: the rage meter was full, the boss fires its ultimate (longer, four blows). */
  bossUltimate?: boolean;
  /** Boss turn only: the move, which sets the rhythm of its three blows. */
  bossSkill?: BossSkillId;
  /** Hero turn only: a heavy blow that knocks the boss off its feet at the end of the combo. */
  knockdown?: boolean;
  /** Hero turn only: forces a beam finisher (a script built by buildComboScript already says so itself). */
  beamFinisher?: boolean;
  /** Hero turn only: how long the combo lasts on screen; blows too close together to follow then share a swing. */
  comboMs?: number;
}): CombatSnapshot {
  const {
    progress,
    attacker,
    isStageClear,
    isRangedBossSkill: ranged = false,
    keyboardOpen = false,
    reducedMotion = false,
    heroMotion,
    counter = false,
    isUlti = false,
  } = params;

  const p = clamp01(progress);
  const heroBaseX = keyboardOpen ? 0.20 : 0.22;
  const bossBaseX = keyboardOpen ? 0.80 : 0.78;
  const heroDefeatedEnd = isStageClear && attacker === 'hero';

  if (reducedMotion) {
    let beat: MeleeBeat = 'idle';
    let heroPose: CombatActorPose = 'idle';
    let bossPose: BossActorPose = heroDefeatedEnd && p === 1 ? 'defeated' : 'idle';

    if (p > 0 && p < 0.28) {
      beat = 'approach';
    } else if (p >= 0.28 && p < 0.66) {
      beat = 'strike';
      if (attacker === 'hero') {
        heroPose = 'attack';
        if (p >= 0.48) {
          bossPose = isStageClear ? 'defeated' : 'hit';
        }
      } else {
        bossPose = 'attack';
        if (p >= 0.48) {
          heroPose = ranged ? 'stunned' : 'hit';
        }
      }
    } else if (p >= 0.66 && p < 1) {
      beat = 'retreat';
      if (heroDefeatedEnd) {
        bossPose = 'defeated';
      }
    }

    return {
      beat,
      heroX: heroBaseX,
      bossX: bossBaseX,
      heroYOffset: 0,
      bossYOffset: 0,
      heroPose,
      bossPose,
      shakePx: 0,
      ...NO_COMBO_FIELDS,
    };
  }

  if (p === 0 || p === 1) {
    return {
      beat: 'idle',
      heroX: heroBaseX,
      bossX: bossBaseX,
      heroYOffset: 0,
      bossYOffset: 0,
      heroPose: 'idle',
      bossPose: p === 1 && heroDefeatedEnd ? 'defeated' : 'idle',
      shakePx: 0,
      ...NO_COMBO_FIELDS,
    };
  }

  // The keyboard-open arena is only ~72px tall on phones: keep jumps inside it.
  const lift = keyboardOpen ? 0.4 : 1;

  if (attacker === 'hero') {
    const given = params.combo ?? buildComboScript({
      form: 0,
      skillId: DEFAULT_SKILL_FOR_MOTION[heroMotion ?? 'slash'],
      isStageClear,
    });
    const profile = heroMotionProfile(heroMotion);
    const forceBeam = Boolean(params.beamFinisher) && !given.beats[given.beats.length - 1]?.beam;
    const script = forceBeam ? { ...given, beats: given.beats.map((b, i) => (i === given.beats.length - 1 ? { ...b, beam: true } : b)) } : given;
    const tl = buildComboTimeline(script, counter);
    const gap = Math.min(0.22, Math.max(0.07, params.contactGap ?? 0.11));
    const big = isStageClear || isUlti;
    // Every landed hit shoves the boss a little; the hero keeps pressing forward with it.
    const shove = Math.min(0.05, tl.hitAt.reduce((sum, h) => sum + seg(p, h, h + 0.03), 0) * 0.006);
    const hitIndex = tl.hitAt.filter((h) => p >= h).length;

    let heroX = heroBaseX;
    let heroY = 0;
    let heroPose: CombatActorPose = 'idle';
    let bossX = bossBaseX + shove;
    let bossY = 0;
    let bossPose: BossActorPose = hitIndex > 0 ? 'stunned' : 'idle';
    let shakePx = 0;
    let heroMove: HeroMove | null = null;
    let heroMoveT = 0;
    let heroPoseT = 0;
    let heroAlt = false;
    let heroFlip = 0;
    let heroTravel: CombatSnapshot['heroTravel'] = null;
    let heroBodyMove: HeroMove | null = null;
    let heroAir = false;
    let beatIndex = -1;
    let hitPulse = 0;
    let beat: MeleeBeat;
    const contactX = bossBaseX + shove - gap;

    if (p < tl.approachEnd) {
      beat = 'approach';
      const a = p / tl.approachEnd;
      heroPose = 'dash';
      heroPoseT = a;
      if (counter) {
        // Boss lunges first; hero back-flips clear, then air-dashes in (Mega Man X dodge).
        const lunge = Math.sin(clamp01(a / 0.7) * Math.PI);
        bossX = bossBaseX - 0.07 * lunge;
        bossPose = a < 0.7 ? 'attack' : 'idle';
        if (a < 0.5) {
          const t = easeOutCubic(a / 0.5);
          heroX = heroBaseX - 0.05 * t;
          heroY = -0.26 * t;
        } else {
          const t = easeOutCubic((a - 0.5) / 0.5);
          heroX = lerp(heroBaseX - 0.05, contactX, t);
          heroY = -0.26 * (1 - t);
        }
      } else {
        const t = easeInOutQuad(a);
        heroX = lerp(heroBaseX, contactX, t);
        heroY = -0.05 * Math.sin(t * Math.PI);
      }
    } else if (p < tl.strikeEnd) {
      beatIndex = tl.beats.findIndex((b) => p < b.end);
      if (beatIndex < 0) beatIndex = tl.beats.length - 1;
      const cur = tl.beats[beatIndex];
      const stop = hitStopTime((p - cur.start) / (cur.end - cur.start), cur);
      hitPulse = stop.pulse;
      heroMove = cur.move;
      heroMoveT = stop.vt;
      const beam = isBeamBeat(cur);
      if (beam && cur.move === 'finisher') heroBodyMove = 'kiBeam';
      const body = heroBodyMove ?? cur.move;
      if (HELD_MOVES.has(body)) {
        heroPoseT = heldPhase(stop.vt, cur.localHits);
      } else {
        const beatMs = (params.comboMs ?? 0) * (cur.end - cur.start) * (1 - cur.freezes.reduce((a, b) => a + b, 0));
        // A launch or a landing is one motion of the whole body, however many blows it counts for.
        const once = LAUNCH_MOVES.has(cur.move) || LANDING_MOVES.has(cur.move);
        const swing = strikePhase(stop.vt, once ? [cur.localHits[0]] : swingHits(cur.localHits, beatMs));
        heroPoseT = swing.t;
        heroAlt = swing.hit % 2 === 1;
      }
      const backSpan = heroBaseX - contactX;
      const offsetAt = (i: number, vt: number) => {
        const at = tl.beats[i];
        const off = heroBeatOffset(at, vt, profile, gap, backSpan, Boolean(at.beam), {
          from: isBeamBeat(tl.beats[i - 1]), to: isBeamBeat(tl.beats[i + 1]),
        });
        if (!script.pierce || isBeamBeat(at)) return off;
        if (at.move === 'finisher') return finisherThrough(at, vt, off, gap);
        return PIERCE_MOVES.has(at.move) ? pierceOffset(at, vt, off, gap) : off;
      };
      const off = offsetAt(beatIndex, stop.vt);
      if (beatIndex > 0 && stop.vt < SEAM) {
        // A beat rarely ends exactly where the next one starts: carry the difference over instead of jumping it.
        const was = offsetAt(beatIndex - 1, 1);
        const starts = offsetAt(beatIndex, 0);
        const left = 1 - easeInOutSine(stop.vt / SEAM);
        off.dx += (was.dx - starts.dx) * left;
        off.y += (was.y - starts.y) * left;
      }
      heroX = contactX + off.dx;
      heroY = off.y;
      heroPose = stop.vt < cur.localHits[0] - 0.1 ? 'windup' : 'attack';
      if (beam && !isBeamBeat(tl.beats[beatIndex - 1]) && stop.vt < BEAM_BACK_END) {
        heroPose = 'dash';
        heroTravel = 'backdash';
        heroPoseT = stop.vt / BEAM_BACK_END;
      } else if (beam && cur.move !== 'finisher' && !isBeamBeat(tl.beats[beatIndex + 1]) && stop.vt > BEAM_CLOSE_FROM) {
        heroPose = 'dash';
        // The middle of the rush: its first frames turn the standing hero side-on, which it already is.
        heroPoseT = 0.3 + 0.7 * seg(stop.vt, BEAM_CLOSE_FROM, 1);
      }
      // The launches, the landings and the air rave leave and meet the floor inside their own swing.
      heroAir = heroY < AIRBORNE_Y && !beam && (cur.move === 'finisher' ? heroPoseT < 0.5 : AIR_MOVES.has(cur.move) && cur.move !== 'aerialRave');
      bossY = bossBeatY(cur, stop.vt);
      bossX = bossBaseX + shove + hitPulse * (cur.move === 'drillSpin' || cur.move === 'kiBeam' || cur.move === 'meteorFist' ? 0.024 : cur.move === 'seriousPunch' ? 0.04 : 0.014);
      if (hitPulse > 0.1 || bossY < -0.03) bossPose = 'hit';
      const lastHit = cur.localHits[cur.localHits.length - 1];
      if (isStageClear && cur.move === 'finisher' && stop.vt >= lastHit) bossPose = 'defeated';
      beat = hitPulse > 0 ? 'hitstop' : 'strike';
      if (hitPulse > 0) {
        // A decaying wobble instead of a ±amp square wave, which jumped the whole arena between frames.
        const amp = cur.move === 'finisher' ? (big ? 6 : 5) : cur.move === 'diveSlam' ? 4 : 2.5;
        shakePx = amp * hitPulse * Math.cos((1 - hitPulse) * Math.PI * 3);
      }
    } else {
      beat = 'retreat';
      const k = (p - tl.strikeEnd) / (1 - tl.strikeEnd);
      const last = tl.beats[tl.beats.length - 1];
      const backSpan = heroBaseX - contactX;
      const closing = heroBeatOffset(last, 1, profile, gap, backSpan, Boolean(last.beam));
      const end = script.pierce && !isBeamBeat(last) ? finisherThrough(last, 1, closing, gap) : closing;
      const startX = contactX + end.dx;
      const far = Math.abs(startX - heroBaseX) > 0.05;
      // Thrown back at one speed, turning as it rises and falls, feet down exactly as it arrives; a short slide after.
      const air = far ? clamp01(k / FLIGHT) : 1;
      const ground = far ? seg(k, FLIGHT, 1) : k;
      const t = far ? 0.97 * air + 0.03 * easeOutCubic(ground) : easeInOutSine(k);
      heroX = lerp(startX, heroBaseX, t);
      heroY = far ? lerp(end.y, 0, air) - 0.2 * 4 * air * (1 - air) : lerp(end.y, 0, t);
      heroPose = 'dash';
      if (far && air < 1) {
        heroFlip = air;
        heroTravel = 'flip';
        heroPoseT = air;
      } else {
        // A beam was fired from home already: no somersault on the spot, the hero lets its weight down and turns to the front.
        heroTravel = 'land';
        heroPoseT = ground;
      }
      // An ultimate's payload is still landing here: the boss stays under it. Thrown into the air, it hung above the
      // blast and the greatest blow of the fight burst on an empty floor.
      const kb = isUlti ? knockback(k, 0.015, 0.03) : knockback(k, isStageClear ? 0.09 : 0.05, isStageClear ? 0.3 : 0.12);
      bossX = bossBaseX + shove * (1 - t) + kb.dx;
      bossY = kb.dy;
      bossPose = isStageClear ? 'defeated' : params.knockdown ? 'fall' : k < 0.2 ? 'hit' : 'idle';
    }

    return {
      beat,
      heroX: Math.max(0.12, heroX),
      bossX: Math.min(0.885, bossX),
      heroYOffset: Math.min(0, heroY) * lift,
      bossYOffset: Math.min(0, bossY) * lift,
      heroPose,
      bossPose,
      shakePx,
      heroMove,
      heroMoveT,
      heroPoseT,
      heroAlt,
      heroFlip,
      heroTravel,
      heroBodyMove,
      heroAir,
      beatIndex,
      hitIndex,
      hitPulse,
    };
  }

  if (params.bossUltimate) return bossUltimateSnapshot(p, heroBaseX, bossBaseX, lift);

  const bossHits = bossAttackHits(params.bossSkill);
  const hitIndex = bossHits.filter((hit) => p >= hit).length;
  const hitPulse = Math.max(0, ...bossHits.map((hit) => 1 - Math.abs(p - hit) / 0.045));
  const beat: MeleeBeat = p < 0.28 ? 'approach' : p < 0.74 ? hitPulse > 0 ? 'hitstop' : 'strike' : 'retreat';
  const impactK = p >= bossHits[0] ? (p - bossHits[0]) / (1 - bossHits[0]) : -1;
  // Boss attacks: the hero tries to jump clear, is too late, gets blasted and launched.
  const targetX = ranged ? bossBaseX - 0.08 : heroBaseX + Math.min(0.22, Math.max(0.07, params.contactGap ?? 0.11)) + 0.02;
  let bossX = bossBaseX;
  let bossY = 0;
  let bossPose: BossActorPose = 'idle';
  let heroX = heroBaseX;
  let heroY = 0;
  let heroPose: CombatActorPose = 'idle';

  if (p < 0.1) {
    // Gồng: the boss tenses up and gathers power before it moves.
    bossPose = 'flex';
  } else if (p < 0.28) {
    const t = easeOutCubic((p - 0.1) / 0.18);
    bossX = lerp(bossBaseX, targetX, t);
    bossPose = ranged ? 'windup' : 'dash';
    bossY = ranged ? 0 : -Math.sin(t * Math.PI) * 0.05;
  } else if (p < 0.74) {
    bossX = targetX - 0.025 * hitPulse;
    bossPose = hitPulse > 0 ? 'attack' : 'windup';
  } else {
    const t = easeOutCubic((p - 0.74) / 0.26);
    bossX = lerp(targetX, bossBaseX, t);
    bossPose = 'dash';
  }

  if (p >= 0.3 && p < 0.48) {
    heroY = -0.1 * Math.sin(((p - 0.3) / 0.18) * Math.PI * 0.5); // late dodge attempt
    heroPose = 'dash';
  }
  if (impactK >= 0) {
    const kb = knockback(impactK, -0.07, 0.24);
    heroX = heroBaseX + kb.dx - hitPulse * 0.018;
    heroY = kb.dy - hitPulse * 0.04;
    heroPose = hitPulse > 0 ? 'hit' : impactK < 0.7 ? (ranged ? 'stunned' : 'hit') : 'idle';
  }

  return {
    beat,
    heroX,
    bossX,
    heroYOffset: heroY * lift,
    bossYOffset: bossY * lift,
    heroPose,
    bossPose,
    shakePx: hitPulse > 0 ? (hitIndex % 2 ? -1 : 1) * 7 * hitPulse : 0,
    ...NO_COMBO_FIELDS,
    hitIndex,
    hitPulse,
  };
}

/**
 * Boss ultimate: the boss stays home and powers up (flex, lifting off the floor), unleashes four blows that
 * throw the hero across the arena, then gloats (laugh) while the hero is still down.
 */
function bossUltimateSnapshot(p: number, heroBaseX: number, bossBaseX: number, lift: number): CombatSnapshot {
  const hits = BOSS_ULTIMATE_HITS;
  const hitIndex = hits.filter((hit) => p >= hit).length;
  const hitPulse = Math.max(0, ...hits.map((hit) => 1 - Math.abs(p - hit) / 0.035));
  const beat: MeleeBeat = p < 0.38 ? 'approach' : p < 0.88 ? hitPulse > 0 ? 'hitstop' : 'strike' : 'retreat';
  let bossPose: BossActorPose;
  let bossY = 0;
  if (p < 0.38) {
    bossPose = 'flex';
    bossY = -0.05 * easeOutCubic(p / 0.38);
  } else if (p < 0.46) {
    bossPose = 'windup';
    bossY = -0.05;
  } else if (p < 0.88) {
    bossPose = hitPulse > 0 ? 'attack' : 'windup';
    bossY = -0.05 * (1 - (p - 0.46) / 0.42);
  } else {
    bossPose = 'laugh';
  }
  let heroX = heroBaseX;
  let heroY = 0;
  let heroPose: CombatActorPose = p >= 0.3 && p < hits[0] ? 'stunned' : 'idle';
  if (p >= hits[0]) {
    const k = (p - hits[0]) / (1 - hits[0]);
    const kb = knockback(k, -0.09, 0.3);
    heroX = heroBaseX + kb.dx - hitPulse * 0.02;
    heroY = kb.dy - hitPulse * 0.05;
    heroPose = hitPulse > 0 ? 'hit' : k < 0.8 ? 'stunned' : 'idle';
  }
  return {
    beat,
    heroX,
    bossX: bossBaseX,
    heroYOffset: heroY * lift,
    bossYOffset: bossY * lift,
    heroPose,
    bossPose,
    shakePx: hitPulse > 0 ? (hitIndex % 2 ? -1 : 1) * (hitIndex === hits.length ? 12 : 8) * hitPulse : p < 0.38 ? (Math.floor(p * 90) % 2 ? 1 : -1) * 1.2 : 0,
    ...NO_COMBO_FIELDS,
    hitIndex,
    hitPulse,
  };
}

export function isBossClearedAtStep(
  completedBefore: number,
  bossSizes: readonly number[],
  currentBossSealsAfter: readonly SealStatus[],
): boolean {
  if (
    !Number.isFinite(completedBefore) ||
    completedBefore < 0 ||
    bossSizes.length === 0 ||
    currentBossSealsAfter.length === 0
  ) {
    return false;
  }

  let end = 0;
  let foundStageEnd: number | null = null;
  for (let index = 0; index < bossSizes.length; index++) {
    end += bossSizes[index];
    if (completedBefore < end) {
      foundStageEnd = end;
      break;
    }
  }

  if (foundStageEnd === null || completedBefore + 1 !== foundStageEnd) {
    return false;
  }

  return currentBossSealsAfter.every((seal) => seal === 'broken' || seal === 'restored');
}

export function createBattleClock(startTimeMs: number): BattlePauseState {
  return {
    startTimeMs,
    pausedAtMs: null,
    totalPausedMs: 0,
  };
}

export function pauseBattleClock(state: BattlePauseState, nowMs: number): BattlePauseState {
  if (state.pausedAtMs !== null) {
    return state;
  }
  return {
    ...state,
    pausedAtMs: nowMs,
  };
}

export function resumeBattleClock(state: BattlePauseState, nowMs: number): BattlePauseState {
  if (state.pausedAtMs === null) {
    return state;
  }
  const pausedDuration = Math.max(0, nowMs - state.pausedAtMs);
  return {
    ...state,
    pausedAtMs: null,
    totalPausedMs: state.totalPausedMs + pausedDuration,
  };
}

/** Why the lesson clock is held: the answer was right (until the next word shows), a stage-clear ultimate, a cut-away. */
export type ClockHold = 'answer' | 'stageClear' | 'cutaway';

/** Holds stack: the clock stops with the first one and runs again only when the last is released. */
export function holdBattleClock(
  state: BattlePauseState,
  holds: ReadonlySet<ClockHold>,
  reason: ClockHold,
  nowMs: number,
): { state: BattlePauseState; holds: ReadonlySet<ClockHold> } {
  if (holds.has(reason)) return { state, holds };
  const next = new Set(holds).add(reason);
  return { state: holds.size === 0 ? pauseBattleClock(state, nowMs) : state, holds: next };
}

export function releaseBattleClock(
  state: BattlePauseState,
  holds: ReadonlySet<ClockHold>,
  reason: ClockHold,
  nowMs: number,
): { state: BattlePauseState; holds: ReadonlySet<ClockHold> } {
  if (!holds.has(reason)) return { state, holds };
  const next = new Set(holds);
  next.delete(reason);
  return { state: next.size === 0 ? resumeBattleClock(state, nowMs) : state, holds: next };
}

export function getEffectiveElapsedMs(state: BattlePauseState, nowMs: number): number {
  const effectiveNow = state.pausedAtMs !== null ? state.pausedAtMs : nowMs;
  return Math.max(0, effectiveNow - state.startTimeMs - state.totalPausedMs);
}
