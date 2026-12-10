// Each hero's ultimate: which staging, and the three effects that fill it (see stagings.ts for what a, b and c
// do in each). Grouped by school, in the order of the roster's staging brief.
import type { UltiCast } from './stagings';

export const HERO_ULTI_CAST: Readonly<Record<string, UltiCast>> = {
  // Hơi Thở Diệt Quỷ
  water_breather: ['K12', 'bubbles', 'waveCrash', 'splash'],
  flame_pillar: ['K12', 'spiritFlame', 'fireTornado', 'flamePillar'],
  thunder_ronin: ['K1', 'sparkArc', 'swordSlash', 'lightningStrike'],
  emerald_saber: ['K12', 'leafStorm', 'tornado', 'spinSlash'],
  crimson_moon: ['K6', 'smallExplosion', 'grenade', 'fireworkBurst'],
  sun_breath: ['K12', 'spiritFlame', 'fireRing', 'meteor'],
  mist_breath: ['K1', 'poof', 'doubleSlash', 'snowflakeBurst'],
  insect_breath: ['K6', 'meleeThrust', 'butterfly', 'acidSplash'],
  love_breath: ['K6', 'whipCrack', 'spinSlash', 'healingBloom'],
  lunar_samurai: ['K1', 'shadowFlames', 'scytheReap', 'eclipse'],
  // Nhãn Thuật & Chakra
  spiral_ninja: ['K10', 'poof', 'daggerFlurry', 'manaBurst'],
  nine_tails: ['K3', 'energyDisc', 'tornado', 'smallExplosion'],
  storm_avenger: ['K7', 'stormCloud', 'lightningStrike', 'zapHit'],
  scarlet_sharingan: ['K1', 'voidOrb', 'meleeThrust', 'chainLightning'],
  // Bí Thuật Gia Tộc & Linh Thú
  beast_tamer: ['K6', 'clawSwipe', 'daggerFlurry', 'groundSlam'],
  ink_painter: ['K5', 'snake', 'shadowTendrils', 'smokeBomb'],
  insect_shifter: ['K11', 'bat', 'poisonCloud', 'sporeBurst'],
  sprout_guardian: ['K8', 'quake', 'rootSnare', 'thorns'],
  shadow_summoner: ['K5', 'summonRise', 'heavyCleave', 'darkExplosion'],
  // Khí Công & Tiểu Vũ Trụ
  sun_saiyan: ['K3', 'waterOrb', 'plasmaExplosion', 'sunburst'],
  ki_master: ['K4', 'sparkArc', 'arcaneBeam', 'plasmaExplosion'],
  pegasus_knight: ['K6', 'meleeThrust', 'starFall', 'critHit'],
  dragon_emperor: ['K12', 'geyser', 'waterJet', 'splash'],
  phoenix_saint: ['K9', 'fireRing', 'meteor', 'featherBurst'],
  // Sân Khấu Tinh Tú
  moon_sailor: ['K7', 'sunburst', 'smite', 'healAoe'],
  idol_mage: ['K4', 'hologram', 'arcaneBeam', 'fireworkBurst'],
  // Ma Pháp Kỵ Sĩ Đoàn
  black_clover: ['K9', 'shadowFlames', 'heavyCleave', 'darkExplosion'],
  wind_yuno: ['K12', 'leafStorm', 'tornado', 'featherBurst'],
  devil_hunter: ['K1', 'voidOrb', 'doubleSlash', 'darkExplosion'],
  story_reader: ['K7', 'waterOrb', 'waveCrash', 'splash'],
  // Đại Pháp Sư Nguyên Tố
  fire_fairy: ['K9', 'sparkArc', 'flamethrower', 'flamePillar'],
  reincarnated_mage: ['K7', 'stormCloud', 'lightningStrike', 'splash'],
  returner_magic: ['K11', 'runeCircle', 'magicCircle', 'manaBurst'],
  slime_king: ['K2', 'aurora', 'forceField', 'sunburst'],
  solar_flux: ['K3', 'sunburst', 'meteor', 'flamePillar'],
  // Lãnh Địa & Phá Luật
  infinity_sorcerer: ['K2', 'blackHole', 'forceField', 'voidOrb'],
  abyss_king: ['K2', 'hexSigil', 'graspingHands', 'doubleSlash'],
  dream_swordsman: ['K10', 'hexSigil', 'iceShatter', 'doubleSlash'],
  time_sage: ['K10', 'timeStop', 'daggerFlurry', 'hammerSmash'],
  time_leaper: ['K10', 'graspingHands', 'soulDrain', 'darkExplosion'],
  // Trừ Tà & Hỏa Ngục
  spirit_medium: ['K11', 'soulDrain', 'voidOrb', 'blackHole'],
  blue_exorcist: ['K9', 'spiritFlame', 'fireTornado', 'fireRing'],
  void_reaper: ['K9', 'soulDrain', 'scytheReap', 'necroSkulls'],
  // Giải Phóng Bankai
  soul_swordsman: ['K9', 'shadowFlames', 'swordSlash', 'eclipse'],
  electric_cat: ['K6', 'zapHit', 'sparkArc', 'lightningStrike'],
  saw_berserker: ['K8', 'quake', 'heavyCleave', 'dirtExplosion'],
  // Hải Tặc
  rubber_captain: ['K9', 'poof', 'groundSlam', 'cartoonPow'],
  three_sword: ['K1', 'spiritFlame', 'daggerFlurry', 'doubleSlash'],
  flame_brawler: ['K3', 'fireball', 'meteor', 'fireRing'],
  dumpling_chef: ['K6', 'spinSlash', 'meleeUppercut', 'fireTornado'],
  // Giả Kim Thuật
  steel_alchemist: ['K8', 'magicCircle', 'boulder', 'earthSpike'],
  alchemist_flame: ['K1', 'spiritFlame', 'meleeThrust', 'bigExplosion'],
  alchemy_princess: ['K11', 'energyDisc', 'hexSigil', 'holyPillar'],
  // Cơ Giới & Khoa Học
  stone_scientist: ['K2', 'laserGrid', 'forceField', 'iceShatter'],
  estate_engineer: ['K8', 'quake', 'boulder', 'waveCrash'],
  mecha_pilot: ['K9', 'energyCore', 'spearSweep', 'plasmaExplosion'],
  greatest_builder: ['K10', 'spellCharge', 'laserBolt', 'portal'],
  nano_murim: ['K10', 'hologram', 'daggerFlurry', 'empBlast'],
  // Học Viện Anh Hùng
  hero_academy: ['K6', 'whipCrack', 'sparkArc', 'tornado'],
  blast_hero: ['K7', 'smallExplosion', 'grenade', 'dirtExplosion'],
  gravity_hero: ['K7', 'boulder', 'meteor', 'quake'],
  frost_flame: ['K8', 'frostNova', 'iceSpikes', 'flamePillar'],
  // Siêu Cấp Một Đòn
  caped_puncher: ['K1', 'poof', 'bluntHit', 'nuke'],
  hero_hunter: ['K6', 'waterJet', 'whipCrack', 'critHit'],
  esper_child: ['K12', 'quake', 'tornado', 'dirtExplosion'],
  // Quyền Vương
  boxer_ghost: ['K6', 'bluntHit', 'cartoonPow', 'critHit'],
  murim_log: ['K11', 'magicMissile', 'ricochet', 'manaBurst'],
  iron_monk: ['K7', 'godRays', 'smite', 'groundSlam'],
  barbarian_survivor: ['K8', 'quake', 'heavyCleave', 'boulder'],
  // Niệm
  godspeed_kid: ['K6', 'zapHit', 'chainLightning', 'plasmaExplosion'],
  hunters_chain: ['K11', 'whipCrack', 'hexSigil', 'soulDrain'],
  card_magician: ['K11', 'vineWhip', 'daggerFlurry', 'fireworkBurst'],
  levelling_farmer: ['K9', 'sparkArc', 'groundSlam', 'dirtExplosion'],
  // Ác Ma & Sát Thủ
  chain_hunter: ['K6', 'spinSlash', 'scytheReap', 'whipCrack'],
  spy_thorn: ['K1', 'smokeBomb', 'daggerFlurry', 'cherryBlossoms'],
  chainsaw_heart: ['K9', 'smokeBomb', 'heavyCleave', 'spinSlash'],
  bomb_devil: ['K7', 'sparkArc', 'grenade', 'smallExplosion'],
  // Quân Đoàn Bóng Đêm
  solo_monarch: ['K5', 'summonRise', 'heavyCleave', 'shadowFlames'],
  solo_iron: ['K1', 'shadowFlames', 'swordSlash', 'flamePillar'],
  shadow_atomic: ['K3', 'voidOrb', 'nuke', 'sunburst'],
  noble_vampire: ['K7', 'bat', 'iceLance', 'cherryBlossoms'],
  // Tháp Thần & Thương
  tower_bam: ['K11', 'waterJet', 'thorns', 'manaBurst'],
  tower_khun: ['K2', 'aurora', 'iceCrystal', 'chainLightning'],
  tower_rak: ['K8', 'quake', 'spearSweep', 'earthSpike'],
  tower_climber: ['K7', 'shootingStars', 'spearSweep', 'dirtExplosion'],
  spear_hero: ['K4', 'sunburst', 'arcaneBeam', 'flamePillar'],
  // Võ Lâm Kiếm Khí
  mount_hua: ['K12', 'cherryBlossoms', 'daggerFlurry', 'healingBloom'],
  plum_swordsman: ['K1', 'snow', 'swordSlash', 'cherryBlossoms'],
  murim_reborn: ['K12', 'shadowFlames', 'tornado', 'dirtExplosion'],
  nano_demon: ['K10', 'laserGrid', 'swordSlash', 'empBlast'],
  // Kiếm Tốc
  azure_blade: ['K6', 'doubleSlash', 'spinSlash', 'critHit'],
  aurora_valkyrie: ['K6', 'meleeThrust', 'daggerFlurry', 'holyPillar'],
  dungeon_farmer: ['K3', 'spellCharge', 'holyPillar', 'sunburst'],
  // Cuồng Chiến & Người Khổng Lồ
  steel_vanguard: ['K9', 'shadowFlames', 'heavyCleave', 'groundSlam'],
  sky_scout: ['K6', 'spinSlash', 'doubleSlash', 'bluntHit'],
  titan_heir: ['K8', 'quake', 'groundSlam', 'dirtExplosion'],
  shield_hero: ['K11', 'forceField', 'rootSnare', 'shadowFlames'],
  // Chòm Sao & Kịch Bản
  reader_omniscient: ['K2', 'starFall', 'forceField', 'holyPillar'],
  constellation_writer: ['K5', 'ghost', 'flamethrower', 'shadowFlames'],
  unordinary_ace: ['K4', 'arcaneMissiles', 'arcaneBeam', 'magicCircle'],
};
