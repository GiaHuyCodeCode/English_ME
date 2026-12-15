// Each hero's own effect colours: [dark, main, hot]. Battle effects, titles and auras use these; the
// roster's primaryColor still drives the lobby, leaderboard and chibi art. Grouped by the planned 24 schools.
// hero-palettes.test.mjs keeps every pair apart and every ramp readable on the night arena.

import { formLookFor } from '../../../lib/form-looks';

export type HeroPalette = readonly [dark: string, main: string, hot: string];

export const HERO_PALETTE: Readonly<Record<string, HeroPalette>> = {
  // Hơi Thở Diệt Quỷ
  water_breather: ['#062a4f', '#1479d1', '#8ff0ff'],
  flame_pillar: ['#7a2600', '#ff8800', '#fff3a0'],
  thunder_ronin: ['#1a1400', '#ffd60a', '#fffbe0'],
  emerald_saber: ['#12301f', '#52b788', '#f1fff7'],
  crimson_moon: ['#3b0030', '#e8007a', '#ffd36b'],
  sun_breath: ['#3b0006', '#e01e24', '#ff8f1f'],
  mist_breath: ['#2c4a55', '#8fd8e8', '#f2feff'],
  insect_breath: ['#2e0f52', '#9b5de5', '#f1d9ff'],
  love_breath: ['#5e0a3c', '#ff4fa3', '#d9ff8a'],
  lunar_samurai: ['#1b0036', '#5a3fd9', '#ffb3f0'],
  // Nhãn Thuật & Chakra
  spiral_ninja: ['#4a2a00', '#ffb703', '#8ee9ff'],
  nine_tails: ['#6b3b00', '#ff9500', '#ffd84d'],
  storm_avenger: ['#0d0b45', '#4c4cff', '#c7e6ff'],
  scarlet_sharingan: ['#2a0014', '#b5003c', '#9fb4ff'],
  // Bí Thuật Gia Tộc & Linh Thú
  beast_tamer: ['#3a2410', '#9c8250', '#ff5a36'],
  ink_painter: ['#101018', '#8a8a9a', '#f5f5f0'],
  insect_shifter: ['#101a00', '#8db600', '#e2ff4d'],
  sprout_guardian: ['#2b1a08', '#8a5a2b', '#7ddf64'],
  shadow_summoner: ['#0a0a14', '#1f6f78', '#e8e8e8'],
  // Khí Công & Tiểu Vũ Trụ
  sun_saiyan: ['#00335c', '#29d3ff', '#fff9c4'],
  ki_master: ['#3a0066', '#b14cff', '#fff36b'],
  pegasus_knight: ['#7a1f3d', '#cfe8ff', '#fff1a8'],
  dragon_emperor: ['#003d2b', '#00c48c', '#ffe066'],
  phoenix_saint: ['#3b0038', '#ff2d95', '#ffb347'],
  // Sân Khấu Tinh Tú
  moon_sailor: ['#5c2a6e', '#ff8ad8', '#fff3a6'],
  idol_mage: ['#004d4a', '#00c2ad', '#ffc1ee'],
  // Ma Pháp Kỵ Sĩ Đoàn
  black_clover: ['#0e0e0e', '#8b0000', '#ff4040'],
  wind_yuno: ['#0b4f3a', '#5cffb0', '#fffbd1'],
  devil_hunter: ['#050505', '#5b3a99', '#ff5470'],
  story_reader: ['#1d2a7a', '#4d7cff', '#d9e4ff'],
  // Đại Pháp Sư Nguyên Tố
  fire_fairy: ['#4d1400', '#ff7a1a', '#8ee3ff'],
  reincarnated_mage: ['#202040', '#8f9bd8', '#fff0c2'],
  returner_magic: ['#251357', '#a56bff', '#7fffd4'],
  slime_king: ['#003a66', '#00c2e0', '#c8fff2'],
  solar_flux: ['#7a4a00', '#ffc400', '#ffffff'],
  // Lãnh Địa & Phá Luật
  infinity_sorcerer: ['#0a0626', '#5a4bff', '#ff4d6d'],
  abyss_king: ['#240000', '#8f0f0f', '#f2e2c4'],
  dream_swordsman: ['#1e1433', '#a78bfa', '#e9ffd6'],
  time_sage: ['#2b2400', '#e6c200', '#8cff66'],
  time_leaper: ['#120018', '#7b2f99', '#cfcfff'],
  // Trừ Tà & Hỏa Ngục
  spirit_medium: ['#2a1040', '#8e6bbf', '#ffd166'],
  blue_exorcist: ['#001a52', '#006dff', '#7df9ff'],
  void_reaper: ['#1a0526', '#7a1fa2', '#ff6b6b'],
  // Giải Phóng Bankai
  soul_swordsman: ['#07070c', '#c1121f', '#3a86ff'],
  electric_cat: ['#2e1a00', '#ff9f1c', '#fff275'],
  saw_berserker: ['#2b0a00', '#d9480f', '#ffe8cc'],
  // Hải Tặc
  rubber_captain: ['#6e0b14', '#ff2a2a', '#ffffff'],
  three_sword: ['#0b1f0b', '#3f9d2f', '#f4ffb0'],
  flame_brawler: ['#240300', '#ff5a14', '#ffe100'],
  dumpling_chef: ['#001d3d', '#0077ff', '#ff8800'],
  // Giả Kim Thuật
  steel_alchemist: ['#3d2a1a', '#b07d4b', '#ffd7a0'],
  alchemist_flame: ['#3a0500', '#ff2a00', '#ffd9a0'],
  alchemy_princess: ['#3d1030', '#e879b9', '#d6ffe8'],
  // Cơ Giới & Khoa Học
  stone_scientist: ['#0e2f10', '#35c759', '#eaffb0'],
  estate_engineer: ['#2a3d2a', '#6b8fb3', '#ffd88a'],
  mecha_pilot: ['#4a0030', '#ff3d81', '#9cf6ff'],
  greatest_builder: ['#103a5c', '#00a8e8', '#ffc4e1'],
  nano_murim: ['#2b0030', '#e02bd0', '#8ff6ff'],
  // Học Viện Anh Hùng
  hero_academy: ['#00241c', '#00b35f', '#b9ff3b'],
  blast_hero: ['#1f2a12', '#ff7a00', '#ffe9c2'],
  gravity_hero: ['#4a2038', '#ff9ac1', '#b8f2ff'],
  frost_flame: ['#0c2f4a', '#38bdf8', '#ffc9a8'],
  // Siêu Cấp Một Đòn
  caped_puncher: ['#7a1010', '#ffe14a', '#ffffff'],
  hero_hunter: ['#2a0a12', '#d90429', '#ffb3c1'],
  esper_child: ['#14323b', '#33e08a', '#f0ff9e'],
  // Quyền Vương
  boxer_ghost: ['#1d2433', '#7d93ad', '#ffb3a7'],
  murim_log: ['#1f0f00', '#9c6644', '#ff2e2e'],
  iron_monk: ['#4a3800', '#d4a017', '#fff4cc'],
  barbarian_survivor: ['#2d1b0e', '#a0522d', '#e9d8a6'],
  // Niệm
  godspeed_kid: ['#0a0f3d', '#5e8bff', '#ffffff'],
  hunters_chain: ['#3a0a0a', '#c9184a', '#ffd700'],
  card_magician: ['#2d0036', '#d100d1', '#ffee32'],
  levelling_farmer: ['#1b3a00', '#70e000', '#ffbe0b'],
  // Ác Ma & Sát Thủ
  chain_hunter: ['#17171f', '#7a8299', '#ff9aa2'],
  spy_thorn: ['#14000a', '#a0153e', '#ff8fab'],
  chainsaw_heart: ['#2b1200', '#e85d04', '#adb5bd'],
  bomb_devil: ['#2a0f2e', '#b5489e', '#ffd86b'],
  // Quân Đoàn Bóng Đêm
  solo_monarch: ['#0b0221', '#4a28d9', '#59e1ff'],
  solo_iron: ['#2a0a04', '#d2452d', '#c0c0d8'],
  shadow_atomic: ['#0f0030', '#9d4edd', '#ffffff'],
  noble_vampire: ['#1a000d', '#c4005a', '#ffd6e8'],
  // Tháp Thần & Thương
  tower_bam: ['#04204d', '#1e6fd9', '#ffd24a'],
  tower_khun: ['#1b2a4a', '#9db8ff', '#e9f1ff'],
  tower_rak: ['#3a1f0b', '#b5651d', '#8ac926'],
  tower_climber: ['#3a0010', '#e5383b', '#4cc9f0'],
  spear_hero: ['#4a0a0a', '#ee6c2f', '#ffe08a'],
  // Võ Lâm Kiếm Khí
  mount_hua: ['#4a0d2e', '#ff4778', '#ffffff'],
  plum_swordsman: ['#3b2147', '#c77dff', '#f8f7ff'],
  murim_reborn: ['#050b12', '#31572c', '#b7c9e2'],
  nano_demon: ['#041f1e', '#0f9e90', '#ff9db0'],
  // Kiếm Tốc
  azure_blade: ['#052a4a', '#00a6fb', '#e8f7ff'],
  aurora_valkyrie: ['#4a1033', '#b5179e', '#caf0f8'],
  dungeon_farmer: ['#1a0a2e', '#c86bff', '#ffffff'],
  // Cuồng Chiến & Người Khổng Lồ
  steel_vanguard: ['#140000', '#9d0208', '#adb5bd'],
  sky_scout: ['#14261c', '#588157', '#dad7cd'],
  titan_heir: ['#2a1206', '#9c4a1a', '#ffb347'],
  shield_hero: ['#0d2b0d', '#2d6a4f', '#ff4d4d'],
  // Chòm Sao & Kịch Bản
  reader_omniscient: ['#0b132b', '#c3c9d6', '#ffe9a8'],
  constellation_writer: ['#1b1b1b', '#c9a23f', '#e3c8ff'],
  unordinary_ace: ['#102a12', '#38b000', '#c8b6ff'],
};

/**
 * A hero's effect colours at a given star. Evolved forms (form-looks) recolour skills to match the new look; every
 * other hero and ★1 keep their own ramp.
 */
export function heroPaletteFor(id: string | undefined, form: number): HeroPalette | undefined {
  const base = id ? HERO_PALETTE[id] : undefined;
  const fl = formLookFor(id, form);
  if (!id || !fl?.aura) return base;
  return [fl.coatDark ?? base?.[0] ?? '#1a1033', fl.aura, fl.weaponPalette?.[3] ?? base?.[2] ?? '#ffffff'];
}
