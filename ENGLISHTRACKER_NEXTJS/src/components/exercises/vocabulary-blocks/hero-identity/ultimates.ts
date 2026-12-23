// Each hero's ultimate: one of the 10 Ulti Director Archetypes and three themed cues (backdrop/setup,
// transition/convergence, payoff) using the 27 hue-shifted PAL.* ramps and Wave D pixelfx modules.
import type { UltiCast } from './stagings';

export const HERO_ULTI_CAST: Readonly<Record<string, UltiCast>> = {
  // 1. Hơi Thở Diệt Quỷ (breathing)
  water_breather: ['D08_FORTRESS_COUNTER', { fx: 'rain', palette: 'water', layer: 'back', at: 'screen' }, { fx: 'ripples', palette: 'ice', at: 'floor' }, { fx: 'deadCalm', palette: 'water' }],
  flame_pillar: ['D05_BEAM_OVERDRIVE', { fx: 'fireRing', palette: 'fire', layer: 'back', at: 'hero' }, { fx: 'burnAway', palette: 'ember', at: 'screen' }, { fx: 'flameTiger', palette: 'fire', at: 'hero' }],
  thunder_ronin: ['D03_IAIDO_DELAYED', { fx: 'chargeUp', palette: 'volt', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'slashWipe', palette: 'volt', at: 'screen' }, { fx: 'thunderclapFlash', palette: 'electric', actorProxy: 'boss' }],
  emerald_saber: ['D09_SPEED_BLITZ', { fx: 'fallingLeaves', palette: 'leaf', layer: 'back', at: 'screen' }, { fx: 'clawSwipe', palette: 'heal', actorProxy: 'boss' }, { fx: 'windScars', palette: 'leaf' }],
  crimson_moon: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', palette: 'own', layer: 'back', at: 'screen' }, { fx: 'diamondWipe', palette: 'own', at: 'screen' }, { fx: 'soundScore', palette: 'own' }],
  lunar_samurai: ['D01_DOMAIN_OVERRIDE', { fx: 'eclipse', palette: 'blood', layer: 'back', at: 'screen' }, { fx: 'slashWipe', palette: 'arcane', at: 'screen' }, { fx: 'moonBlades', palette: 'blood' }],
  sun_breath: ['D02_DUAL_ELEMENT', { fx: 'whirlpool', palette: 'water', layer: 'back', at: 'floor' }, { fx: 'burnAway', palette: 'gold', at: 'screen' }, { fx: 'hinokamiDance', palette: 'fire' }],
  mist_breath: ['D03_IAIDO_DELAYED', { fx: 'fog', palette: 'ice', layer: 'back', at: 'screen' }, { fx: 'blinds', palette: 'smoke', at: 'screen' }, { fx: 'mistMoon', palette: 'ice' }],
  insect_breath: ['D04_CRITTER_SWARM', { fx: 'butterfly', palette: 'arcane', layer: 'back', at: 'mid' }, { fx: 'poisonCloud', palette: 'neon' }, { fx: 'butterflySting', palette: 'poison', actorProxy: 'boss' }],
  love_breath: ['D10_THEATRICAL_FINALE', { fx: 'cherryBlossoms', palette: 'neon', layer: 'back', at: 'screen' }, { fx: 'starIris', palette: 'candy', at: 'screen' }, { fx: 'loveWhip', palette: 'neon' }],

  // 2. Nhãn Thuật & Chakra (chakra)
  spiral_ninja: ['D03_IAIDO_DELAYED', { fx: 'teleporterPad', palette: 'electric', layer: 'back', at: 'floor' }, { fx: 'blinkOut', palette: 'electric', at: 'hero', actorProxy: 'hero' }, { fx: 'flyingRaijin', palette: 'gold' }],
  nine_tails: ['D02_DUAL_ELEMENT', { fx: 'chargeUp', palette: 'gold', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'energyDisc', palette: 'electric', motion: 'travel' }, { fx: 'rasengan', palette: 'gold' }],
  storm_avenger: ['D07_COLOSSAL_DROP', { fx: 'storm', palette: 'electric', layer: 'back', at: 'screen' }, { fx: 'stormCloud', palette: 'shadow', at: 'sky', motion: 'drop' }, { fx: 'kirin', palette: 'electric' }],
  scarlet_sharingan: ['D06_CHRONO_GLITCH', { fx: 'eyeball', palette: 'blood', layer: 'back', at: 'mid' }, { fx: 'portal', palette: 'arcane', at: 'boss' }, { fx: 'kamui', palette: 'electric', actorProxy: 'boss' }],

  // 3. Bí Thuật Gia Tộc & Linh Thú (clan)
  beast_tamer: ['D09_SPEED_BLITZ', { fx: 'smokeBomb', palette: 'dust', layer: 'back', at: 'hero' }, { fx: 'clawSwipe', palette: 'ember', actorProxy: 'boss' }, { fx: 'gatsuga', palette: 'dust' }],
  ink_painter: ['D04_CRITTER_SWARM', { fx: 'snake', palette: 'smoke', layer: 'back', at: 'floor' }, { fx: 'pixelDissolve', palette: 'smoke', at: 'screen' }, { fx: 'inkBeasts', palette: 'bone' }],
  insect_shifter: ['D04_CRITTER_SWARM', { fx: 'fireflies', palette: 'shadow', layer: 'back', at: 'screen' }, { fx: 'lifeSteal', palette: 'poison', actorProxy: 'boss' }, { fx: 'kikaichu', palette: 'poison' }],
  sprout_guardian: ['D07_COLOSSAL_DROP', { fx: 'halo', palette: 'gold', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'boulder', palette: 'wood', at: 'sky', motion: 'drop' }, { fx: 'deepForest', palette: 'wood' }],
  shadow_summoner: ['D04_CRITTER_SWARM', { fx: 'frog', palette: 'shadow', layer: 'back', at: 'floor' }, { fx: 'summonRise', palette: 'gold', at: 'floor' }, { fx: 'divineDogs', palette: 'gold' }],

  // 4. Khí Công & Tiểu Vũ Trụ (ki + stage)
  sun_saiyan: ['D07_COLOSSAL_DROP', { fx: 'godRays', palette: 'electric', layer: 'back', at: 'screen' }, { fx: 'plasmaBall', palette: 'electric', at: 'sky', motion: 'drop' }, { fx: 'kamehameha', palette: 'gold' }],
  ki_master: ['D05_BEAM_OVERDRIVE', { fx: 'chargeUp', palette: 'arcane', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'diamondWipe', palette: 'arcane', at: 'screen' }, { fx: 'finalFlash', palette: 'gold', at: 'hero', actorProxy: 'hero' }],
  pegasus_knight: ['D09_SPEED_BLITZ', { fx: 'shootingStars', palette: 'electric', layer: 'back', at: 'screen' }, { fx: 'starFall', palette: 'gold' }, { fx: 'pegasusMeteor', palette: 'gold' }],
  dragon_emperor: ['D08_FORTRESS_COUNTER', { fx: 'divineShield', palette: 'heal', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'waterfall', palette: 'heal', at: 'boss' }, { fx: 'rozanDragon', palette: 'heal', at: 'floor' }],
  phoenix_saint: ['D04_CRITTER_SWARM', { fx: 'bird', palette: 'fire', layer: 'back', at: 'mid' }, { fx: 'resurrection', palette: 'fire', at: 'hero', actorProxy: 'hero' }, { fx: 'phoenixWings', palette: 'neon' }],
  moon_sailor: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', palette: 'neon', layer: 'back', at: 'screen' }, { fx: 'starIris', palette: 'holy', at: 'screen' }, { fx: 'moonTiara', palette: 'neon', at: 'floor' }],

  // 5. Ma Pháp Kỵ Sĩ Đoàn (knight)
  black_clover: ['D03_IAIDO_DELAYED', { fx: 'shadowFlames', palette: 'blood', layer: 'back', at: 'hero' }, { fx: 'slashWipe', palette: 'shadow', at: 'screen' }, { fx: 'antiMagicSlash', palette: 'blood' }],
  wind_yuno: ['D02_DUAL_ELEMENT', { fx: 'wisp', palette: 'heal', layer: 'back', at: 'hero' }, { fx: 'starIris', palette: 'gold', at: 'screen' }, { fx: 'spiritDive', palette: 'heal' }],
  devil_hunter: ['D03_IAIDO_DELAYED', { fx: 'blackHole', palette: 'shadow', layer: 'back', at: 'mid' }, { fx: 'slashWipe', palette: 'arcane', at: 'screen' }, { fx: 'dimensionSlash', palette: 'shadow' }],
  story_reader: ['D05_BEAM_OVERDRIVE', { fx: 'fishSchool', palette: 'water', layer: 'back', at: 'mid' }, { fx: 'whirlpool', palette: 'water', at: 'floor' }, { fx: 'seaDragon', palette: 'electric', at: 'hero' }],

  // 6. Đại Pháp Sư Nguyên Tố (archmage)
  fire_fairy: ['D02_DUAL_ELEMENT', { fx: 'fireRing', palette: 'fire', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'lightningStrike', palette: 'volt', at: 'mid' }, { fx: 'fireDragonRoar', palette: 'fire', at: 'hero' }],
  reincarnated_mage: ['D07_COLOSSAL_DROP', { fx: 'clouds', palette: 'water', layer: 'back', at: 'screen' }, { fx: 'stormCloud', palette: 'electric', at: 'sky', motion: 'drop' }, { fx: 'triElement', palette: 'water', at: 'floor' }],
  returner_magic: ['D08_FORTRESS_COUNTER', { fx: 'magicCircle', palette: 'cyber', layer: 'back', at: 'floor' }, { fx: 'scanner', palette: 'cyber', at: 'boss', actorProxy: 'boss' }, { fx: 'circleInversion', palette: 'own', at: 'boss' }],
  slime_king: ['D01_DOMAIN_OVERRIDE', { fx: 'slime', palette: 'cyber', layer: 'back', at: 'hero' }, { fx: 'pixelDissolve', palette: 'holy', at: 'screen' }, { fx: 'predator', palette: 'holy', actorProxy: 'boss' }],
  solar_flux: ['D07_COLOSSAL_DROP', { fx: 'godRays', palette: 'gold', layer: 'back', at: 'screen' }, { fx: 'meteor', palette: 'gold', at: 'sky', motion: 'drop' }, { fx: 'cruelSun', palette: 'fire', at: 'screen' }],

  // 7. Lãnh Địa & Phá Luật (domain)
  infinity_sorcerer: ['D01_DOMAIN_OVERRIDE', { fx: 'aurora', palette: 'cyber', layer: 'back', at: 'screen' }, { fx: 'domainShrineCut', palette: 'arcane', at: 'screen' }, { fx: 'unlimitedVoid', palette: 'own' }],
  abyss_king: ['D01_DOMAIN_OVERRIDE', { fx: 'hexSigil', palette: 'blood', layer: 'back', at: 'floor' }, { fx: 'domainShrineCut', palette: 'blood', at: 'screen' }, { fx: 'dismantle', palette: 'own' }],
  dream_swordsman: ['D06_CHRONO_GLITCH', { fx: 'runeCircle', palette: 'arcane', layer: 'back', at: 'floor' }, { fx: 'confused', palette: 'arcane', actorProxy: 'boss' }, { fx: 'mirrorShatter', palette: 'ice', at: 'screen' }],
  time_sage: ['D06_CHRONO_GLITCH', { fx: 'timeStop', palette: 'gold', layer: 'back', at: 'screen' }, { fx: 'timeStopRoller', palette: 'gold', at: 'sky', motion: 'drop' }, { fx: 'theWorld', palette: 'gold', actorProxy: 'boss' }],
  time_leaper: ['D06_CHRONO_GLITCH', { fx: 'curse', palette: 'shadow', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'resurrection', palette: 'arcane', at: 'hero', actorProxy: 'hero' }, { fx: 'returnByDeath', palette: 'shadow', at: 'floor' }],

  // 8. Trừ Tà & Hỏa Ngục (exorcist)
  spirit_medium: ['D01_DOMAIN_OVERRIDE', { fx: 'runeCircle', palette: 'holy', layer: 'back', at: 'floor' }, { fx: 'curse', palette: 'shadow', at: 'boss', actorProxy: 'boss' }, { fx: 'windTunnel', palette: 'shadow' }],
  blue_exorcist: ['D05_BEAM_OVERDRIVE', { fx: 'wisp', palette: 'cyber', layer: 'back', at: 'hero' }, { fx: 'burnAway', palette: 'cyber', at: 'screen' }, { fx: 'blueFlames', palette: 'electric', at: 'boss' }],
  void_reaper: ['D01_DOMAIN_OVERRIDE', { fx: 'soulRise', palette: 'bone', layer: 'back', at: 'floor', actorProxy: 'boss' }, { fx: 'eclipse', palette: 'blood', at: 'screen' }, { fx: 'soulResonance', palette: 'blood', actorProxy: 'boss' }],

  // 9. Giải Phóng Bankai (bankai)
  soul_swordsman: ['D03_IAIDO_DELAYED', { fx: 'rain', palette: 'shadow', layer: 'back', at: 'screen' }, { fx: 'slashWipe', palette: 'shadow', at: 'screen' }, { fx: 'getsuga', palette: 'blood', at: 'hero', actorProxy: 'hero' }],
  electric_cat: ['D09_SPEED_BLITZ', { fx: 'electrified', palette: 'arcane', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'chainLightning', palette: 'ember', at: 'hero', actorProxy: 'hero' }, { fx: 'shunko', palette: 'own' }],
  saw_berserker: ['D07_COLOSSAL_DROP', { fx: 'flyingSkull', palette: 'gold', layer: 'back', at: 'mid' }, { fx: 'heavyCleave', palette: 'blood', at: 'sky', motion: 'drop', actorProxy: 'boss' }, { fx: 'zarakiCleave', palette: 'blood', at: 'floor' }],

  // 10. Hải Tặc (pirate)
  rubber_captain: ['D07_COLOSSAL_DROP', { fx: 'clouds', palette: 'bone', layer: 'back', at: 'screen' }, { fx: 'hammerSmash', palette: 'blood', at: 'sky', motion: 'drop', actorProxy: 'boss' }, { fx: 'gomuGatling', palette: 'volt' }],
  three_sword: ['D03_IAIDO_DELAYED', { fx: 'shadowFlames', palette: 'heal', layer: 'back', at: 'hero' }, { fx: 'slashWipe', palette: 'heal', at: 'screen' }, { fx: 'asuraDemon', palette: 'heal' }],
  flame_brawler: ['D07_COLOSSAL_DROP', { fx: 'fireflies', palette: 'fire', layer: 'back', at: 'screen' }, { fx: 'meteor', palette: 'lava', at: 'sky', motion: 'drop' }, { fx: 'fireFist', palette: 'fire', actorProxy: 'boss' }],
  dumpling_chef: ['D09_SPEED_BLITZ', { fx: 'haste', palette: 'electric', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'meleeUppercut', palette: 'cyber', actorProxy: 'boss' }, { fx: 'diableJambe', palette: 'electric' }],

  // 11. Giả Kim & Kỹ Thuật (alchemy + machina)
  steel_alchemist: ['D08_FORTRESS_COUNTER', { fx: 'magicCircle', palette: 'cyber', layer: 'back', at: 'floor' }, { fx: 'sparkArc', palette: 'cyber', at: 'boss' }, { fx: 'transmutation', palette: 'stone', at: 'floor' }],
  alchemist_flame: ['D05_BEAM_OVERDRIVE', { fx: 'fireRing', palette: 'fire', layer: 'back', at: 'floor', actorProxy: 'hero' }, { fx: 'burnAway', palette: 'fire', at: 'screen' }, { fx: 'snapFlame', palette: 'lava', actorProxy: 'boss' }],
  alchemy_princess: ['D08_FORTRESS_COUNTER', { fx: 'runeCircle', palette: 'gold', layer: 'back', at: 'floor' }, { fx: 'blessing', palette: 'heal', at: 'hero', actorProxy: 'hero' }, { fx: 'alkahestLotus', palette: 'gold' }],
  stone_scientist: ['D08_FORTRESS_COUNTER', { fx: 'hologram', palette: 'matrix', layer: 'back', at: 'screen' }, { fx: 'crtOff', palette: 'matrix', at: 'screen' }, { fx: 'stoneRevival', palette: 'stone', actorProxy: 'boss' }],
  estate_engineer: ['D10_THEATRICAL_FINALE', { fx: 'coinSpin', palette: 'gold', layer: 'back', at: 'screen' }, { fx: 'quake', palette: 'earth', at: 'floor' }, { fx: 'blueprintBuild', palette: 'water', at: 'floor' }],
  mecha_pilot: ['D05_BEAM_OVERDRIVE', { fx: 'energyCore', palette: 'matrix', layer: 'back', at: 'hero' }, { fx: 'diamondWipe', palette: 'matrix', at: 'screen' }, { fx: 'gigaDrill', palette: 'gold' }],
  greatest_builder: ['D06_CHRONO_GLITCH', { fx: 'teleporterPad', palette: 'cyber', layer: 'back', at: 'floor' }, { fx: 'warpIn', palette: 'cyber', at: 'boss', actorProxy: 'boss' }, { fx: 'capsulePoof', palette: 'neon' }],
  nano_murim: ['D06_CHRONO_GLITCH', { fx: 'hologram', palette: 'cyber', layer: 'back', at: 'screen' }, { fx: 'glitchWipe', palette: 'neon', at: 'screen' }, { fx: 'netrunnerHack', palette: 'cyber' }],

  // 12. Anh Hùng & Siêu Năng (academy + onepunch)
  hero_academy: ['D09_SPEED_BLITZ', { fx: 'electrified', palette: 'heal', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'shadowTendrils', palette: 'shadow' }, { fx: 'detroitSmash', palette: 'heal', at: 'floor' }],
  blast_hero: ['D07_COLOSSAL_DROP', { fx: 'jetpack', palette: 'fire', layer: 'back', at: 'hero' }, { fx: 'fireTornado', palette: 'ember', at: 'sky', motion: 'drop' }, { fx: 'howitzerImpact', palette: 'fire' }],
  gravity_hero: ['D07_COLOSSAL_DROP', { fx: 'tractorBeam', palette: 'neon', layer: 'back', at: 'floor' }, { fx: 'boulder', palette: 'stone', at: 'sky', motion: 'drop' }, { fx: 'meteorRain', palette: 'neon' }],
  frost_flame: ['D02_DUAL_ELEMENT', { fx: 'blizzardVortex', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'shatterWipe', palette: 'ice', at: 'screen' }, { fx: 'halfColdHalfHot', palette: 'ember' }],
  caped_puncher: ['D07_COLOSSAL_DROP', { fx: 'clouds', palette: 'bone', layer: 'back', at: 'screen' }, { fx: 'shatterWipe', palette: 'bone', at: 'screen' }, { fx: 'seriousPunch', palette: 'blood' }],
  hero_hunter: ['D02_DUAL_ELEMENT', { fx: 'whirlpool', palette: 'water', layer: 'back', at: 'hero' }, { fx: 'glitchWipe', palette: 'night', at: 'screen' }, { fx: 'flowingWaterFist', palette: 'arcane' }],
  esper_child: ['D07_COLOSSAL_DROP', { fx: 'aurora', palette: 'matrix', layer: 'back', at: 'screen' }, { fx: 'tractorBeam', palette: 'heal', at: 'sky', motion: 'drop' }, { fx: 'psychicCrush', palette: 'heal' }],

  // 13. Quyền Vương (brawler)
  boxer_ghost: ['D09_SPEED_BLITZ', { fx: 'haste', palette: 'dust', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'meleeUppercut', palette: 'blood', actorProxy: 'boss' }, { fx: 'dempseyRoll', palette: 'blood' }],
  murim_log: ['D03_IAIDO_DELAYED', { fx: 'shootingStars', palette: 'electric', layer: 'back', at: 'screen' }, { fx: 'implosion', palette: 'blood', at: 'boss' }, { fx: 'hokutoHundred', palette: 'blood', actorProxy: 'boss' }],
  iron_monk: ['D05_BEAM_OVERDRIVE', { fx: 'halo', palette: 'gold', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'godRays', palette: 'gold', at: 'screen' }, { fx: 'guanyin', palette: 'holy' }],
  barbarian_survivor: ['D07_COLOSSAL_DROP', { fx: 'rage', palette: 'blood', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'boulder', palette: 'wood', at: 'sky', motion: 'drop' }, { fx: 'berserkerAxe', palette: 'dust' }],

  // 14. Thợ Săn & Ác Ma (nen + devil)
  godspeed_kid: ['D09_SPEED_BLITZ', { fx: 'electrified', palette: 'electric', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'chainLightning', palette: 'cyber', actorProxy: 'boss' }, { fx: 'godspeed', palette: 'electric', actorProxy: 'boss' }],
  hunters_chain: ['D08_FORTRESS_COUNTER', { fx: 'eyeball', palette: 'blood', layer: 'back', at: 'hero' }, { fx: 'rootSnare', palette: 'metal', at: 'boss', actorProxy: 'boss' }, { fx: 'chainJudgment', palette: 'blood', actorProxy: 'boss' }],
  card_magician: ['D10_THEATRICAL_FINALE', { fx: 'confetti', palette: 'candy', layer: 'back', at: 'screen' }, { fx: 'diamondWipe', palette: 'neon', at: 'screen' }, { fx: 'bungeeGum', palette: 'neon', actorProxy: 'boss' }],
  levelling_farmer: ['D07_COLOSSAL_DROP', { fx: 'chargeUp', palette: 'gold', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'hammerSmash', palette: 'gold', at: 'sky', motion: 'drop', actorProxy: 'boss' }, { fx: 'jajanken', palette: 'ember' }],
  chain_hunter: ['D09_SPEED_BLITZ', { fx: 'bleeding', palette: 'blood', layer: 'back', at: 'boss', actorProxy: 'boss' }, { fx: 'scytheReap', palette: 'blood', actorProxy: 'boss' }, { fx: 'quinqueScythe', palette: 'metal', actorProxy: 'boss' }],
  spy_thorn: ['D03_IAIDO_DELAYED', { fx: 'cherryBlossoms', palette: 'blood', layer: 'back', at: 'screen' }, { fx: 'slashWipe', palette: 'gold', at: 'screen' }, { fx: 'thornNeedles', palette: 'blood' }],
  chainsaw_heart: ['D09_SPEED_BLITZ', { fx: 'rage', palette: 'blood', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'spinSlash', palette: 'ember', actorProxy: 'boss' }, { fx: 'chainsawRev', palette: 'blood', actorProxy: 'boss' }],
  bomb_devil: ['D07_COLOSSAL_DROP', { fx: 'fireworkRocket', palette: 'fire', layer: 'back', at: 'hero' }, { fx: 'burnAway', palette: 'lava', at: 'screen' }, { fx: 'bombKiss', palette: 'lava' }],

  // 15. Quân Đoàn Bóng Đêm (shadow)
  solo_monarch: ['D04_CRITTER_SWARM', { fx: 'shadowLegionRise', palette: 'shadow', layer: 'back', at: 'floor' }, { fx: 'soulRise', palette: 'arcane', actorProxy: 'boss' }, { fx: 'shadowArmy', palette: 'shadow' }],
  solo_iron: ['D03_IAIDO_DELAYED', { fx: 'shadowLegionRise', palette: 'blood', layer: 'back', at: 'floor' }, { fx: 'slashWipe', palette: 'blood', at: 'screen' }, { fx: 'igrisBlood', palette: 'arcane' }],
  shadow_atomic: ['D05_BEAM_OVERDRIVE', { fx: 'magicCircle', palette: 'arcane', layer: 'back', at: 'floor' }, { fx: 'pixelDissolve', palette: 'arcane', at: 'screen' }, { fx: 'atomic', palette: 'arcane' }],
  noble_vampire: ['D01_DOMAIN_OVERRIDE', { fx: 'bat', palette: 'blood', layer: 'back', at: 'mid' }, { fx: 'eclipse', palette: 'blood', at: 'screen' }, { fx: 'batFrenzy', palette: 'blood', actorProxy: 'boss' }],

  // 16. Tháp Thần & Thương (tower)
  tower_bam: ['D05_BEAM_OVERDRIVE', { fx: 'whirlpool', palette: 'water', layer: 'back', at: 'floor' }, { fx: 'shinsuThornBeam', palette: 'water', at: 'hero' }, { fx: 'slayerWave', palette: 'water', at: 'hero' }],
  tower_khun: ['D08_FORTRESS_COUNTER', { fx: 'laserGrid', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'hologram', palette: 'cyber', at: 'boss' }, { fx: 'iceLanceRain', palette: 'ice' }],
  tower_rak: ['D07_COLOSSAL_DROP', { fx: 'dirtExplosion', palette: 'earth', layer: 'back', at: 'hero' }, { fx: 'boulder', palette: 'stone', at: 'sky', motion: 'drop' }, { fx: 'thunderSpear', palette: 'earth', at: 'floor' }],
  tower_climber: ['D03_IAIDO_DELAYED', { fx: 'runeCircle', palette: 'blood', layer: 'back', at: 'floor' }, { fx: 'slashWipe', palette: 'blood', at: 'screen' }, { fx: 'gaeBolg', palette: 'blood', motion: 'travel' }],
  spear_hero: ['D05_BEAM_OVERDRIVE', { fx: 'featherBurst', palette: 'gold', layer: 'back', at: 'hero' }, { fx: 'shootingStars', palette: 'gold', at: 'screen' }, { fx: 'meteorSpear', palette: 'gold', at: 'hero', actorProxy: 'hero' }],

  // 17. Võ Lâm Kiếm Khí (murim)
  mount_hua: ['D10_THEATRICAL_FINALE', { fx: 'cherryBlossoms', palette: 'neon', layer: 'back', at: 'screen' }, { fx: 'slashWipe', palette: 'neon', at: 'screen' }, { fx: 'plumBlossom', palette: 'neon' }],
  plum_swordsman: ['D02_DUAL_ELEMENT', { fx: 'snow', palette: 'ice', layer: 'back', at: 'screen' }, { fx: 'shatterWipe', palette: 'ice', at: 'screen' }, { fx: 'plumBlossom', palette: 'neon', at: 'screen' }],
  murim_reborn: ['D03_IAIDO_DELAYED', { fx: 'fog', palette: 'shadow', layer: 'back', at: 'screen' }, { fx: 'slashWipe', palette: 'cyber', at: 'screen' }, { fx: 'northernFrost', palette: 'shadow' }],
  nano_demon: ['D06_CHRONO_GLITCH', { fx: 'scanner', palette: 'cyber', layer: 'back', at: 'boss', actorProxy: 'boss' }, { fx: 'glitchWipe', palette: 'cyber', at: 'screen' }, { fx: 'nanoCircuit', palette: 'arcane' }],

  // 18. Kiếm Sĩ Huyền Thoại (blades + berserker)
  azure_blade: ['D09_SPEED_BLITZ', { fx: 'haste', palette: 'cyber', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'doubleSlash', palette: 'cyber', actorProxy: 'boss' }, { fx: 'starburstStream', palette: 'shadow', actorProxy: 'boss' }],
  aurora_valkyrie: ['D09_SPEED_BLITZ', { fx: 'featherBurst', palette: 'holy', layer: 'back', at: 'hero' }, { fx: 'meleeThrust', palette: 'cyber', actorProxy: 'boss' }, { fx: 'flashingPenetrator', palette: 'holy' }],
  dungeon_farmer: ['D05_BEAM_OVERDRIVE', { fx: 'chargeUp', palette: 'holy', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'starIris', palette: 'holy', at: 'screen' }, { fx: 'argonaut', palette: 'fire', at: 'hero' }],
  steel_vanguard: ['D03_IAIDO_DELAYED', { fx: 'rage', palette: 'blood', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'slashWipe', palette: 'blood', at: 'screen' }, { fx: 'dragonSlayer', palette: 'metal', actorProxy: 'boss' }],
  sky_scout: ['D09_SPEED_BLITZ', { fx: 'jetpack', palette: 'smoke', layer: 'back', at: 'hero' }, { fx: 'slashWipe', palette: 'metal', at: 'screen' }, { fx: 'odmSpin', palette: 'metal' }],
  titan_heir: ['D07_COLOSSAL_DROP', { fx: 'fog', palette: 'ember', layer: 'back', at: 'screen' }, { fx: 'lightningStrike', palette: 'volt', at: 'sky', motion: 'drop' }, { fx: 'titanHardening', palette: 'ember', actorProxy: 'boss' }],
  shield_hero: ['D08_FORTRESS_COUNTER', { fx: 'divineShield', palette: 'heal', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'curse', palette: 'blood', at: 'boss', actorProxy: 'boss' }, { fx: 'shieldPrison', palette: 'blood', at: 'floor' }],

  // 19. Chòm Sao & Kịch Bản (stars)
  reader_omniscient: ['D01_DOMAIN_OVERRIDE', { fx: 'hologram', palette: 'cyber', layer: 'back', at: 'screen' }, { fx: 'pixelDissolve', palette: 'cyber', at: 'screen' }, { fx: 'holyPillar', palette: 'holy' }],
  constellation_writer: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', palette: 'arcane', layer: 'back', at: 'screen' }, { fx: 'fourthWallShatter', palette: 'arcane', at: 'screen' }, { fx: 'blackFlameInk', palette: 'own', at: 'hero' }],
  idol_mage: ['D05_BEAM_OVERDRIVE', { fx: 'confetti', palette: 'candy', layer: 'back', at: 'screen' }, { fx: 'hologram', palette: 'cyber', at: 'screen' }, { fx: 'concertWave', palette: 'cyber', at: 'hero', actorProxy: 'hero' }],
  unordinary_ace: ['D06_CHRONO_GLITCH', { fx: 'glitch', palette: 'shadow', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'glitchWipe', palette: 'volt', at: 'screen' }, { fx: 'kineticQuake', palette: 'shadow' }],


  // Wave E: 50 Iconic Female 3D Heroes (#101-#150)
  frost_demon_maid: ['D07_COLOSSAL_DROP', { fx: 'blizzardVortex', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'iceShatter', palette: 'ice', at: 'screen' }, { fx: 'oniFlail', palette: 'ice' }],
  frost_spirit: ['D05_BEAM_OVERDRIVE', { fx: 'snow', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'frostNova', palette: 'ice', at: 'screen' }, { fx: 'icicleCathedral', palette: 'ice' }],
  ice_general: ['D03_IAIDO_DELAYED', { fx: 'blizzardVortex', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'iceSpikes', palette: 'ice', at: 'screen' }, { fx: 'mahapadmaFreeze', palette: 'ice' }],
  snow_dancer: ['D03_IAIDO_DELAYED', { fx: 'snow', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'snowflakeBurst', palette: 'ice', at: 'screen' }, { fx: 'hakkaTogame', palette: 'ice' }],
  oni_princess: ['D07_COLOSSAL_DROP', { fx: 'aurora', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'iceShatter', palette: 'ice', at: 'screen' }, { fx: 'thunderBagua', palette: 'ice' }],
  giant_maiden: ['D07_COLOSSAL_DROP', { fx: 'clouds', palette: 'earth', layer: 'back', at: 'floor' }, { fx: 'dirtExplosion', palette: 'earth', at: 'screen' }, { fx: 'gideonQuake', palette: 'earth' }],
  slug_hokage: ['D07_COLOSSAL_DROP', { fx: 'chargeUp', palette: 'heal', layer: 'back', at: 'floor' }, { fx: 'healAoe', palette: 'heal', at: 'screen' }, { fx: 'byakugoImpact', palette: 'heal' }],
  stone_empress: ['D10_THEATRICAL_FINALE', { fx: 'fallingLeaves', palette: 'candy', layer: 'back', at: 'floor' }, { fx: 'arrow', palette: 'candy', at: 'screen' }, { fx: 'meroBeam', palette: 'candy' }],
  obsidian_guardian: ['D08_FORTRESS_COUNTER', { fx: 'hexSigil', palette: 'shadow', layer: 'back', at: 'floor' }, { fx: 'heavyLanding', palette: 'shadow', at: 'screen' }, { fx: 'ginnungagapWall', palette: 'shadow' }],
  quantum_bunny: ['D01_DOMAIN_OVERRIDE', { fx: 'shootingStars', palette: 'cyber', layer: 'back', at: 'floor' }, { fx: 'timeStop', palette: 'cyber', at: 'screen' }, { fx: 'quantumParadox', palette: 'cyber' }],
  time_rebel: ['D06_CHRONO_GLITCH', { fx: 'timeStop', palette: 'arcane', layer: 'back', at: 'floor' }, { fx: 'arrow', palette: 'arcane', at: 'screen' }, { fx: 'chronoShield', palette: 'arcane' }],
  clock_spirit: ['D06_CHRONO_GLITCH', { fx: 'eclipse', palette: 'blood', layer: 'back', at: 'floor' }, { fx: 'muzzlePistol', palette: 'blood', at: 'screen' }, { fx: 'quantumClock', palette: 'blood' }],
  goddess_hope: ['D10_THEATRICAL_FINALE', { fx: 'godRays', palette: 'candy', layer: 'back', at: 'floor' }, { fx: 'powerStar', palette: 'candy', at: 'screen' }, { fx: 'roseArrow', palette: 'candy' }],
  hydro_actress: ['D10_THEATRICAL_FINALE', { fx: 'fountain', palette: 'water', layer: 'back', at: 'floor' }, { fx: 'waveCrash', palette: 'water', at: 'screen' }, { fx: 'operaDeluge', palette: 'water' }],
  storm_navigator: ['D02_DUAL_ELEMENT', { fx: 'clouds', palette: 'water', layer: 'back', at: 'floor' }, { fx: 'ballLightning', palette: 'water', at: 'screen' }, { fx: 'zeusTempest', palette: 'water' }],
  water_goddess: ['D04_CRITTER_SWARM', { fx: 'fountain', palette: 'water', layer: 'back', at: 'floor' }, { fx: 'healAoe', palette: 'water', at: 'screen' }, { fx: 'sacredDeluge', palette: 'water' }],
  water_king_mage: ['D02_DUAL_ELEMENT', { fx: 'runeCircle', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'waveCrash', palette: 'ice', at: 'screen' }, { fx: 'cumulonimbusCast', palette: 'ice' }],
  auto_memory_doll: ['D06_CHRONO_GLITCH', { fx: 'confetti', palette: 'heal', layer: 'back', at: 'floor' }, { fx: 'blessing', palette: 'heal', at: 'screen' }, { fx: 'memoryLetter', palette: 'heal' }],
  yorha_blade: ['D06_CHRONO_GLITCH', { fx: 'hologram', palette: 'cyber', layer: 'back', at: 'floor' }, { fx: 'laserBolt', palette: 'cyber', at: 'screen' }, { fx: 'virtuousSlash', palette: 'cyber' }],
  cyborg_eighteen: ['D05_BEAM_OVERDRIVE', { fx: 'energyCore', palette: 'cyber', layer: 'back', at: 'floor' }, { fx: 'plasmaExplosion', palette: 'cyber', at: 'screen' }, { fx: 'destructoDisc', palette: 'cyber' }],
  darling_pilot: ['D07_COLOSSAL_DROP', { fx: 'jetpack', palette: 'ember', layer: 'back', at: 'floor' }, { fx: 'plasmaExplosion', palette: 'ember', at: 'screen' }, { fx: 'streliziaLance', palette: 'ember' }],
  phantom_sniper: ['D03_IAIDO_DELAYED', { fx: 'scanner', palette: 'matrix', layer: 'back', at: 'floor' }, { fx: 'bulletImpact', palette: 'matrix', at: 'screen' }, { fx: 'hecateSnipe', palette: 'matrix' }],
  imperial_apothecary: ['D08_FORTRESS_COUNTER', { fx: 'sporeBurst', palette: 'heal', layer: 'back', at: 'floor' }, { fx: 'acidSplash', palette: 'heal', at: 'screen' }, { fx: 'elixirBloom', palette: 'heal' }],
  bloom_scholar: ['D04_CRITTER_SWARM', { fx: 'cherryBlossoms', palette: 'candy', layer: 'back', at: 'floor' }, { fx: 'graspingHands', palette: 'candy', at: 'screen' }, { fx: 'cienFleur', palette: 'candy' }],
  blossom_medic: ['D07_COLOSSAL_DROP', { fx: 'cherryBlossoms', palette: 'candy', layer: 'back', at: 'floor' }, { fx: 'quake', palette: 'candy', at: 'screen' }, { fx: 'cherryClash', palette: 'candy' }],
  flower_breather: ['D02_DUAL_ELEMENT', { fx: 'fallingLeaves', palette: 'candy', layer: 'back', at: 'floor' }, { fx: 'slashBarrage', palette: 'candy', at: 'screen' }, { fx: 'peonySlash', palette: 'candy' }],
  cosplay_queen: ['D10_THEATRICAL_FINALE', { fx: 'confetti', palette: 'candy', layer: 'back', at: 'floor' }, { fx: 'fireworkBurst', palette: 'candy', at: 'screen' }, { fx: 'cosplayPrism', palette: 'candy' }],
  eternal_elf: ['D05_BEAM_OVERDRIVE', { fx: 'runeCircle', palette: 'arcane', layer: 'back', at: 'floor' }, { fx: 'manaBurst', palette: 'arcane', at: 'screen' }, { fx: 'zoltraakRay', palette: 'arcane' }],
  purple_mage: ['D06_CHRONO_GLITCH', { fx: 'magicCircle', palette: 'arcane', layer: 'back', at: 'floor' }, { fx: 'arcaneMissiles', palette: 'arcane', at: 'screen' }, { fx: 'soulTrackVolley', palette: 'arcane' }],
  card_captor: ['D10_THEATRICAL_FINALE', { fx: 'magicCircle', palette: 'holy', layer: 'back', at: 'floor' }, { fx: 'powerStar', palette: 'holy', at: 'screen' }, { fx: 'clowStarCircle', palette: 'holy' }],
  star_dress_mage: ['D04_CRITTER_SWARM', { fx: 'runeCircle', palette: 'gold', layer: 'back', at: 'floor' }, { fx: 'lootBeam', palette: 'gold', at: 'screen' }, { fx: 'uranoMetria', palette: 'gold' }],
  crimson_magus: ['D08_FORTRESS_COUNTER', { fx: 'magicCircle', palette: 'fire', layer: 'back', at: 'floor' }, { fx: 'manaBurst', palette: 'fire', at: 'screen' }, { fx: 'jewelZelretch', palette: 'fire' }],
  psychic_gyaru: ['D09_SPEED_BLITZ', { fx: 'tractorBeam', palette: 'neon', layer: 'back', at: 'floor' }, { fx: 'graspingHands', palette: 'neon', at: 'screen' }, { fx: 'moeTriBeam', palette: 'neon' }],
  king_of_knights: ['D05_BEAM_OVERDRIVE', { fx: 'holyPillar', palette: 'gold', layer: 'back', at: 'floor' }, { fx: 'sunburst', palette: 'gold', at: 'screen' }, { fx: 'excaliburBeam', palette: 'gold' }],
  dancer_hunter: ['D09_SPEED_BLITZ', { fx: 'sunburst', palette: 'holy', layer: 'back', at: 'floor' }, { fx: 'slashBarrage', palette: 'holy', at: 'screen' }, { fx: 'swordWaltz', palette: 'holy' }],
  byakugan_princess: ['D09_SPEED_BLITZ', { fx: 'runeCircle', palette: 'arcane', layer: 'back', at: 'floor' }, { fx: 'blessing', palette: 'arcane', at: 'screen' }, { fx: 'twinLionFists', palette: 'arcane' }],
  red_diva: ['D02_DUAL_ELEMENT', { fx: 'confetti', palette: 'holy', layer: 'back', at: 'floor' }, { fx: 'concertWave', palette: 'holy', at: 'screen' }, { fx: 'totMusica', palette: 'holy' }],
  crimson_explosion: ['D07_COLOSSAL_DROP', { fx: 'torch', palette: 'fire', layer: 'back', at: 'floor' }, { fx: 'bigExplosion', palette: 'fire', at: 'screen' }, { fx: 'megaExplosion', palette: 'fire' }],
  titania_knight: ['D05_BEAM_OVERDRIVE', { fx: 'brazier', palette: 'lava', layer: 'back', at: 'floor' }, { fx: 'slashBarrage', palette: 'lava', at: 'screen' }, { fx: 'heavensWheel', palette: 'lava' }],
  lycoris_ace: ['D09_SPEED_BLITZ', { fx: 'fireflies', palette: 'ember', layer: 'back', at: 'floor' }, { fx: 'muzzlePistol', palette: 'ember', at: 'screen' }, { fx: 'lycorisFlash', palette: 'ember' }],
  electro_archon: ['D03_IAIDO_DELAYED', { fx: 'thunderclap', palette: 'electric', layer: 'back', at: 'floor' }, { fx: 'ballLightning', palette: 'electric', at: 'screen' }, { fx: 'musouSlash', palette: 'electric' }],
  jade_lightning: ['D03_IAIDO_DELAYED', { fx: 'chainLightning', palette: 'electric', layer: 'back', at: 'floor' }, { fx: 'electrified', palette: 'electric', at: 'screen' }, { fx: 'stellarThunder', palette: 'electric' }],
  railgun_ace: ['D05_BEAM_OVERDRIVE', { fx: 'electrified', palette: 'electric', layer: 'back', at: 'floor' }, { fx: 'plasmaBall', palette: 'electric', at: 'screen' }, { fx: 'coinRailgun', palette: 'electric' }],
  crimson_archer: ['D03_IAIDO_DELAYED', { fx: 'fireflies', palette: 'blood', layer: 'back', at: 'floor' }, { fx: 'fireworkBurst', palette: 'blood', at: 'screen' }, { fx: 'moonlightArrow', palette: 'blood' }],
  scarf_sentinel: ['D03_IAIDO_DELAYED', { fx: 'chargeUp', palette: 'blood', layer: 'back', at: 'floor' }, { fx: 'slashBarrage', palette: 'blood', at: 'screen' }, { fx: 'crimsonScarfSpin', palette: 'blood' }],
  zenin_blade: ['D07_COLOSSAL_DROP', { fx: 'chargeUp', palette: 'matrix', layer: 'back', at: 'floor' }, { fx: 'heavyLanding', palette: 'matrix', at: 'screen' }, { fx: 'splitSoulCut', palette: 'matrix' }],
  bamboo_demon: ['D07_COLOSSAL_DROP', { fx: 'brazier', palette: 'candy', layer: 'back', at: 'floor' }, { fx: 'fireworkBurst', palette: 'candy', at: 'screen' }, { fx: 'explodingBlood', palette: 'candy' }],
  blood_fiend: ['D09_SPEED_BLITZ', { fx: 'bleeding', palette: 'blood', layer: 'back', at: 'floor' }, { fx: 'hammerSmash', palette: 'blood', at: 'screen' }, { fx: 'bloodCarnage', palette: 'blood' }],
  control_devil: ['D01_DOMAIN_OVERRIDE', { fx: 'graspingHands', palette: 'blood', layer: 'back', at: 'floor' }, { fx: 'cursed', palette: 'blood', at: 'screen' }, { fx: 'controlChains', palette: 'blood' }],
  starlight_idol: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', palette: 'neon', layer: 'back', at: 'floor' }, { fx: 'fireworkBurst', palette: 'neon', at: 'screen' }, { fx: 'starlightIdol', palette: 'neon' }],
};
