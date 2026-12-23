// Each hero's ultimate: one of the 10 Ulti Director Archetypes and three themed cues (backdrop/setup,
// transition/convergence, payoff) using the 27 hue-shifted PAL.* ramps and Wave D pixelfx modules.
import type { UltiCast } from './stagings';

export const HERO_ULTI_CAST: Readonly<Record<string, UltiCast>> = {
  // 1. Hơi Thở Diệt Quỷ (breathing)
  water_breather: ['D08_FORTRESS_COUNTER', { fx: 'rain', layer: 'back', at: 'screen' }, { fx: 'deadCalm', at: 'floor' }, { fx: 'seaDragon' }],
  flame_pillar: ['D05_BEAM_OVERDRIVE', { fx: 'fireRing', layer: 'back', at: 'hero' }, { fx: 'burnAway', at: 'screen' }, { fx: 'flameTiger', at: 'hero' }],
  thunder_ronin: ['D03_IAIDO_DELAYED', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'thunderclapFlash', actorProxy: 'boss' }],
  emerald_saber: ['D09_SPEED_BLITZ', { fx: 'fallingLeaves', layer: 'back', at: 'screen' }, { fx: 'clawSwipe', actorProxy: 'boss' }, { fx: 'windScars' }],
  crimson_moon: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', palette: 'own', layer: 'back', at: 'screen' }, { fx: 'diamondWipe', palette: 'own', at: 'screen' }, { fx: 'soundScore', palette: 'own' }],
  lunar_samurai: ['D01_DOMAIN_OVERRIDE', { fx: 'eclipse', layer: 'back', at: 'screen' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'moonBlades' }],
  sun_breath: ['D02_DUAL_ELEMENT', { fx: 'whirlpool', layer: 'back', at: 'floor' }, { fx: 'burnAway', at: 'screen' }, { fx: 'hinokamiDance' }],
  mist_breath: ['D03_IAIDO_DELAYED', { fx: 'fog', layer: 'back', at: 'screen' }, { fx: 'blinds', at: 'screen' }, { fx: 'mistMoon' }],
  insect_breath: ['D04_CRITTER_SWARM', { fx: 'butterfly', layer: 'back', at: 'mid' }, { fx: 'poisonCloud' }, { fx: 'butterflySting', actorProxy: 'boss' }],
  love_breath: ['D10_THEATRICAL_FINALE', { fx: 'cherryBlossoms', layer: 'back', at: 'screen' }, { fx: 'starIris', at: 'screen' }, { fx: 'loveWhip' }],

  // 2. Nhãn Thuật & Chakra (chakra)
  spiral_ninja: ['D03_IAIDO_DELAYED', { fx: 'teleporterPad', layer: 'back', at: 'floor' }, { fx: 'blinkOut', at: 'hero', actorProxy: 'hero' }, { fx: 'flyingRaijin' }],
  nine_tails: ['D02_DUAL_ELEMENT', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'energyDisc', motion: 'travel' }, { fx: 'rasenshuriken' }],
  storm_avenger: ['D07_COLOSSAL_DROP', { fx: 'storm', layer: 'back', at: 'screen' }, { fx: 'stormCloud', at: 'sky', motion: 'drop' }, { fx: 'kirin' }],
  scarlet_sharingan: ['D06_CHRONO_GLITCH', { fx: 'eyeball', layer: 'back', at: 'mid' }, { fx: 'portal', at: 'boss' }, { fx: 'kamui', actorProxy: 'boss' }],

  // 3. Bí Thuật Gia Tộc & Linh Thú (clan)
  beast_tamer: ['D09_SPEED_BLITZ', { fx: 'smokeBomb', palette: 'dust', layer: 'back', at: 'hero' }, { fx: 'clawSwipe', actorProxy: 'boss' }, { fx: 'gatsuga' }],
  ink_painter: ['D04_CRITTER_SWARM', { fx: 'snake', layer: 'back', at: 'floor' }, { fx: 'pixelDissolve', at: 'screen' }, { fx: 'inkBeasts' }],
  insect_shifter: ['D04_CRITTER_SWARM', { fx: 'fireflies', layer: 'back', at: 'screen' }, { fx: 'lifeSteal', actorProxy: 'boss' }, { fx: 'kikaichu' }],
  sprout_guardian: ['D07_COLOSSAL_DROP', { fx: 'halo', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'boulder', palette: 'wood', at: 'sky', motion: 'drop' }, { fx: 'thousandHands' }],
  shadow_summoner: ['D04_CRITTER_SWARM', { fx: 'frog', layer: 'back', at: 'floor' }, { fx: 'summonRise', at: 'floor' }, { fx: 'mahoraga' }],

  // 4. Khí Công & Tiểu Vũ Trụ (ki + stage)
  sun_saiyan: ['D07_COLOSSAL_DROP', { fx: 'godRays', layer: 'back', at: 'screen' }, { fx: 'plasmaBall', at: 'sky', motion: 'drop' }, { fx: 'kiSphere' }],
  ki_master: ['D05_BEAM_OVERDRIVE', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'diamondWipe', at: 'screen' }, { fx: 'finalFlash', at: 'hero', actorProxy: 'hero' }],
  pegasus_knight: ['D09_SPEED_BLITZ', { fx: 'shootingStars', layer: 'back', at: 'screen' }, { fx: 'starFall' }, { fx: 'pegasusMeteor' }],
  dragon_emperor: ['D08_FORTRESS_COUNTER', { fx: 'divineShield', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'waterfall', at: 'boss' }, { fx: 'rozanDragon', at: 'floor' }],
  phoenix_saint: ['D04_CRITTER_SWARM', { fx: 'bird', layer: 'back', at: 'mid' }, { fx: 'resurrection', at: 'hero', actorProxy: 'hero' }, { fx: 'phoenixWings' }],
  moon_sailor: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', layer: 'back', at: 'screen' }, { fx: 'starIris', at: 'screen' }, { fx: 'silverCrystal', at: 'floor' }],

  // 5. Ma Pháp Kỵ Sĩ Đoàn (knight)
  black_clover: ['D03_IAIDO_DELAYED', { fx: 'shadowFlames', layer: 'back', at: 'hero' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'antiMagicSlash' }],
  wind_yuno: ['D02_DUAL_ELEMENT', { fx: 'wisp', layer: 'back', at: 'hero' }, { fx: 'starIris', at: 'screen' }, { fx: 'spiritDive' }],
  devil_hunter: ['D03_IAIDO_DELAYED', { fx: 'blackHole', layer: 'back', at: 'mid' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'dimensionSlash' }],
  story_reader: ['D05_BEAM_OVERDRIVE', { fx: 'fishSchool', layer: 'back', at: 'mid' }, { fx: 'whirlpool', at: 'floor' }, { fx: 'seaDragon', at: 'hero' }],

  // 6. Đại Pháp Sư Nguyên Tố (archmage)
  fire_fairy: ['D02_DUAL_ELEMENT', { fx: 'fireRing', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'lightningStrike', at: 'mid' }, { fx: 'fireDragonRoar', at: 'hero' }],
  reincarnated_mage: ['D07_COLOSSAL_DROP', { fx: 'clouds', layer: 'back', at: 'screen' }, { fx: 'stormCloud', at: 'sky', motion: 'drop' }, { fx: 'triElement', at: 'floor' }],
  returner_magic: ['D08_FORTRESS_COUNTER', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'scanner', at: 'boss', actorProxy: 'boss' }, { fx: 'circleInversion', at: 'boss' }],
  slime_king: ['D01_DOMAIN_OVERRIDE', { fx: 'slime', layer: 'back', at: 'hero' }, { fx: 'pixelDissolve', at: 'screen' }, { fx: 'predator', actorProxy: 'boss' }],
  solar_flux: ['D07_COLOSSAL_DROP', { fx: 'godRays', layer: 'back', at: 'screen' }, { fx: 'meteor', at: 'sky', motion: 'drop' }, { fx: 'cruelSun', at: 'screen' }],

  // 7. Lãnh Địa & Phá Luật (domain)
  infinity_sorcerer: ['D01_DOMAIN_OVERRIDE', { fx: 'aurora', palette: 'cyber', layer: 'back', at: 'screen' }, { fx: 'domainShrineCut', palette: 'arcane', at: 'screen' }, { fx: 'unlimitedVoid', palette: 'own' }],
  abyss_king: ['D01_DOMAIN_OVERRIDE', { fx: 'hexSigil', layer: 'back', at: 'floor' }, { fx: 'domainShrineCut', at: 'screen' }, { fx: 'malevolentShrine', palette: 'own' }],
  dream_swordsman: ['D06_CHRONO_GLITCH', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'confused', actorProxy: 'boss' }, { fx: 'mirrorShatter', at: 'screen' }],
  time_sage: ['D06_CHRONO_GLITCH', { fx: 'timeStop', layer: 'back', at: 'screen' }, { fx: 'theWorld', at: 'sky', motion: 'drop' }, { fx: 'timeStopRoller', actorProxy: 'boss' }],
  time_leaper: ['D06_CHRONO_GLITCH', { fx: 'curse', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'resurrection', at: 'hero', actorProxy: 'hero' }, { fx: 'returnByDeath', at: 'floor' }],

  // 8. Trừ Tà & Hỏa Ngục (exorcist)
  spirit_medium: ['D01_DOMAIN_OVERRIDE', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'curse', at: 'boss', actorProxy: 'boss' }, { fx: 'windTunnel' }],
  blue_exorcist: ['D05_BEAM_OVERDRIVE', { fx: 'wisp', layer: 'back', at: 'hero' }, { fx: 'burnAway', at: 'screen' }, { fx: 'blueFlames', at: 'boss' }],
  void_reaper: ['D01_DOMAIN_OVERRIDE', { fx: 'soulRise', layer: 'back', at: 'floor', actorProxy: 'boss' }, { fx: 'eclipse', at: 'screen' }, { fx: 'soulResonance', actorProxy: 'boss' }],

  // 9. Giải Phóng Bankai (bankai)
  soul_swordsman: ['D03_IAIDO_DELAYED', { fx: 'rain', layer: 'back', at: 'screen' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'mugetsu', at: 'hero', actorProxy: 'hero' }],
  electric_cat: ['D09_SPEED_BLITZ', { fx: 'electrified', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'chainLightning', at: 'hero', actorProxy: 'hero' }, { fx: 'shunko', palette: 'own' }],
  saw_berserker: ['D07_COLOSSAL_DROP', { fx: 'flyingSkull', layer: 'back', at: 'mid' }, { fx: 'heavyCleave', at: 'sky', motion: 'drop', actorProxy: 'boss' }, { fx: 'zarakiCleave', at: 'floor' }],

  // 10. Hải Tặc (pirate)
  rubber_captain: ['D07_COLOSSAL_DROP', { fx: 'clouds', layer: 'back', at: 'screen' }, { fx: 'hammerSmash', at: 'sky', motion: 'drop', actorProxy: 'boss' }, { fx: 'bajrangGun' }],
  three_sword: ['D03_IAIDO_DELAYED', { fx: 'shadowFlames', layer: 'back', at: 'hero' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'asuraDemon' }],
  flame_brawler: ['D07_COLOSSAL_DROP', { fx: 'fireflies', layer: 'back', at: 'screen' }, { fx: 'meteor', at: 'sky', motion: 'drop' }, { fx: 'entei', actorProxy: 'boss' }],
  dumpling_chef: ['D09_SPEED_BLITZ', { fx: 'haste', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'meleeUppercut', actorProxy: 'boss' }, { fx: 'diableJambe' }],

  // 11. Giả Kim & Kỹ Thuật (alchemy + machina)
  steel_alchemist: ['D08_FORTRESS_COUNTER', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'sparkArc', at: 'boss' }, { fx: 'transmutation', at: 'floor' }],
  alchemist_flame: ['D05_BEAM_OVERDRIVE', { fx: 'fireRing', layer: 'back', at: 'floor', actorProxy: 'hero' }, { fx: 'burnAway', at: 'screen' }, { fx: 'snapFlame', actorProxy: 'boss' }],
  alchemy_princess: ['D08_FORTRESS_COUNTER', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'blessing', at: 'hero', actorProxy: 'hero' }, { fx: 'alkahestLotus' }],
  stone_scientist: ['D08_FORTRESS_COUNTER', { fx: 'hologram', layer: 'back', at: 'screen' }, { fx: 'crtOff', at: 'screen' }, { fx: 'stoneRevival', actorProxy: 'boss' }],
  estate_engineer: ['D10_THEATRICAL_FINALE', { fx: 'coinSpin', palette: 'gold', layer: 'back', at: 'screen' }, { fx: 'quake', palette: 'earth', at: 'floor' }, { fx: 'blueprintBuild', at: 'floor' }],
  mecha_pilot: ['D05_BEAM_OVERDRIVE', { fx: 'energyCore', layer: 'back', at: 'hero' }, { fx: 'diamondWipe', at: 'screen' }, { fx: 'gigaDrill' }],
  greatest_builder: ['D06_CHRONO_GLITCH', { fx: 'teleporterPad', layer: 'back', at: 'floor' }, { fx: 'warpIn', at: 'boss', actorProxy: 'boss' }, { fx: 'capsulePoof' }],
  nano_murim: ['D06_CHRONO_GLITCH', { fx: 'hologram', layer: 'back', at: 'screen' }, { fx: 'glitchWipe', at: 'screen' }, { fx: 'netrunnerHack' }],

  // 12. Anh Hùng & Siêu Năng (academy + onepunch)
  hero_academy: ['D09_SPEED_BLITZ', { fx: 'electrified', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'shadowTendrils' }, { fx: 'detroitSmash', at: 'floor' }],
  blast_hero: ['D07_COLOSSAL_DROP', { fx: 'jetpack', palette: 'fire', layer: 'back', at: 'hero' }, { fx: 'fireTornado', at: 'sky', motion: 'drop' }, { fx: 'howitzerImpact' }],
  gravity_hero: ['D07_COLOSSAL_DROP', { fx: 'tractorBeam', layer: 'back', at: 'floor' }, { fx: 'boulder', palette: 'stone', at: 'sky', motion: 'drop' }, { fx: 'meteorRain' }],
  frost_flame: ['D02_DUAL_ELEMENT', { fx: 'blizzardVortex', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'shatterWipe', palette: 'ice', at: 'screen' }, { fx: 'halfColdHalfHot', palette: 'ember' }],
  caped_puncher: ['D07_COLOSSAL_DROP', { fx: 'clouds', layer: 'back', at: 'screen' }, { fx: 'shatterWipe', at: 'screen' }, { fx: 'seriousPunch' }],
  hero_hunter: ['D02_DUAL_ELEMENT', { fx: 'whirlpool', layer: 'back', at: 'hero' }, { fx: 'glitchWipe', at: 'screen' }, { fx: 'flowingWaterFist' }],
  esper_child: ['D07_COLOSSAL_DROP', { fx: 'aurora', layer: 'back', at: 'screen' }, { fx: 'tractorBeam', at: 'sky', motion: 'drop' }, { fx: 'psychicCrush' }],

  // 13. Quyền Vương (brawler)
  boxer_ghost: ['D09_SPEED_BLITZ', { fx: 'haste', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'meleeUppercut', actorProxy: 'boss' }, { fx: 'dempseyRoll' }],
  murim_log: ['D03_IAIDO_DELAYED', { fx: 'shootingStars', layer: 'back', at: 'screen' }, { fx: 'implosion', at: 'boss' }, { fx: 'hokutoHundred', actorProxy: 'boss' }],
  iron_monk: ['D05_BEAM_OVERDRIVE', { fx: 'halo', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'godRays', at: 'screen' }, { fx: 'guanyin' }],
  barbarian_survivor: ['D07_COLOSSAL_DROP', { fx: 'rage', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'boulder', palette: 'wood', at: 'sky', motion: 'drop' }, { fx: 'berserkerAxe' }],

  // 14. Thợ Săn & Ác Ma (nen + devil)
  godspeed_kid: ['D09_SPEED_BLITZ', { fx: 'electrified', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'chainLightning', actorProxy: 'boss' }, { fx: 'godspeed', actorProxy: 'boss' }],
  hunters_chain: ['D08_FORTRESS_COUNTER', { fx: 'eyeball', layer: 'back', at: 'hero' }, { fx: 'rootSnare', at: 'boss', actorProxy: 'boss' }, { fx: 'chainJudgment', actorProxy: 'boss' }],
  card_magician: ['D10_THEATRICAL_FINALE', { fx: 'confetti', layer: 'back', at: 'screen' }, { fx: 'diamondWipe', at: 'screen' }, { fx: 'bungeeGum', actorProxy: 'boss' }],
  levelling_farmer: ['D07_COLOSSAL_DROP', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'hammerSmash', at: 'sky', motion: 'drop', actorProxy: 'boss' }, { fx: 'jajanken' }],
  chain_hunter: ['D09_SPEED_BLITZ', { fx: 'bleeding', palette: 'blood', layer: 'back', at: 'boss', actorProxy: 'boss' }, { fx: 'scytheReap', actorProxy: 'boss' }, { fx: 'quinqueScythe', actorProxy: 'boss' }],
  spy_thorn: ['D03_IAIDO_DELAYED', { fx: 'cherryBlossoms', layer: 'back', at: 'screen' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'thornNeedles' }],
  chainsaw_heart: ['D09_SPEED_BLITZ', { fx: 'rage', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'spinSlash', actorProxy: 'boss' }, { fx: 'chainsawRev', actorProxy: 'boss' }],
  bomb_devil: ['D07_COLOSSAL_DROP', { fx: 'fireworkRocket', layer: 'back', at: 'hero' }, { fx: 'burnAway', at: 'screen' }, { fx: 'bombKiss' }],

  // 15. Quân Đoàn Bóng Đêm (shadow)
  solo_monarch: ['D04_CRITTER_SWARM', { fx: 'shadowLegionRise', layer: 'back', at: 'floor' }, { fx: 'soulRise', actorProxy: 'boss' }, { fx: 'shadowArmy' }],
  solo_iron: ['D03_IAIDO_DELAYED', { fx: 'shadowLegionRise', layer: 'back', at: 'floor' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'igrisBlood' }],
  shadow_atomic: ['D05_BEAM_OVERDRIVE', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'pixelDissolve', at: 'screen' }, { fx: 'iAmAtomic' }],
  noble_vampire: ['D01_DOMAIN_OVERRIDE', { fx: 'bat', layer: 'back', at: 'mid' }, { fx: 'eclipse', at: 'screen' }, { fx: 'batFrenzy', actorProxy: 'boss' }],

  // 16. Tháp Thần & Thương (tower)
  tower_bam: ['D05_BEAM_OVERDRIVE', { fx: 'whirlpool', layer: 'back', at: 'floor' }, { fx: 'shinsuThornBeam', at: 'hero' }, { fx: 'slayerWave', at: 'hero' }],
  tower_khun: ['D08_FORTRESS_COUNTER', { fx: 'laserGrid', layer: 'back', at: 'floor' }, { fx: 'hologram', at: 'boss' }, { fx: 'iceLanceRain' }],
  tower_rak: ['D07_COLOSSAL_DROP', { fx: 'dirtExplosion', palette: 'earth', layer: 'back', at: 'hero' }, { fx: 'boulder', palette: 'stone', at: 'sky', motion: 'drop' }, { fx: 'thunderSpear', at: 'floor' }],
  tower_climber: ['D03_IAIDO_DELAYED', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'gaeBolg', motion: 'travel' }],
  spear_hero: ['D05_BEAM_OVERDRIVE', { fx: 'featherBurst', layer: 'back', at: 'hero' }, { fx: 'shootingStars', at: 'screen' }, { fx: 'meteorSpear', at: 'hero', actorProxy: 'hero' }],

  // 17. Võ Lâm Kiếm Khí (murim)
  mount_hua: ['D10_THEATRICAL_FINALE', { fx: 'cherryBlossoms', layer: 'back', at: 'screen' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'plumBlossom' }],
  plum_swordsman: ['D02_DUAL_ELEMENT', { fx: 'snow', layer: 'back', at: 'screen' }, { fx: 'shatterWipe', at: 'screen' }, { fx: 'snowPlum', at: 'screen' }],
  murim_reborn: ['D03_IAIDO_DELAYED', { fx: 'fog', layer: 'back', at: 'screen' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'northernFrost' }],
  nano_demon: ['D06_CHRONO_GLITCH', { fx: 'scanner', layer: 'back', at: 'boss', actorProxy: 'boss' }, { fx: 'glitchWipe', at: 'screen' }, { fx: 'nanoCircuit' }],

  // 18. Kiếm Sĩ Huyền Thoại (blades + berserker)
  azure_blade: ['D09_SPEED_BLITZ', { fx: 'haste', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'doubleSlash', actorProxy: 'boss' }, { fx: 'starburstStream', actorProxy: 'boss' }],
  aurora_valkyrie: ['D09_SPEED_BLITZ', { fx: 'featherBurst', layer: 'back', at: 'hero' }, { fx: 'meleeThrust', actorProxy: 'boss' }, { fx: 'mothersRosario' }],
  dungeon_farmer: ['D05_BEAM_OVERDRIVE', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'starIris', at: 'screen' }, { fx: 'argonaut', at: 'hero' }],
  steel_vanguard: ['D03_IAIDO_DELAYED', { fx: 'rage', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'dragonSlayer', actorProxy: 'boss' }],
  sky_scout: ['D09_SPEED_BLITZ', { fx: 'jetpack', palette: 'smoke', layer: 'back', at: 'hero' }, { fx: 'slashWipe', at: 'screen' }, { fx: 'odmSpin' }],
  titan_heir: ['D07_COLOSSAL_DROP', { fx: 'fog', layer: 'back', at: 'screen' }, { fx: 'lightningStrike', at: 'sky', motion: 'drop' }, { fx: 'rumbling' }],
  shield_hero: ['D08_FORTRESS_COUNTER', { fx: 'divineShield', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'curse', at: 'boss', actorProxy: 'boss' }, { fx: 'shieldPrison', at: 'floor' }],

  // 19. Chòm Sao & Kịch Bản (stars)
  reader_omniscient: ['D01_DOMAIN_OVERRIDE', { fx: 'hologram', layer: 'back', at: 'screen' }, { fx: 'pixelDissolve', at: 'screen' }, { fx: 'holyPillar' }],
  constellation_writer: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', layer: 'back', at: 'screen' }, { fx: 'fourthWallShatter', at: 'screen' }, { fx: 'blackFlameInk', palette: 'own', at: 'hero' }],
  idol_mage: ['D05_BEAM_OVERDRIVE', { fx: 'confetti', layer: 'back', at: 'screen' }, { fx: 'hologram', at: 'screen' }, { fx: 'concertWave', at: 'hero', actorProxy: 'hero' }],
  unordinary_ace: ['D06_CHRONO_GLITCH', { fx: 'glitch', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'glitchWipe', at: 'screen' }, { fx: 'kineticQuake' }],

  // Wave E: 50 Iconic Female 3D Heroes (#101-#150)
  frost_demon_maid: ['D07_COLOSSAL_DROP', { fx: 'blizzardVortex', layer: 'back', at: 'floor' }, { fx: 'iceShatter', at: 'screen' }, { fx: 'oniFlail' }],
  frost_spirit: ['D05_BEAM_OVERDRIVE', { fx: 'snow', layer: 'back', at: 'floor' }, { fx: 'frostNova', at: 'screen' }, { fx: 'icicleCathedral' }],
  ice_general: ['D03_IAIDO_DELAYED', { fx: 'blizzardVortex', layer: 'back', at: 'floor' }, { fx: 'iceSpikes', at: 'screen' }, { fx: 'mahapadmaFreeze' }],
  snow_dancer: ['D03_IAIDO_DELAYED', { fx: 'snow', layer: 'back', at: 'floor' }, { fx: 'snowflakeBurst', at: 'screen' }, { fx: 'hakkaTogame' }],
  oni_princess: ['D07_COLOSSAL_DROP', { fx: 'aurora', layer: 'back', at: 'floor' }, { fx: 'iceShatter', at: 'screen' }, { fx: 'thunderBagua' }],
  giant_maiden: ['D07_COLOSSAL_DROP', { fx: 'clouds', layer: 'back', at: 'floor' }, { fx: 'dirtExplosion', at: 'screen' }, { fx: 'gideonQuake' }],
  slug_hokage: ['D07_COLOSSAL_DROP', { fx: 'chargeUp', layer: 'back', at: 'floor' }, { fx: 'healAoe', at: 'screen' }, { fx: 'byakugoImpact' }],
  stone_empress: ['D10_THEATRICAL_FINALE', { fx: 'fallingLeaves', layer: 'back', at: 'floor' }, { fx: 'arrow', at: 'screen' }, { fx: 'meroBeam' }],
  obsidian_guardian: ['D08_FORTRESS_COUNTER', { fx: 'hexSigil', layer: 'back', at: 'floor' }, { fx: 'heavyLanding', at: 'screen' }, { fx: 'ginnungagapWall' }],
  quantum_bunny: ['D01_DOMAIN_OVERRIDE', { fx: 'shootingStars', layer: 'back', at: 'floor' }, { fx: 'timeStop', at: 'screen' }, { fx: 'quantumParadox' }],
  time_rebel: ['D06_CHRONO_GLITCH', { fx: 'timeStop', layer: 'back', at: 'floor' }, { fx: 'arrow', at: 'screen' }, { fx: 'chronoShield' }],
  clock_spirit: ['D06_CHRONO_GLITCH', { fx: 'eclipse', layer: 'back', at: 'floor' }, { fx: 'muzzlePistol', at: 'screen' }, { fx: 'quantumClock' }],
  goddess_hope: ['D10_THEATRICAL_FINALE', { fx: 'godRays', layer: 'back', at: 'floor' }, { fx: 'powerStar', at: 'screen' }, { fx: 'roseArrow' }],
  hydro_actress: ['D10_THEATRICAL_FINALE', { fx: 'fountain', layer: 'back', at: 'floor' }, { fx: 'waveCrash', at: 'screen' }, { fx: 'operaDeluge' }],
  storm_navigator: ['D02_DUAL_ELEMENT', { fx: 'clouds', layer: 'back', at: 'floor' }, { fx: 'ballLightning', at: 'screen' }, { fx: 'zeusTempest' }],
  water_goddess: ['D04_CRITTER_SWARM', { fx: 'fountain', layer: 'back', at: 'floor' }, { fx: 'healAoe', at: 'screen' }, { fx: 'sacredDeluge' }],
  water_king_mage: ['D02_DUAL_ELEMENT', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'waveCrash', at: 'screen' }, { fx: 'cumulonimbusCast' }],
  auto_memory_doll: ['D06_CHRONO_GLITCH', { fx: 'confetti', layer: 'back', at: 'floor' }, { fx: 'blessing', at: 'screen' }, { fx: 'memoryLetter' }],
  yorha_blade: ['D06_CHRONO_GLITCH', { fx: 'hologram', layer: 'back', at: 'floor' }, { fx: 'laserBolt', at: 'screen' }, { fx: 'virtuousSlash' }],
  cyborg_eighteen: ['D05_BEAM_OVERDRIVE', { fx: 'energyCore', layer: 'back', at: 'floor' }, { fx: 'plasmaExplosion', at: 'screen' }, { fx: 'destructoDisc' }],
  darling_pilot: ['D07_COLOSSAL_DROP', { fx: 'jetpack', layer: 'back', at: 'floor' }, { fx: 'plasmaExplosion', at: 'screen' }, { fx: 'streliziaLance' }],
  phantom_sniper: ['D03_IAIDO_DELAYED', { fx: 'scanner', layer: 'back', at: 'floor' }, { fx: 'bulletImpact', at: 'screen' }, { fx: 'hecateSnipe' }],
  imperial_apothecary: ['D08_FORTRESS_COUNTER', { fx: 'sporeBurst', layer: 'back', at: 'floor' }, { fx: 'acidSplash', at: 'screen' }, { fx: 'elixirBloom' }],
  bloom_scholar: ['D04_CRITTER_SWARM', { fx: 'cherryBlossoms', layer: 'back', at: 'floor' }, { fx: 'graspingHands', at: 'screen' }, { fx: 'cienFleur' }],
  blossom_medic: ['D07_COLOSSAL_DROP', { fx: 'cherryBlossoms', layer: 'back', at: 'floor' }, { fx: 'quake', at: 'screen' }, { fx: 'cherryClash' }],
  flower_breather: ['D02_DUAL_ELEMENT', { fx: 'fallingLeaves', layer: 'back', at: 'floor' }, { fx: 'slashBarrage', at: 'screen' }, { fx: 'peonySlash' }],
  cosplay_queen: ['D10_THEATRICAL_FINALE', { fx: 'confetti', layer: 'back', at: 'floor' }, { fx: 'fireworkBurst', at: 'screen' }, { fx: 'cosplayPrism' }],
  eternal_elf: ['D05_BEAM_OVERDRIVE', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'manaBurst', at: 'screen' }, { fx: 'zoltraakRay' }],
  purple_mage: ['D06_CHRONO_GLITCH', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'arcaneMissiles', at: 'screen' }, { fx: 'soulTrackVolley' }],
  card_captor: ['D10_THEATRICAL_FINALE', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'powerStar', at: 'screen' }, { fx: 'clowStarCircle' }],
  star_dress_mage: ['D04_CRITTER_SWARM', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'lootBeam', at: 'screen' }, { fx: 'uranoMetria' }],
  crimson_magus: ['D08_FORTRESS_COUNTER', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'manaBurst', at: 'screen' }, { fx: 'jewelZelretch' }],
  psychic_gyaru: ['D09_SPEED_BLITZ', { fx: 'tractorBeam', layer: 'back', at: 'floor' }, { fx: 'graspingHands', at: 'screen' }, { fx: 'moeTriBeam' }],
  king_of_knights: ['D05_BEAM_OVERDRIVE', { fx: 'holyPillar', layer: 'back', at: 'floor' }, { fx: 'sunburst', at: 'screen' }, { fx: 'excaliburBeam' }],
  dancer_hunter: ['D09_SPEED_BLITZ', { fx: 'sunburst', layer: 'back', at: 'floor' }, { fx: 'slashBarrage', at: 'screen' }, { fx: 'swordWaltz' }],
  byakugan_princess: ['D09_SPEED_BLITZ', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'blessing', at: 'screen' }, { fx: 'twinLionFists' }],
  red_diva: ['D02_DUAL_ELEMENT', { fx: 'confetti', layer: 'back', at: 'floor' }, { fx: 'concertWave', at: 'screen' }, { fx: 'totMusica' }],
  crimson_explosion: ['D07_COLOSSAL_DROP', { fx: 'torch', layer: 'back', at: 'floor' }, { fx: 'bigExplosion', at: 'screen' }, { fx: 'megaExplosion' }],
  titania_knight: ['D05_BEAM_OVERDRIVE', { fx: 'brazier', layer: 'back', at: 'floor' }, { fx: 'slashBarrage', at: 'screen' }, { fx: 'heavensWheel' }],
  lycoris_ace: ['D09_SPEED_BLITZ', { fx: 'fireflies', layer: 'back', at: 'floor' }, { fx: 'muzzlePistol', at: 'screen' }, { fx: 'lycorisFlash' }],
  electro_archon: ['D03_IAIDO_DELAYED', { fx: 'thunderclap', layer: 'back', at: 'floor' }, { fx: 'ballLightning', at: 'screen' }, { fx: 'musouSlash' }],
  jade_lightning: ['D03_IAIDO_DELAYED', { fx: 'chainLightning', layer: 'back', at: 'floor' }, { fx: 'electrified', at: 'screen' }, { fx: 'stellarThunder' }],
  railgun_ace: ['D05_BEAM_OVERDRIVE', { fx: 'electrified', layer: 'back', at: 'floor' }, { fx: 'plasmaBall', at: 'screen' }, { fx: 'coinRailgun' }],
  crimson_archer: ['D03_IAIDO_DELAYED', { fx: 'fireflies', layer: 'back', at: 'floor' }, { fx: 'fireworkBurst', at: 'screen' }, { fx: 'moonlightArrow' }],
  scarf_sentinel: ['D03_IAIDO_DELAYED', { fx: 'chargeUp', layer: 'back', at: 'floor' }, { fx: 'slashBarrage', at: 'screen' }, { fx: 'crimsonScarfSpin' }],
  zenin_blade: ['D07_COLOSSAL_DROP', { fx: 'chargeUp', layer: 'back', at: 'floor' }, { fx: 'heavyLanding', at: 'screen' }, { fx: 'splitSoulCut' }],
  bamboo_demon: ['D07_COLOSSAL_DROP', { fx: 'brazier', layer: 'back', at: 'floor' }, { fx: 'fireworkBurst', at: 'screen' }, { fx: 'explodingBlood' }],
  blood_fiend: ['D09_SPEED_BLITZ', { fx: 'bleeding', layer: 'back', at: 'floor' }, { fx: 'hammerSmash', at: 'screen' }, { fx: 'bloodCarnage' }],
  control_devil: ['D01_DOMAIN_OVERRIDE', { fx: 'graspingHands', layer: 'back', at: 'floor' }, { fx: 'cursed', at: 'screen' }, { fx: 'controlChains' }],
  starlight_idol: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', layer: 'back', at: 'floor' }, { fx: 'fireworkBurst', at: 'screen' }, { fx: 'starlightIdol' }],
};
