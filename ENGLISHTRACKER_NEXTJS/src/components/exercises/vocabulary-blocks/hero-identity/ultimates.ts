// Each hero's ultimate: one of the 10 Ulti Director Archetypes and three themed cues (backdrop/setup,
// transition/convergence, payoff) using the 27 hue-shifted PAL.* ramps and Wave D pixelfx modules.
import type { UltiCast } from './stagings';

export const HERO_ULTI_CAST: Readonly<Record<string, UltiCast>> = {
  // 1. Hơi Thở Diệt Quỷ (breathing)
  water_breather: ['D08_FORTRESS_COUNTER', { fx: 'rain', layer: 'back', at: 'screen' }, { fx: 'waterBreatherStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'waterBreatherStar1', at: 'boss' }],
  flame_pillar: ['D05_BEAM_OVERDRIVE', { fx: 'fireRing', layer: 'back', at: 'hero' }, { fx: 'flamePillarStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'flamePillarStar1', at: 'boss' }],
  thunder_ronin: ['D03_IAIDO_DELAYED', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'thunderRoninStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'thunderRoninStar1', at: 'boss' }],
  emerald_saber: ['D09_SPEED_BLITZ', { fx: 'fallingLeaves', layer: 'back', at: 'screen' }, { fx: 'emeraldSaberStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'emeraldSaberStar1', at: 'boss' }],
  crimson_moon: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', palette: 'own', layer: 'back', at: 'screen' }, { fx: 'crimsonMoonStrike', opts: { g: 'cross', v: 3 } }, { fx: 'soundScore', palette: 'own' }],
  lunar_samurai: ['D01_DOMAIN_OVERRIDE', { fx: 'eclipse', layer: 'back', at: 'screen' }, { fx: 'lunarSamuraiStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'lunarSamuraiStar1', at: 'boss' }],
  sun_breath: ['D02_DUAL_ELEMENT', { fx: 'whirlpool', layer: 'back', at: 'floor' }, { fx: 'sunBreathStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'sunBreathStar1', at: 'boss' }],
  mist_breath: ['D03_IAIDO_DELAYED', { fx: 'fog', layer: 'back', at: 'screen' }, { fx: 'mistBreathStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'mistBreathStar1', at: 'boss' }],
  insect_breath: ['D04_CRITTER_SWARM', { fx: 'butterfly', layer: 'back', at: 'mid' }, { fx: 'insectBreathStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'insectBreathStar1', at: 'boss' }],
  love_breath: ['D10_THEATRICAL_FINALE', { fx: 'cherryBlossoms', layer: 'back', at: 'screen' }, { fx: 'loveBreathStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'loveBreathStar1', at: 'boss' }],

  // 2. Nhãn Thuật & Chakra (chakra)
  spiral_ninja: ['D03_IAIDO_DELAYED', { fx: 'teleporterPad', layer: 'back', at: 'floor' }, { fx: 'spiralNinjaStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'spiralNinjaStar1', at: 'boss' }],
  nine_tails: ['D02_DUAL_ELEMENT', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'nineTailsStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'nineTailsStar1', at: 'boss' }],
  storm_avenger: ['D07_COLOSSAL_DROP', { fx: 'storm', layer: 'back', at: 'screen' }, { fx: 'stormAvengerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'stormAvengerStar1', at: 'boss' }],
  scarlet_sharingan: ['D06_CHRONO_GLITCH', { fx: 'eyeball', layer: 'back', at: 'mid' }, { fx: 'scarletSharinganStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'scarletSharinganStar1', at: 'boss' }],

  // 3. Bí Thuật Gia Tộc & Linh Thú (clan)
  beast_tamer: ['D09_SPEED_BLITZ', { fx: 'smokeBomb', palette: 'dust', layer: 'back', at: 'hero' }, { fx: 'beastTamerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'beastTamerStar1', at: 'boss' }],
  ink_painter: ['D04_CRITTER_SWARM', { fx: 'snake', layer: 'back', at: 'floor' }, { fx: 'inkPainterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'inkPainterStar1', at: 'boss' }],
  insect_shifter: ['D04_CRITTER_SWARM', { fx: 'fireflies', layer: 'back', at: 'screen' }, { fx: 'insectShifterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'insectShifterStar1', at: 'boss' }],
  sprout_guardian: ['D07_COLOSSAL_DROP', { fx: 'halo', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'sproutGuardianStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'sproutGuardianStar1', at: 'boss' }],
  shadow_summoner: ['D04_CRITTER_SWARM', { fx: 'frog', layer: 'back', at: 'floor' }, { fx: 'shadowSummonerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'shadowSummonerStar1', at: 'boss' }],

  // 4. Khí Công & Tiểu Vũ Trụ (ki + stage)
  sun_saiyan: ['D07_COLOSSAL_DROP', { fx: 'godRays', layer: 'back', at: 'screen' }, { fx: 'sunSaiyanStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'sunSaiyanStar1', at: 'boss' }],
  ki_master: ['D05_BEAM_OVERDRIVE', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'kiMasterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'kiMasterStar1', at: 'boss' }],
  pegasus_knight: ['D09_SPEED_BLITZ', { fx: 'shootingStars', layer: 'back', at: 'screen' }, { fx: 'pegasusKnightStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'pegasusKnightStar1', at: 'boss' }],
  dragon_emperor: ['D08_FORTRESS_COUNTER', { fx: 'divineShield', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'dragonEmperorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dragonEmperorStar1', at: 'boss' }],
  phoenix_saint: ['D04_CRITTER_SWARM', { fx: 'bird', layer: 'back', at: 'mid' }, { fx: 'phoenixSaintStrike', opts: { g: 'cross', v: 3 } }, { fx: 'phoenixWings' }],
  moon_sailor: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', layer: 'back', at: 'screen' }, { fx: 'moonSailorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'moonSailorStar1', at: 'boss' }],

  // 5. Ma Pháp Kỵ Sĩ Đoàn (knight)
  black_clover: ['D03_IAIDO_DELAYED', { fx: 'shadowFlames', layer: 'back', at: 'hero' }, { fx: 'blackCloverStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'blackCloverStar1', at: 'boss' }],
  wind_yuno: ['D02_DUAL_ELEMENT', { fx: 'wisp', layer: 'back', at: 'hero' }, { fx: 'windYunoStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'windYunoStar1', at: 'boss' }],
  devil_hunter: ['D03_IAIDO_DELAYED', { fx: 'blackHole', layer: 'back', at: 'mid' }, { fx: 'devilHunterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'devilHunterStar1', at: 'boss' }],
  story_reader: ['D05_BEAM_OVERDRIVE', { fx: 'fishSchool', layer: 'back', at: 'mid' }, { fx: 'storyReaderStrike', opts: { g: 'cross', v: 3 } }, { fx: 'storyReaderStar1' }],

  // 6. Đại Pháp Sư Nguyên Tố (archmage)
  fire_fairy: ['D02_DUAL_ELEMENT', { fx: 'fireRing', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'fireFairyStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'fireFairyStar1', at: 'boss' }],
  reincarnated_mage: ['D07_COLOSSAL_DROP', { fx: 'clouds', layer: 'back', at: 'screen' }, { fx: 'reincarnatedMageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'reincarnatedMageStar1', at: 'boss' }],
  returner_magic: ['D08_FORTRESS_COUNTER', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'returnerMagicStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'returnerMagicStar1', at: 'boss' }],
  slime_king: ['D01_DOMAIN_OVERRIDE', { fx: 'slime', layer: 'back', at: 'hero' }, { fx: 'slimeKingStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'slimeKingStar1', at: 'boss' }],
  solar_flux: ['D07_COLOSSAL_DROP', { fx: 'godRays', layer: 'back', at: 'screen' }, { fx: 'solarFluxStrike', opts: { g: 'cross', v: 3 } }, { fx: 'cruelSun', at: 'screen' }],

  // 7. Lãnh Địa & Phá Luật (domain)
  infinity_sorcerer: ['D01_DOMAIN_OVERRIDE', { fx: 'unlimitedVoid', palette: 'own', layer: 'back', at: 'boss' }, { fx: 'infinitySorcererStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'infinitySorcererStar1', at: 'boss' }],
  abyss_king: ['D01_DOMAIN_OVERRIDE', { fx: 'hexSigil', layer: 'back', at: 'floor' }, { fx: 'abyssKingStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'abyssKingStar1', at: 'boss' }],
  dream_swordsman: ['D06_CHRONO_GLITCH', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'dreamSwordsmanStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dreamSwordsmanStar1', at: 'boss' }],
  time_sage: ['D06_CHRONO_GLITCH', { fx: 'timeStop', layer: 'back', at: 'screen' }, { fx: 'timeSageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'timeSageStar1', at: 'boss' }],
  time_leaper: ['D06_CHRONO_GLITCH', { fx: 'curse', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'timeLeaperStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'timeLeaperStar1', at: 'boss' }],

  // 8. Trừ Tà & Hỏa Ngục (exorcist)
  spirit_medium: ['D01_DOMAIN_OVERRIDE', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'spiritMediumStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'spiritMediumStar1', at: 'boss' }],
  blue_exorcist: ['D05_BEAM_OVERDRIVE', { fx: 'wisp', layer: 'back', at: 'hero' }, { fx: 'blueExorcistStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'blueExorcistStar1', at: 'boss' }],
  void_reaper: ['D01_DOMAIN_OVERRIDE', { fx: 'soulRise', layer: 'back', at: 'floor', actorProxy: 'boss' }, { fx: 'voidReaperStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'voidReaperStar1', at: 'boss' }],

  // 9. Giải Phóng Bankai (bankai)
  soul_swordsman: ['D03_IAIDO_DELAYED', { fx: 'rain', layer: 'back', at: 'screen' }, { fx: 'soulSwordsmanStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'soulSwordsmanStar1', at: 'boss' }],
  electric_cat: ['D09_SPEED_BLITZ', { fx: 'electrified', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'electricCatStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'electricCatStar1', at: 'boss' }],
  saw_berserker: ['D07_COLOSSAL_DROP', { fx: 'flyingSkull', layer: 'back', at: 'mid' }, { fx: 'sawBerserkerStrike', opts: { g: 'cross', v: 3 } }, { fx: 'zarakiCleave', at: 'floor' }],

  // 10. Hải Tặc (pirate)
  rubber_captain: ['D07_COLOSSAL_DROP', { fx: 'clouds', layer: 'back', at: 'screen' }, { fx: 'rubberCaptainStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'rubberCaptainStar1', at: 'boss' }],
  three_sword: ['D03_IAIDO_DELAYED', { fx: 'shadowFlames', layer: 'back', at: 'hero' }, { fx: 'threeSwordStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'threeSwordStar1', at: 'boss' }],
  flame_brawler: ['D07_COLOSSAL_DROP', { fx: 'fireflies', layer: 'back', at: 'screen' }, { fx: 'flameBrawlerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'flameBrawlerStar1', at: 'boss' }],
  dumpling_chef: ['D09_SPEED_BLITZ', { fx: 'haste', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'dumplingChefStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dumplingChefStar1', at: 'boss' }],

  // 11. Giả Kim & Kỹ Thuật (alchemy + machina)
  steel_alchemist: ['D08_FORTRESS_COUNTER', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'steelAlchemistStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'steelAlchemistStar1', at: 'boss' }],
  alchemist_flame: ['D05_BEAM_OVERDRIVE', { fx: 'fireRing', layer: 'back', at: 'floor', actorProxy: 'hero' }, { fx: 'alchemistFlameStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'alchemistFlameStar1', at: 'boss' }],
  alchemy_princess: ['D08_FORTRESS_COUNTER', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'alchemyPrincessStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'alchemyPrincessStar1', at: 'boss' }],
  stone_scientist: ['D08_FORTRESS_COUNTER', { fx: 'hologram', layer: 'back', at: 'screen' }, { fx: 'stoneScientistStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'stoneScientistStar1', at: 'boss' }],
  estate_engineer: ['D10_THEATRICAL_FINALE', { fx: 'coinSpin', palette: 'gold', layer: 'back', at: 'screen' }, { fx: 'estateEngineerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'estateEngineerStar1', at: 'boss' }],
  mecha_pilot: ['D05_BEAM_OVERDRIVE', { fx: 'energyCore', layer: 'back', at: 'hero' }, { fx: 'mechaPilotStrike', opts: { g: 'cross', v: 3 } }, { fx: 'gigaDrill' }],
  greatest_builder: ['D06_CHRONO_GLITCH', { fx: 'teleporterPad', layer: 'back', at: 'floor' }, { fx: 'greatestBuilderStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'greatestBuilderStar1', at: 'boss' }],
  nano_murim: ['D06_CHRONO_GLITCH', { fx: 'hologram', layer: 'back', at: 'screen' }, { fx: 'nanoMurimStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'nanoMurimStar1', at: 'boss' }],

  // 12. Anh Hùng & Siêu Năng (academy + onepunch)
  hero_academy: ['D09_SPEED_BLITZ', { fx: 'electrified', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'heroAcademyStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'heroAcademyStar1', at: 'boss' }],
  blast_hero: ['D07_COLOSSAL_DROP', { fx: 'jetpack', palette: 'fire', layer: 'back', at: 'hero' }, { fx: 'blastHeroStrike', opts: { g: 'cross', v: 3 } }, { fx: 'howitzerImpact' }],
  gravity_hero: ['D07_COLOSSAL_DROP', { fx: 'tractorBeam', layer: 'back', at: 'floor' }, { fx: 'gravityHeroStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'gravityHeroStar1', at: 'boss' }],
  frost_flame: ['D02_DUAL_ELEMENT', { fx: 'blizzardVortex', palette: 'ice', layer: 'back', at: 'floor' }, { fx: 'frostFlameStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'frostFlameStar1', at: 'boss' }],
  caped_puncher: ['D07_COLOSSAL_DROP', { fx: 'clouds', layer: 'back', at: 'screen' }, { fx: 'capedPuncherStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'capedPuncherStar1', at: 'boss' }],
  hero_hunter: ['D02_DUAL_ELEMENT', { fx: 'whirlpool', layer: 'back', at: 'hero' }, { fx: 'heroHunterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'heroHunterStar1', at: 'boss' }],
  esper_child: ['D07_COLOSSAL_DROP', { fx: 'aurora', layer: 'back', at: 'screen' }, { fx: 'esperChildStrike', opts: { g: 'cross', v: 3 } }, { fx: 'psychicCrush' }],

  // 13. Quyền Vương (brawler)
  boxer_ghost: ['D09_SPEED_BLITZ', { fx: 'haste', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'boxerGhostStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'boxerGhostStar1', at: 'boss' }],
  murim_log: ['D03_IAIDO_DELAYED', { fx: 'shootingStars', layer: 'back', at: 'screen' }, { fx: 'murimLogStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'murimLogStar1', at: 'boss' }],
  iron_monk: ['D05_BEAM_OVERDRIVE', { fx: 'halo', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'ironMonkStrike', opts: { g: 'cross', v: 3 } }, { fx: 'guanyin' }],
  barbarian_survivor: ['D07_COLOSSAL_DROP', { fx: 'rage', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'barbarianSurvivorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'barbarianSurvivorStar1', at: 'boss' }],

  // 14. Thợ Săn & Ác Ma (nen + devil)
  godspeed_kid: ['D09_SPEED_BLITZ', { fx: 'electrified', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'godspeedKidStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'godspeedKidStar1', at: 'boss' }],
  hunters_chain: ['D08_FORTRESS_COUNTER', { fx: 'eyeball', layer: 'back', at: 'hero' }, { fx: 'huntersChainStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'huntersChainStar1', at: 'boss' }],
  card_magician: ['D10_THEATRICAL_FINALE', { fx: 'confetti', layer: 'back', at: 'screen' }, { fx: 'cardMagicianStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'cardMagicianStar1', at: 'boss' }],
  levelling_farmer: ['D07_COLOSSAL_DROP', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'levellingFarmerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'levellingFarmerStar1', at: 'boss' }],
  chain_hunter: ['D09_SPEED_BLITZ', { fx: 'bleeding', palette: 'blood', layer: 'back', at: 'boss', actorProxy: 'boss' }, { fx: 'chainHunterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'chainHunterStar1', at: 'boss' }],
  spy_thorn: ['D03_IAIDO_DELAYED', { fx: 'cherryBlossoms', layer: 'back', at: 'screen' }, { fx: 'spyThornStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'spyThornStar1', at: 'boss' }],
  chainsaw_heart: ['D09_SPEED_BLITZ', { fx: 'rage', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'chainsawHeartStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'chainsawHeartStar1', at: 'boss' }],
  bomb_devil: ['D07_COLOSSAL_DROP', { fx: 'fireworkRocket', layer: 'back', at: 'hero' }, { fx: 'bombDevilStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'bombDevilStar1', at: 'boss' }],

  // 15. Quân Đoàn Bóng Đêm (shadow)
  solo_monarch: ['D04_CRITTER_SWARM', { fx: 'shadowLegionRise', layer: 'back', at: 'floor' }, { fx: 'soloMonarchStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'soloMonarchStar1', at: 'boss' }],
  solo_iron: ['D03_IAIDO_DELAYED', { fx: 'shadowLegionRise', layer: 'back', at: 'floor' }, { fx: 'soloIronStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'soloIronStar1', at: 'boss' }],
  shadow_atomic: ['D05_BEAM_OVERDRIVE', { fx: 'magicCircle', layer: 'back', at: 'floor' }, { fx: 'shadowAtomicStrike', opts: { g: 'cross', v: 3 } }, { fx: 'iAmAtomic' }],
  noble_vampire: ['D01_DOMAIN_OVERRIDE', { fx: 'bat', layer: 'back', at: 'mid' }, { fx: 'nobleVampireStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'nobleVampireStar1', at: 'boss' }],

  // 16. Tháp Thần & Thương (tower)
  tower_bam: ['D05_BEAM_OVERDRIVE', { fx: 'whirlpool', layer: 'back', at: 'floor' }, { fx: 'towerBamStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'towerBamStar1', at: 'boss' }],
  tower_khun: ['D08_FORTRESS_COUNTER', { fx: 'laserGrid', layer: 'back', at: 'floor' }, { fx: 'towerKhunStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'towerKhunStar1', at: 'boss' }],
  tower_rak: ['D07_COLOSSAL_DROP', { fx: 'dirtExplosion', palette: 'earth', layer: 'back', at: 'hero' }, { fx: 'towerRakStrike', opts: { g: 'cross', v: 3 } }, { fx: 'thunderSpear', at: 'floor' }],
  tower_climber: ['D03_IAIDO_DELAYED', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'towerClimberStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'towerClimberStar1', at: 'boss' }],
  spear_hero: ['D05_BEAM_OVERDRIVE', { fx: 'featherBurst', layer: 'back', at: 'hero' }, { fx: 'spearHeroStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'spearHeroStar1', at: 'boss' }],

  // 17. Võ Lâm Kiếm Khí (murim)
  mount_hua: ['D10_THEATRICAL_FINALE', { fx: 'cherryBlossoms', layer: 'back', at: 'screen' }, { fx: 'mountHuaStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'mountHuaStar1', at: 'boss' }],
  plum_swordsman: ['D02_DUAL_ELEMENT', { fx: 'snow', layer: 'back', at: 'screen' }, { fx: 'plumSwordsmanStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'plumSwordsmanStar1', at: 'boss' }],
  murim_reborn: ['D03_IAIDO_DELAYED', { fx: 'fog', layer: 'back', at: 'screen' }, { fx: 'murimRebornStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'murimRebornStar1', at: 'boss' }],
  nano_demon: ['D06_CHRONO_GLITCH', { fx: 'scanner', layer: 'back', at: 'boss', actorProxy: 'boss' }, { fx: 'nanoDemonStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'nanoDemonStar1', at: 'boss' }],

  // 18. Kiếm Sĩ Huyền Thoại (blades + berserker)
  azure_blade: ['D09_SPEED_BLITZ', { fx: 'haste', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'azureBladeStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'azureBladeStar1', at: 'boss' }],
  aurora_valkyrie: ['D09_SPEED_BLITZ', { fx: 'featherBurst', layer: 'back', at: 'hero' }, { fx: 'auroraValkyrieStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'auroraValkyrieStar1', at: 'boss' }],
  dungeon_farmer: ['D05_BEAM_OVERDRIVE', { fx: 'chargeUp', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'dungeonFarmerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dungeonFarmerStar1', at: 'boss' }],
  steel_vanguard: ['D03_IAIDO_DELAYED', { fx: 'rage', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'steelVanguardStrike', opts: { g: 'cross', v: 3 } }, { fx: 'dragonSlayer', actorProxy: 'boss' }],
  sky_scout: ['D09_SPEED_BLITZ', { fx: 'jetpack', palette: 'smoke', layer: 'back', at: 'hero' }, { fx: 'skyScoutStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'skyScoutStar1', at: 'boss' }],
  titan_heir: ['D07_COLOSSAL_DROP', { fx: 'fog', layer: 'back', at: 'screen' }, { fx: 'titanHeirStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'titanHeirStar1', at: 'boss' }],
  shield_hero: ['D08_FORTRESS_COUNTER', { fx: 'divineShield', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'shieldHeroStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'shieldHeroStar1', at: 'boss' }],

  // 19. Chòm Sao & Kịch Bản (stars)
  reader_omniscient: ['D01_DOMAIN_OVERRIDE', { fx: 'hologram', layer: 'back', at: 'screen' }, { fx: 'readerOmniscientStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'readerOmniscientStar1', at: 'boss' }],
  constellation_writer: ['D10_THEATRICAL_FINALE', { fx: 'shootingStars', layer: 'back', at: 'screen' }, { fx: 'constellationWriterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'constellationWriterStar1', at: 'boss' }],
  idol_mage: ['D05_BEAM_OVERDRIVE', { fx: 'confetti', layer: 'back', at: 'screen' }, { fx: 'idolMageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'idolMageStar1', at: 'boss' }],
  unordinary_ace: ['D06_CHRONO_GLITCH', { fx: 'glitch', layer: 'back', at: 'hero', actorProxy: 'hero' }, { fx: 'unordinaryAceStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'unordinaryAceStar1', at: 'boss' }],

  // Wave E: 50 Iconic Female 3D Heroes (#101-#150)
  frost_demon_maid: ['D07_COLOSSAL_DROP', { fx: 'snow', layer: 'back', at: 'floor' }, { fx: 'frostDemonMaidStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'frostDemonMaidStar1', at: 'boss' }],
  frost_spirit: ['D05_BEAM_OVERDRIVE', { fx: 'snow', layer: 'back', at: 'floor' }, { fx: 'frostSpiritStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'frostSpiritStar1', at: 'boss' }],
  ice_general: ['D03_IAIDO_DELAYED', { fx: 'blizzardVortex', layer: 'back', at: 'floor' }, { fx: 'iceGeneralStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'iceGeneralStar1', at: 'boss' }],
  snow_dancer: ['D10_THEATRICAL_FINALE', { fx: 'snow', layer: 'back', at: 'floor' }, { fx: 'freeze' }, { fx: 'frostMoonPillar', at: 'boss' }],
  oni_princess: ['D07_COLOSSAL_DROP', { fx: 'storm', layer: 'back', at: 'floor' }, { fx: 'lightningStrike' }, { fx: 'thunderBagua', at: 'boss' }],
  giant_maiden: ['D02_DUAL_ELEMENT', { fx: 'fog', layer: 'back', at: 'floor' }, { fx: 'dirtExplosion' }, { fx: 'sandCoil', at: 'boss' }],
  slug_hokage: ['D09_SPEED_BLITZ', { fx: 'cherryBlossoms', layer: 'back', at: 'floor' }, { fx: 'slugHokageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'slugHokageStar1', at: 'boss' }],
  stone_empress: ['D05_BEAM_OVERDRIVE', { fx: 'charmed', layer: 'back', at: 'floor' }, { fx: 'stoneEmpressStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'stoneEmpressStar1', at: 'boss' }],
  obsidian_guardian: ['D08_FORTRESS_COUNTER', { fx: 'forceField', layer: 'back', at: 'floor' }, { fx: 'obsidianGuardianStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'obsidianGuardianStar1', at: 'boss' }],
  quantum_bunny: ['D06_CHRONO_GLITCH', { fx: 'glitch', layer: 'back', at: 'floor' }, { fx: 'quantumBunnyStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'quantumBunnyStar1', at: 'boss' }],
  time_rebel: ['D06_CHRONO_GLITCH', { fx: 'timeStop', layer: 'back', at: 'floor' }, { fx: 'timeRebelStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'timeRebelStar1', at: 'boss' }],
  clock_spirit: ['D03_IAIDO_DELAYED', { fx: 'timeStop', layer: 'back', at: 'floor' }, { fx: 'clockSpiritStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'clockSpiritStar1', at: 'boss' }],
  goddess_hope: ['D05_BEAM_OVERDRIVE', { fx: 'fireflies', layer: 'back', at: 'floor' }, { fx: 'goddessHopeStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'goddessHopeStar1', at: 'boss' }],
  hydro_actress: ['D02_DUAL_ELEMENT', { fx: 'fountain', layer: 'back', at: 'floor' }, { fx: 'hydroActressStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'hydroActressStar1', at: 'boss' }],
  storm_navigator: ['D07_COLOSSAL_DROP', { fx: 'rain', layer: 'back', at: 'floor' }, { fx: 'stormNavigatorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'stormNavigatorStar1', at: 'boss' }],
  water_goddess: ['D10_THEATRICAL_FINALE', { fx: 'confetti', layer: 'back', at: 'floor' }, { fx: 'waterGoddessStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'waterGoddessStar1', at: 'boss' }],
  water_king_mage: ['D09_SPEED_BLITZ', { fx: 'ripples', layer: 'back', at: 'floor' }, { fx: 'waterKingMageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'waterKingMageStar1', at: 'boss' }],
  auto_memory_doll: ['D06_CHRONO_GLITCH', { fx: 'fireflies', layer: 'back', at: 'floor' }, { fx: 'autoMemoryDollStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'autoMemoryDollStar1', at: 'boss' }],
  yorha_blade: ['D03_IAIDO_DELAYED', { fx: 'hologram', layer: 'back', at: 'floor' }, { fx: 'yorhaBladeStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'yorhaBladeStar1', at: 'boss' }],
  cyborg_eighteen: ['D05_BEAM_OVERDRIVE', { fx: 'energyCore', layer: 'back', at: 'floor' }, { fx: 'cyborgEighteenStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'cyborgEighteenStar1', at: 'boss' }],
  darling_pilot: ['D07_COLOSSAL_DROP', { fx: 'jetpack', layer: 'back', at: 'floor' }, { fx: 'darlingPilotStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'darlingPilotStar1', at: 'boss' }],
  phantom_sniper: ['D03_IAIDO_DELAYED', { fx: 'scanner', layer: 'back', at: 'floor' }, { fx: 'laserBolt' }, { fx: 'hecateSnipe', at: 'boss' }],
  imperial_apothecary: ['D04_CRITTER_SWARM', { fx: 'poisonCloud', layer: 'back', at: 'floor' }, { fx: 'imperialApothecaryStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'imperialApothecaryStar1', at: 'boss' }],
  bloom_scholar: ['D09_SPEED_BLITZ', { fx: 'cherryBlossoms', layer: 'back', at: 'floor' }, { fx: 'bluntHit' }, { fx: 'cienFleur', at: 'boss' }],
  blossom_medic: ['D02_DUAL_ELEMENT', { fx: 'cherryBlossoms', layer: 'back', at: 'floor' }, { fx: 'bluntHit' }, { fx: 'cherryClash', at: 'boss' }],
  flower_breather: ['D03_IAIDO_DELAYED', { fx: 'fallingLeaves', layer: 'back', at: 'floor' }, { fx: 'flowerBreatherStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'flowerBreatherStar1', at: 'boss' }],
  cosplay_queen: ['D06_CHRONO_GLITCH', { fx: 'confetti', layer: 'back', at: 'floor' }, { fx: 'cosplayQueenStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'cosplayQueenStar1', at: 'boss' }],
  eternal_elf: ['D05_BEAM_OVERDRIVE', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'eternalElfStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'eternalElfStar1', at: 'boss' }],
  purple_mage: ['D06_CHRONO_GLITCH', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'arcaneMissiles' }, { fx: 'soulTrackVolley', at: 'boss' }],
  card_captor: ['D09_SPEED_BLITZ', { fx: 'clouds', layer: 'back', at: 'floor' }, { fx: 'cardCaptorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'cardCaptorStar1', at: 'boss' }],
  star_dress_mage: ['D04_CRITTER_SWARM', { fx: 'waterfall', layer: 'back', at: 'floor' }, { fx: 'starDressMageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'starDressMageStar1', at: 'boss' }],
  crimson_magus: ['D03_IAIDO_DELAYED', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'crimsonMagusStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'crimsonMagusStar1', at: 'boss' }],
  psychic_gyaru: ['D09_SPEED_BLITZ', { fx: 'tractorBeam', layer: 'back', at: 'floor' }, { fx: 'psychicGyaruStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'psychicGyaruStar1', at: 'boss' }],
  king_of_knights: ['D03_IAIDO_DELAYED', { fx: 'clouds', layer: 'back', at: 'floor' }, { fx: 'kingOfKnightsStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'kingOfKnightsStar1', at: 'boss' }],
  dancer_hunter: ['D09_SPEED_BLITZ', { fx: 'haste', layer: 'back', at: 'floor' }, { fx: 'dancerHunterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dancerHunterStar1', at: 'boss' }],
  byakugan_princess: ['D09_SPEED_BLITZ', { fx: 'runeCircle', layer: 'back', at: 'floor' }, { fx: 'byakuganPrincessStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'byakuganPrincessStar1', at: 'boss' }],
  red_diva: ['D10_THEATRICAL_FINALE', { fx: 'confetti', layer: 'back', at: 'floor' }, { fx: 'redDivaStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'redDivaStar1', at: 'boss' }],
  crimson_explosion: ['D09_SPEED_BLITZ', { fx: 'torch', layer: 'back', at: 'floor' }, { fx: 'crimsonExplosionStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'crimsonExplosionStar1', at: 'boss' }],
  titania_knight: ['D06_CHRONO_GLITCH', { fx: 'halo', layer: 'back', at: 'floor' }, { fx: 'titaniaKnightStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'titaniaKnightStar1', at: 'boss' }],
  lycoris_ace: ['D09_SPEED_BLITZ', { fx: 'fireflies', layer: 'back', at: 'floor' }, { fx: 'lycorisAceStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'lycorisAceStar1', at: 'boss' }],
  electro_archon: ['D06_CHRONO_GLITCH', { fx: 'storm', layer: 'back', at: 'floor' }, { fx: 'electroArchonStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'electroArchonStar1', at: 'boss' }],
  jade_lightning: ['D09_SPEED_BLITZ', { fx: 'scanner', layer: 'back', at: 'floor' }, { fx: 'jadeLightningStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'jadeLightningStar1', at: 'boss' }],
  railgun_ace: ['D05_BEAM_OVERDRIVE', { fx: 'electrified', layer: 'back', at: 'floor' }, { fx: 'railgunAceStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'railgunAceStar1', at: 'boss' }],
  crimson_archer: ['D03_IAIDO_DELAYED', { fx: 'fallingLeaves', layer: 'back', at: 'floor' }, { fx: 'crescentWave' }, { fx: 'windScars', at: 'boss' }],
  scarf_sentinel: ['D09_SPEED_BLITZ', { fx: 'clouds', layer: 'back', at: 'floor' }, { fx: 'scarfSentinelStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'scarfSentinelStar1', at: 'boss' }],
  zenin_blade: ['D02_DUAL_ELEMENT', { fx: 'fog', layer: 'back', at: 'floor' }, { fx: 'zeninBladeStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'zeninBladeStar1', at: 'boss' }],
  bamboo_demon: ['D09_SPEED_BLITZ', { fx: 'fireRing', layer: 'back', at: 'floor' }, { fx: 'bambooDemonStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'bambooDemonStar1', at: 'boss' }],
  blood_fiend: ['D07_COLOSSAL_DROP', { fx: 'bleeding', layer: 'back', at: 'floor' }, { fx: 'bloodFiendStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'bloodFiendStar1', at: 'boss' }],
  control_devil: ['D09_SPEED_BLITZ', { fx: 'scanner', layer: 'back', at: 'floor' }, { fx: 'controlDevilStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'controlDevilStar1', at: 'boss' }],
  starlight_idol: ['D10_THEATRICAL_FINALE', { fx: 'confetti', layer: 'back', at: 'floor' }, { fx: 'starlightIdolStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'starlightIdolStar1', at: 'boss' }],
};
