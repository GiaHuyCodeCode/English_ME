// Each hero's ultimate: one of the 10 Ulti Director Archetypes and three themed cues (backdrop/setup,
// transition/convergence, payoff) using the 27 hue-shifted PAL.* ramps and Wave D pixelfx modules.
import type { UltiCast } from './stagings';

export const HERO_ULTI_CAST: Readonly<Record<string, UltiCast>> = {
  // 1. Hơi Thở Diệt Quỷ (breathing)
  water_breather: ['D08_FORTRESS_COUNTER', { fx: 'waterBreatherStrike', opts: { dance: 'surface' }, layer: 'back', at: 'boss' }, { fx: 'waterBreatherStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'waterBreatherStar1', at: 'boss' }],
  flame_pillar: ['D05_BEAM_OVERDRIVE', { fx: 'flamePillarStrike', opts: { dance: 'unknowing' }, layer: 'back', at: 'boss' }, { fx: 'flamePillarStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'flamePillarStar1', at: 'boss' }],
  thunder_ronin: ['D03_IAIDO_DELAYED', { fx: 'thunderRoninStrike', opts: { dance: 'sixfold' }, layer: 'back', at: 'boss' }, { fx: 'thunderRoninStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'thunderRoninStar1', at: 'boss' }],
  emerald_saber: ['D09_SPEED_BLITZ', { fx: 'emeraldSaberStrike', opts: { dance: 'dust' }, layer: 'back', at: 'boss' }, { fx: 'emeraldSaberStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'emeraldSaberStar1', at: 'boss' }],
  crimson_moon: ['D10_THEATRICAL_FINALE', { fx: 'crimsonMoonStrike', opts: { dance: 'roar' }, layer: 'back', at: 'boss' }, { fx: 'crimsonMoonStrike', opts: { dance: 'string' }, at: 'boss', motion: 'static' }, { fx: 'crimsonMoonStar1' }],
  lunar_samurai: ['D01_DOMAIN_OVERRIDE', { fx: 'lunarSamuraiStrike', opts: { dance: 'evening' }, layer: 'back', at: 'boss' }, { fx: 'lunarSamuraiStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'lunarSamuraiStar1', at: 'boss' }],
  sun_breath: ['D02_DUAL_ELEMENT', { fx: 'sunBreathStrike', opts: { dance: 'wheel' }, layer: 'back', at: 'boss' }, { fx: 'sunBreathStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'sunBreathStar1', at: 'boss' }],
  mist_breath: ['D03_IAIDO_DELAYED', { fx: 'mistBreathStrike', opts: { dance: 'haze' }, layer: 'back', at: 'boss' }, { fx: 'mistBreathStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'mistBreathStar1', at: 'boss' }],
  insect_breath: ['D04_CRITTER_SWARM', { fx: 'insectBreathStrike', opts: { dance: 'caprice' }, layer: 'back', at: 'boss' }, { fx: 'insectBreathStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'insectBreathStar1', at: 'boss' }],
  love_breath: ['D10_THEATRICAL_FINALE', { fx: 'loveBreathStrike', opts: { dance: 'pangs' }, layer: 'back', at: 'boss' }, { fx: 'loveBreathStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'loveBreathStar1', at: 'boss' }],

  // 2. Nhãn Thuật & Chakra (chakra)
  spiral_ninja: ['D03_IAIDO_DELAYED', { fx: 'spiralNinjaFinish', layer: 'back', at: 'boss' }, { fx: 'spiralNinjaStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'spiralNinjaStar1', at: 'boss' }],
  nine_tails: ['D02_DUAL_ELEMENT', { fx: 'nineTailsStrike', opts: { dance: 'clones' }, layer: 'back', at: 'boss' }, { fx: 'nineTailsStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'nineTailsStar1', at: 'boss' }],
  storm_avenger: ['D07_COLOSSAL_DROP', { fx: 'stormAvengerStrike', opts: { dance: 'amaterasu' }, layer: 'back', at: 'boss' }, { fx: 'stormAvengerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'stormAvengerStar1', at: 'boss' }],
  scarlet_sharingan: ['D06_CHRONO_GLITCH', { fx: 'scarletSharinganStrike', opts: { dance: 'raikiri' }, layer: 'back', at: 'boss' }, { fx: 'scarletSharinganStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'scarletSharinganStar1', at: 'boss' }],

  // 3. Bí Thuật Gia Tộc & Linh Thú (clan)
  beast_tamer: ['D09_SPEED_BLITZ', { fx: 'beastTamerFinish', layer: 'back', at: 'boss' }, { fx: 'beastTamerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'beastTamerStar1', at: 'boss' }],
  ink_painter: ['D04_CRITTER_SWARM', { fx: 'inkPainterStrike', opts: { dance: 'birds' }, layer: 'back', at: 'boss' }, { fx: 'inkPainterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'inkPainterStar1', at: 'boss' }],
  insect_shifter: ['D04_CRITTER_SWARM', { fx: 'insectShifterFinish', layer: 'back', at: 'boss' }, { fx: 'insectShifterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'insectShifterStar1', at: 'boss' }],
  sprout_guardian: ['D07_COLOSSAL_DROP', { fx: 'sproutGuardianFinale', layer: 'back', at: 'boss' }, { fx: 'sproutGuardianStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'sproutGuardianStar1', at: 'boss' }],
  shadow_summoner: ['D04_CRITTER_SWARM', { fx: 'shadowSummonerStrike', opts: { dance: 'nue' }, layer: 'back', at: 'boss' }, { fx: 'shadowSummonerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'shadowSummonerStar1', at: 'boss' }],

  // 4. Khí Công & Tiểu Vũ Trụ (ki + stage)
  sun_saiyan: ['D07_COLOSSAL_DROP', { fx: 'sunSaiyanStrike', opts: { dance: 'vanish' }, layer: 'back', at: 'boss' }, { fx: 'sunSaiyanStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'sunSaiyanStar1', at: 'boss' }],
  ki_master: ['D05_BEAM_OVERDRIVE', { fx: 'kiMasterStrike', opts: { dance: 'bigbang' }, layer: 'back', at: 'boss' }, { fx: 'kiMasterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'kiMasterStar1', at: 'boss' }],
  pegasus_knight: ['D09_SPEED_BLITZ', { fx: 'pegasusKnightStrike', opts: { dance: 'rolling' }, layer: 'back', at: 'boss' }, { fx: 'pegasusKnightStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'pegasusKnightStar1', at: 'boss' }],
  dragon_emperor: ['D08_FORTRESS_COUNTER', { fx: 'dragonEmperorStrike', opts: { dance: 'excalibur' }, layer: 'back', at: 'boss' }, { fx: 'dragonEmperorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dragonEmperorStar1', at: 'boss' }],
  phoenix_saint: ['D04_CRITTER_SWARM', { fx: 'phoenixSaintStrike', opts: { dance: 'phWing' }, layer: 'back', at: 'boss' }, { fx: 'phoenixSaintStrike', opts: { dance: 'illusion' }, at: 'boss', motion: 'static' }, { fx: 'phoenixSaintStar1', at: 'boss' }],
  moon_sailor: ['D10_THEATRICAL_FINALE', { fx: 'moonSailorStrike', opts: { dance: 'escalation' }, layer: 'back', at: 'boss' }, { fx: 'moonSailorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'moonSailorStar1', at: 'boss' }],

  // 5. Ma Pháp Kỵ Sĩ Đoàn (knight)
  black_clover: ['D03_IAIDO_DELAYED', { fx: 'blackCloverStrike', opts: { dance: 'meteorite' }, layer: 'back', at: 'boss' }, { fx: 'blackCloverStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'blackCloverStar1', at: 'boss' }],
  wind_yuno: ['D02_DUAL_ELEMENT', { fx: 'windYunoStrike', opts: { dance: 'tornado' }, layer: 'back', at: 'boss' }, { fx: 'windYunoStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'windYunoStar1', at: 'boss' }],
  devil_hunter: ['D03_IAIDO_DELAYED', { fx: 'devilHunterStrike', opts: { dance: 'cloak' }, layer: 'back', at: 'boss' }, { fx: 'devilHunterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'devilHunterStar1', at: 'boss' }],
  story_reader: ['D05_BEAM_OVERDRIVE', { fx: 'storyReaderStrike', opts: { dance: 'roar' }, layer: 'back', at: 'boss' }, { fx: 'storyReaderStrike', opts: { dance: 'nest' }, at: 'boss', motion: 'static' }, { fx: 'storyReaderStar1' }],

  // 6. Đại Pháp Sư Nguyên Tố (archmage)
  fire_fairy: ['D02_DUAL_ELEMENT', { fx: 'fireFairyStrike', opts: { dance: 'wing' }, layer: 'back', at: 'boss' }, { fx: 'fireFairyStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'fireFairyStar1', at: 'boss' }],
  reincarnated_mage: ['D07_COLOSSAL_DROP', { fx: 'reincarnatedMageFinish', layer: 'back', at: 'boss' }, { fx: 'reincarnatedMageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'reincarnatedMageStar1', at: 'boss' }],
  returner_magic: ['D08_FORTRESS_COUNTER', { fx: 'returnerMagicFinish', layer: 'back', at: 'boss' }, { fx: 'returnerMagicStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'returnerMagicStar1', at: 'boss' }],
  slime_king: ['D01_DOMAIN_OVERRIDE', { fx: 'slimeKingStrike', opts: { dance: 'predator' }, layer: 'back', at: 'boss' }, { fx: 'slimeKingStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'slimeKingStar1', at: 'boss' }],
  solar_flux: ['D07_COLOSSAL_DROP', { fx: 'solarFluxStrike', opts: { dance: 'rhitta' }, layer: 'back', at: 'boss' }, { fx: 'solarFluxStrike', opts: { dance: 'cruel' }, at: 'boss', motion: 'static' }, { fx: 'solarFluxStar1' }],

  // 7. Lãnh Địa & Phá Luật (domain)
  infinity_sorcerer: ['D01_DOMAIN_OVERRIDE', { fx: 'infinitySorcererStrike', opts: { dance: 'lapse' }, layer: 'back', at: 'boss' }, { fx: 'infinitySorcererStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'infinitySorcererStar1', at: 'boss' }],
  abyss_king: ['D01_DOMAIN_OVERRIDE', { fx: 'abyssKingStrike', opts: { dance: 'cleave' }, layer: 'back', at: 'boss' }, { fx: 'abyssKingStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'abyssKingStar1', at: 'boss' }],
  dream_swordsman: ['D06_CHRONO_GLITCH', { fx: 'dreamSwordsmanStrike', opts: { dance: 'kyoka' }, layer: 'back', at: 'boss' }, { fx: 'dreamSwordsmanStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dreamSwordsmanStar1', at: 'boss' }],
  time_sage: ['D06_CHRONO_GLITCH', { fx: 'timeSageStrike', opts: { dance: 'wry' }, layer: 'back', at: 'boss' }, { fx: 'timeSageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'timeSageStar1', at: 'boss' }],
  time_leaper: ['D06_CHRONO_GLITCH', { fx: 'timeLeaperStrike', opts: { dance: 'hands' }, layer: 'back', at: 'boss' }, { fx: 'timeLeaperStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'timeLeaperStar1', at: 'boss' }],

  // 8. Trừ Tà & Hỏa Ngục (exorcist)
  spirit_medium: ['D01_DOMAIN_OVERRIDE', { fx: 'spiritMediumStrike', opts: { dance: 'sutra' }, layer: 'back', at: 'boss' }, { fx: 'spiritMediumStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'spiritMediumStar1', at: 'boss' }],
  blue_exorcist: ['D05_BEAM_OVERDRIVE', { fx: 'blueExorcistStrike', opts: { dance: 'draw' }, layer: 'back', at: 'boss' }, { fx: 'blueExorcistStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'blueExorcistStar1', at: 'boss' }],
  void_reaper: ['D01_DOMAIN_OVERRIDE', { fx: 'voidReaperStrike', opts: { dance: 'hunter' }, layer: 'back', at: 'boss' }, { fx: 'voidReaperStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'voidReaperStar1', at: 'boss' }],

  // 9. Giải Phóng Bankai (bankai)
  soul_swordsman: ['D03_IAIDO_DELAYED', { fx: 'soulSwordsmanStrike', opts: { dance: 'step' }, layer: 'back', at: 'boss' }, { fx: 'soulSwordsmanStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'soulSwordsmanStar1', at: 'boss' }],
  electric_cat: ['D09_SPEED_BLITZ', { fx: 'electricCatStrike', opts: { dance: 'shunkoHit' }, layer: 'back', at: 'boss' }, { fx: 'electricCatStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'electricCatStar1', at: 'boss' }],
  saw_berserker: ['D07_COLOSSAL_DROP', { fx: 'sawBerserkerStrike', opts: { dance: 'hew' }, layer: 'back', at: 'boss' }, { fx: 'sawBerserkerStrike', opts: { dance: 'rend' }, at: 'boss', motion: 'static' }, { fx: 'sawBerserkerStar1', at: 'boss' }],

  // 10. Hải Tặc (pirate)
  rubber_captain: ['D07_COLOSSAL_DROP', { fx: 'rubberCaptainStrike', opts: { dance: 'wall' }, layer: 'back', at: 'boss' }, { fx: 'rubberCaptainStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'rubberCaptainStar1', at: 'boss' }],
  three_sword: ['D03_IAIDO_DELAYED', { fx: 'threeSwordStrike', opts: { dance: 'tornado' }, layer: 'back', at: 'boss' }, { fx: 'threeSwordStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'threeSwordStar1', at: 'boss' }],
  flame_brawler: ['D07_COLOSSAL_DROP', { fx: 'flameBrawlerStrike', opts: { dance: 'bullets' }, layer: 'back', at: 'boss' }, { fx: 'flameBrawlerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'flameBrawlerStar1', at: 'boss' }],
  dumpling_chef: ['D09_SPEED_BLITZ', { fx: 'dumplingChefStrike', opts: { dance: 'party' }, layer: 'back', at: 'boss' }, { fx: 'dumplingChefStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dumplingChefStar1', at: 'boss' }],

  // 11. Giả Kim & Kỹ Thuật (alchemy + machina)
  steel_alchemist: ['D08_FORTRESS_COUNTER', { fx: 'steelAlchemistStrike', opts: { dance: 'wall' }, layer: 'back', at: 'boss' }, { fx: 'steelAlchemistStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'steelAlchemistStar1', at: 'boss' }],
  alchemist_flame: ['D05_BEAM_OVERDRIVE', { fx: 'alchemistFlameStrike', opts: { dance: 'oxygen' }, layer: 'back', at: 'boss' }, { fx: 'alchemistFlameStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'alchemistFlameStar1', at: 'boss' }],
  alchemy_princess: ['D08_FORTRESS_COUNTER', { fx: 'alchemyPrincessStrike', opts: { dance: 'kunai' }, layer: 'back', at: 'boss' }, { fx: 'alchemyPrincessStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'alchemyPrincessStar1', at: 'boss' }],
  stone_scientist: ['D08_FORTRESS_COUNTER', { fx: 'stoneScientistStrike', opts: { dance: 'flask' }, layer: 'back', at: 'boss' }, { fx: 'stoneScientistStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'stoneScientistStar1', at: 'boss' }],
  estate_engineer: ['D10_THEATRICAL_FINALE', { fx: 'estateEngineerStrike', opts: { dance: 'money' }, layer: 'back', at: 'boss' }, { fx: 'estateEngineerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'estateEngineerStar1', at: 'boss' }],
  mecha_pilot: ['D05_BEAM_OVERDRIVE', { fx: 'mechaPilotStrike', opts: { dance: 'rise' }, layer: 'back', at: 'boss' }, { fx: 'mechaPilotStrike', opts: { dance: 'missiles' }, at: 'boss', motion: 'static' }, { fx: 'mechaPilotStar1', at: 'boss' }],
  greatest_builder: ['D06_CHRONO_GLITCH', { fx: 'greatestBuilderStrike', opts: { dance: 'radar' }, layer: 'back', at: 'boss' }, { fx: 'greatestBuilderStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'greatestBuilderStar1', at: 'boss' }],
  nano_murim: ['D06_CHRONO_GLITCH', { fx: 'nanoMurimStrike', opts: { dance: 'wire' }, layer: 'back', at: 'boss' }, { fx: 'nanoMurimStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'nanoMurimStar1', at: 'boss' }],

  // 12. Anh Hùng & Siêu Năng (academy + onepunch)
  hero_academy: ['D09_SPEED_BLITZ', { fx: 'heroAcademyStrike', opts: { dance: 'stlouis' }, layer: 'back', at: 'boss' }, { fx: 'heroAcademyStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'heroAcademyStar1', at: 'boss' }],
  blast_hero: ['D07_COLOSSAL_DROP', { fx: 'blastHeroStrike', opts: { dance: 'clap' }, layer: 'back', at: 'boss' }, { fx: 'blastHeroStrike', opts: { dance: 'drive' }, at: 'boss', motion: 'static' }, { fx: 'blastHeroStar1', at: 'boss' }],
  gravity_hero: ['D07_COLOSSAL_DROP', { fx: 'gravityHeroFinish', layer: 'back', at: 'boss' }, { fx: 'gravityHeroStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'gravityHeroStar1', at: 'boss' }],
  frost_flame: ['D02_DUAL_ELEMENT', { fx: 'frostFlameStrike', opts: { dance: 'wall' }, layer: 'back', at: 'boss' }, { fx: 'frostFlameStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'frostFlameStar1', at: 'boss' }],
  caped_puncher: ['D07_COLOSSAL_DROP', { fx: 'capedPuncherStrike', opts: { dance: 'barrage' }, layer: 'back', at: 'boss' }, { fx: 'capedPuncherStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'capedPuncherStar1', at: 'boss' }],
  hero_hunter: ['D02_DUAL_ELEMENT', { fx: 'heroHunterStrike', opts: { dance: 'rockWater' }, layer: 'back', at: 'boss' }, { fx: 'heroHunterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'heroHunterStar1', at: 'boss' }],
  esper_child: ['D07_COLOSSAL_DROP', { fx: 'esperChildStrike', opts: { dance: 'lift' }, layer: 'back', at: 'boss' }, { fx: 'esperChildStrike', opts: { dance: 'twist' }, at: 'boss', motion: 'static' }, { fx: 'esperChildStar1', at: 'boss' }],

  // 13. Quyền Vương (brawler)
  boxer_ghost: ['D09_SPEED_BLITZ', { fx: 'boxerGhostStrike', opts: { dance: 'gazelle' }, layer: 'back', at: 'boss' }, { fx: 'boxerGhostStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'boxerGhostStar1', at: 'boss' }],
  murim_log: ['D03_IAIDO_DELAYED', { fx: 'murimLogFinish', layer: 'back', at: 'boss' }, { fx: 'murimLogStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'murimLogStar1', at: 'boss' }],
  iron_monk: ['D05_BEAM_OVERDRIVE', { fx: 'ironMonkStrike', opts: { dance: 'firstHand' }, layer: 'back', at: 'boss' }, { fx: 'ironMonkStrike', opts: { dance: 'ninety' }, at: 'boss', motion: 'static' }, { fx: 'ironMonkStar1', at: 'boss' }],
  barbarian_survivor: ['D07_COLOSSAL_DROP', { fx: 'barbarianSurvivorStrike', opts: { dance: 'whirl' }, layer: 'back', at: 'boss' }, { fx: 'barbarianSurvivorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'barbarianSurvivorStar1', at: 'boss' }],

  // 14. Thợ Săn & Ác Ma (nen + devil)
  godspeed_kid: ['D09_SPEED_BLITZ', { fx: 'godspeedKidStrike', opts: { dance: 'palm' }, layer: 'back', at: 'boss' }, { fx: 'godspeedKidStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'godspeedKidStar1', at: 'boss' }],
  hunters_chain: ['D08_FORTRESS_COUNTER', { fx: 'huntersChainStrike', opts: { dance: 'jail' }, layer: 'back', at: 'boss' }, { fx: 'huntersChainStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'huntersChainStar1', at: 'boss' }],
  card_magician: ['D10_THEATRICAL_FINALE', { fx: 'cardMagicianStrike', opts: { dance: 'texture' }, layer: 'back', at: 'boss' }, { fx: 'cardMagicianStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'cardMagicianStar1', at: 'boss' }],
  levelling_farmer: ['D07_COLOSSAL_DROP', { fx: 'levellingFarmerStrike', opts: { dance: 'paper' }, layer: 'back', at: 'boss' }, { fx: 'levellingFarmerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'levellingFarmerStar1', at: 'boss' }],
  chain_hunter: ['D09_SPEED_BLITZ', { fx: 'chainHunterStrike', opts: { dance: 'knives' }, layer: 'back', at: 'boss' }, { fx: 'chainHunterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'chainHunterStar1', at: 'boss' }],
  spy_thorn: ['D03_IAIDO_DELAYED', { fx: 'spyThornDance', opts: { dance: 'needle' }, layer: 'back', at: 'boss' }, { fx: 'spyThornStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'spyThornStar1', at: 'boss' }],
  chainsaw_heart: ['D09_SPEED_BLITZ', { fx: 'chainsawHeartStrike', opts: { dance: 'hook' }, layer: 'back', at: 'boss' }, { fx: 'chainsawHeartStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'chainsawHeartStar1', at: 'boss' }],
  bomb_devil: ['D07_COLOSSAL_DROP', { fx: 'bombDevilStrike', opts: { dance: 'pinPull' }, layer: 'back', at: 'boss' }, { fx: 'bombDevilStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'bombDevilStar1', at: 'boss' }],

  // 15. Quân Đoàn Bóng Đêm (shadow)
  solo_monarch: ['D04_CRITTER_SWARM', { fx: 'soloMonarchStrike', opts: { dance: 'swap' }, layer: 'back', at: 'boss' }, { fx: 'soloMonarchStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'soloMonarchStar1', at: 'boss' }],
  solo_iron: ['D03_IAIDO_DELAYED', { fx: 'soloIronStrike', opts: { dance: 'commander' }, layer: 'back', at: 'boss' }, { fx: 'soloIronStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'soloIronStar1', at: 'boss' }],
  shadow_atomic: ['D05_BEAM_OVERDRIVE', { fx: 'shadowAtomicStrike', opts: { dance: 'slimeSword' }, layer: 'back', at: 'boss' }, { fx: 'shadowAtomicStrike', opts: { dance: 'slimeSuit' }, at: 'boss', motion: 'static' }, { fx: 'iAmAtomic' }],
  noble_vampire: ['D01_DOMAIN_OVERRIDE', { fx: 'nobleVampireStrike', opts: { dance: 'field' }, layer: 'back', at: 'boss' }, { fx: 'nobleVampireStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'nobleVampireStar1', at: 'boss' }],

  // 16. Tháp Thần & Thương (tower)
  tower_bam: ['D05_BEAM_OVERDRIVE', { fx: 'towerBamStrike', opts: { dance: 'baang' }, layer: 'back', at: 'boss' }, { fx: 'towerBamStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'towerBamStar1', at: 'boss' }],
  tower_khun: ['D08_FORTRESS_COUNTER', { fx: 'towerKhunFinish', layer: 'back', at: 'boss' }, { fx: 'towerKhunStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'towerKhunStar1', at: 'boss' }],
  tower_rak: ['D07_COLOSSAL_DROP', { fx: 'towerRakStrike', opts: { dance: 'black' }, layer: 'back', at: 'boss' }, { fx: 'towerRakStrike', opts: { dance: 'turtle' }, at: 'boss', motion: 'static' }, { fx: 'towerRakStar1', at: 'boss' }],
  tower_climber: ['D03_IAIDO_DELAYED', { fx: 'towerClimberStrike', opts: { dance: 'sweep' }, layer: 'back', at: 'boss' }, { fx: 'towerClimberStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'towerClimberStar1', at: 'boss' }],
  spear_hero: ['D05_BEAM_OVERDRIVE', { fx: 'spearHeroStrike', opts: { dance: 'spiral' }, layer: 'back', at: 'boss' }, { fx: 'spearHeroStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'spearHeroStar1', at: 'boss' }],

  // 17. Võ Lâm Kiếm Khí (murim)
  mount_hua: ['D10_THEATRICAL_FINALE', { fx: 'mountHuaStrike', opts: { dance: 'descend' }, layer: 'back', at: 'boss' }, { fx: 'mountHuaStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'mountHuaStar1', at: 'boss' }],
  plum_swordsman: ['D02_DUAL_ELEMENT', { fx: 'plumSwordsmanStrike', opts: { dance: 'sixSwords' }, layer: 'back', at: 'boss' }, { fx: 'plumSwordsmanStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'plumSwordsmanStar1', at: 'boss' }],
  murim_reborn: ['D03_IAIDO_DELAYED', { fx: 'murimRebornStrike', opts: { dance: 'heaven' }, layer: 'back', at: 'boss' }, { fx: 'murimRebornStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'murimRebornStar1', at: 'boss' }],
  nano_demon: ['D06_CHRONO_GLITCH', { fx: 'nanoDemonStrike', opts: { dance: 'demonPalm' }, layer: 'back', at: 'boss' }, { fx: 'nanoDemonStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'nanoDemonStar1', at: 'boss' }],

  // 18. Kiếm Sĩ Huyền Thoại (blades + berserker)
  azure_blade: ['D09_SPEED_BLITZ', { fx: 'azureBladeStrike', opts: { dance: 'vorpal' }, layer: 'back', at: 'boss' }, { fx: 'azureBladeStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'azureBladeStar1', at: 'boss' }],
  aurora_valkyrie: ['D09_SPEED_BLITZ', { fx: 'auroraValkyrieStrike', opts: { dance: 'flash' }, layer: 'back', at: 'boss' }, { fx: 'auroraValkyrieStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'auroraValkyrieStar1', at: 'boss' }],
  dungeon_farmer: ['D05_BEAM_OVERDRIVE', { fx: 'dungeonFarmerFinish', layer: 'back', at: 'boss' }, { fx: 'dungeonFarmerStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dungeonFarmerStar1', at: 'boss' }],
  steel_vanguard: ['D03_IAIDO_DELAYED', { fx: 'steelVanguardStrike', opts: { dance: 'cleave' }, layer: 'back', at: 'boss' }, { fx: 'steelVanguardStrike', opts: { dance: 'sweep' }, at: 'boss', motion: 'static' }, { fx: 'steelVanguardStar1' }],
  sky_scout: ['D09_SPEED_BLITZ', { fx: 'skyScoutStrike', opts: { dance: 'spear' }, layer: 'back', at: 'boss' }, { fx: 'skyScoutStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'skyScoutStar1', at: 'boss' }],
  titan_heir: ['D07_COLOSSAL_DROP', { fx: 'titanHeirStrike', opts: { dance: 'shift' }, layer: 'back', at: 'boss' }, { fx: 'titanHeirStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'titanHeirStar1', at: 'boss' }],
  shield_hero: ['D08_FORTRESS_COUNTER', { fx: 'shieldHeroStrike', opts: { dance: 'prison' }, layer: 'back', at: 'boss' }, { fx: 'shieldHeroStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'shieldHeroStar1', at: 'boss' }],

  // 19. Chòm Sao & Kịch Bản (stars)
  reader_omniscient: ['D01_DOMAIN_OVERRIDE', { fx: 'readerOmniscientStrike', opts: { dance: 'faith' }, layer: 'back', at: 'boss' }, { fx: 'readerOmniscientStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'readerOmniscientStar1', at: 'boss' }],
  constellation_writer: ['D10_THEATRICAL_FINALE', { fx: 'constellationWriterStrike', opts: { dance: 'authority' }, layer: 'back', at: 'boss' }, { fx: 'constellationWriterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'constellationWriterStar1', at: 'boss' }],
  idol_mage: ['D05_BEAM_OVERDRIVE', { fx: 'idolMageStrike', opts: { dance: 'note' }, layer: 'back', at: 'boss' }, { fx: 'idolMageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'idolMageStar1', at: 'boss' }],
  unordinary_ace: ['D06_CHRONO_GLITCH', { fx: 'unordinaryAceStrike', opts: { dance: 'copy' }, layer: 'back', at: 'boss' }, { fx: 'unordinaryAceStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'unordinaryAceStar1', at: 'boss' }],

  // Wave E: 50 Iconic Female 3D Heroes (#101-#150)
  frost_demon_maid: ['D07_COLOSSAL_DROP', { fx: 'frostDemonMaidStrike', opts: { dance: 'chain' }, layer: 'back', at: 'boss' }, { fx: 'frostDemonMaidStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'frostDemonMaidStar1', at: 'boss' }],
  frost_spirit: ['D05_BEAM_OVERDRIVE', { fx: 'frostSpiritStrike', opts: { dance: 'knife' }, layer: 'back', at: 'boss' }, { fx: 'frostSpiritStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'frostSpiritStar1', at: 'boss' }],
  ice_general: ['D03_IAIDO_DELAYED', { fx: 'iceGeneralStrike', opts: { dance: 'sabre' }, layer: 'back', at: 'boss' }, { fx: 'iceGeneralStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'iceGeneralStar1', at: 'boss' }],
  snow_dancer: ['D10_THEATRICAL_FINALE', { fx: 'snowDancerStrike', opts: { dance: 'ribbon' }, layer: 'back', at: 'boss' }, { fx: 'snowDancerStrike', opts: { dance: 'sleeve' }, at: 'boss', motion: 'static' }, { fx: 'snowDancerStar1', at: 'boss' }],
  oni_princess: ['D07_COLOSSAL_DROP', { fx: 'oniPrincessStrike', opts: { dance: 'club' }, layer: 'back', at: 'boss' }, { fx: 'oniPrincessStrike', opts: { dance: 'fists' }, at: 'boss', motion: 'static' }, { fx: 'oniPrincessStar1', at: 'boss' }],
  giant_maiden: ['D02_DUAL_ELEMENT', { fx: 'giantMaidenStrike', opts: { dance: 'rocks' }, layer: 'back', at: 'boss' }, { fx: 'giantMaidenStrike', opts: { dance: 'hammer' }, at: 'boss', motion: 'static' }, { fx: 'sandCoil', at: 'boss' }],
  slug_hokage: ['D09_SPEED_BLITZ', { fx: 'slugHokageStrike', opts: { dance: 'sake' }, layer: 'back', at: 'boss' }, { fx: 'slugHokageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'slugHokageStar1', at: 'boss' }],
  stone_empress: ['D05_BEAM_OVERDRIVE', { fx: 'stoneEmpressStrike', opts: { dance: 'pistol' }, layer: 'back', at: 'boss' }, { fx: 'stoneEmpressStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'stoneEmpressStar1', at: 'boss' }],
  obsidian_guardian: ['D08_FORTRESS_COUNTER', { fx: 'obsidianGuardianStrike', opts: { dance: 'reap' }, layer: 'back', at: 'boss' }, { fx: 'obsidianGuardianStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'obsidianGuardianStar1', at: 'boss' }],
  quantum_bunny: ['D06_CHRONO_GLITCH', { fx: 'quantumBunnyStrike', opts: { dance: 'card' }, layer: 'back', at: 'boss' }, { fx: 'quantumBunnyStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'quantumBunnyStar1', at: 'boss' }],
  time_rebel: ['D06_CHRONO_GLITCH', { fx: 'timeRebelStrike', opts: { dance: 'pistol' }, layer: 'back', at: 'boss' }, { fx: 'timeRebelStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'timeRebelStar1', at: 'boss' }],
  clock_spirit: ['D03_IAIDO_DELAYED', { fx: 'clockSpiritStrike', opts: { dance: 'minute' }, layer: 'back', at: 'boss' }, { fx: 'clockSpiritStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'clockSpiritStar1', at: 'boss' }],
  goddess_hope: ['D05_BEAM_OVERDRIVE', { fx: 'goddessHopeStrike', opts: { dance: 'bow' }, layer: 'back', at: 'boss' }, { fx: 'goddessHopeStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'goddessHopeStar1', at: 'boss' }],
  hydro_actress: ['D02_DUAL_ELEMENT', { fx: 'hydroActressStrike', opts: { dance: 'rapier' }, layer: 'back', at: 'boss' }, { fx: 'hydroActressStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'hydroActressStar1', at: 'boss' }],
  storm_navigator: ['D07_COLOSSAL_DROP', { fx: 'stormNavigatorStrike', opts: { dance: 'staff' }, layer: 'back', at: 'boss' }, { fx: 'stormNavigatorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'stormNavigatorStar1', at: 'boss' }],
  water_goddess: ['D10_THEATRICAL_FINALE', { fx: 'waterGoddessStrike', opts: { dance: 'party' }, layer: 'back', at: 'boss' }, { fx: 'waterGoddessStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'waterGoddessStar1', at: 'boss' }],
  water_king_mage: ['D09_SPEED_BLITZ', { fx: 'waterKingMageStrike', opts: { dance: 'wand' }, layer: 'back', at: 'boss' }, { fx: 'waterKingMageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'waterKingMageStar1', at: 'boss' }],
  auto_memory_doll: ['D06_CHRONO_GLITCH', { fx: 'autoMemoryDollStrike', opts: { dance: 'opener' }, layer: 'back', at: 'boss' }, { fx: 'autoMemoryDollStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'autoMemoryDollStar1', at: 'boss' }],
  yorha_blade: ['D03_IAIDO_DELAYED', { fx: 'yorhaBladeStrike', opts: { dance: 'wire' }, layer: 'back', at: 'boss' }, { fx: 'yorhaBladeStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'yorhaBladeStar1', at: 'boss' }],
  cyborg_eighteen: ['D05_BEAM_OVERDRIVE', { fx: 'cyborgEighteenStrike', opts: { dance: 'palm' }, layer: 'back', at: 'boss' }, { fx: 'cyborgEighteenStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'cyborgEighteenStar1', at: 'boss' }],
  darling_pilot: ['D07_COLOSSAL_DROP', { fx: 'darlingPilotStrike', opts: { dance: 'horns' }, layer: 'back', at: 'boss' }, { fx: 'darlingPilotStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'darlingPilotStar1', at: 'boss' }],
  phantom_sniper: ['D03_IAIDO_DELAYED', { fx: 'phantomSniperStrike', opts: { dance: 'far' }, layer: 'back', at: 'boss' }, { fx: 'phantomSniperStrike', opts: { dance: 'prone' }, at: 'boss', motion: 'static' }, { fx: 'phantomSniperPayoff1', at: 'boss' }],
  imperial_apothecary: ['D04_CRITTER_SWARM', { fx: 'imperialApothecaryStrike', opts: { dance: 'taste' }, layer: 'back', at: 'boss' }, { fx: 'imperialApothecaryStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'imperialApothecaryStar1', at: 'boss' }],
  bloom_scholar: ['D09_SPEED_BLITZ', { fx: 'bloomScholarStrike', opts: { dance: 'hands' }, layer: 'back', at: 'boss' }, { fx: 'bloomScholarStrike', opts: { dance: 'clutch' }, at: 'boss', motion: 'static' }, { fx: 'bloomScholarPayoff1', at: 'boss' }],
  blossom_medic: ['D02_DUAL_ELEMENT', { fx: 'blossomMedicStrike', opts: { dance: 'jabs' }, layer: 'back', at: 'boss' }, { fx: 'blossomMedicStrike', opts: { dance: 'chalk' }, at: 'boss', motion: 'static' }, { fx: 'blossomMedicPayoff1', at: 'boss' }],
  flower_breather: ['D03_IAIDO_DELAYED', { fx: 'flowerBreatherStrike', opts: { dance: 'line' }, layer: 'back', at: 'boss' }, { fx: 'flowerBreatherStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'flowerBreatherStar1', at: 'boss' }],
  cosplay_queen: ['D06_CHRONO_GLITCH', { fx: 'cosplayQueenStrike', opts: { dance: 'tape' }, layer: 'back', at: 'boss' }, { fx: 'cosplayQueenStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'cosplayQueenStar1', at: 'boss' }],
  eternal_elf: ['D05_BEAM_OVERDRIVE', { fx: 'eternalElfStrike', opts: { dance: 'pages' }, layer: 'back', at: 'boss' }, { fx: 'eternalElfStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'eternalElfStar1', at: 'boss' }],
  purple_mage: ['D06_CHRONO_GLITCH', { fx: 'purpleMageStrike', opts: { dance: 'quick' }, layer: 'back', at: 'boss' }, { fx: 'purpleMageStrike', opts: { dance: 'side' }, at: 'boss', motion: 'static' }, { fx: 'purpleMagePayoff1', at: 'boss' }],
  card_captor: ['D09_SPEED_BLITZ', { fx: 'cardCaptorStrike', opts: { dance: 'windy' }, layer: 'back', at: 'boss' }, { fx: 'cardCaptorStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'cardCaptorStar1', at: 'boss' }],
  star_dress_mage: ['D04_CRITTER_SWARM', { fx: 'starDressMageStrike', opts: { dance: 'keyjab' }, layer: 'back', at: 'boss' }, { fx: 'starDressMageStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'starDressMageStar1', at: 'boss' }],
  crimson_magus: ['D03_IAIDO_DELAYED', { fx: 'crimsonMagusStrike', opts: { dance: 'gandr' }, layer: 'back', at: 'boss' }, { fx: 'crimsonMagusStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'crimsonMagusStar1', at: 'boss' }],
  psychic_gyaru: ['D09_SPEED_BLITZ', { fx: 'psychicGyaruStrike', opts: { dance: 'pull' }, layer: 'back', at: 'boss' }, { fx: 'psychicGyaruStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'psychicGyaruStar1', at: 'boss' }],
  king_of_knights: ['D03_IAIDO_DELAYED', { fx: 'kingOfKnightsStrike', opts: { dance: 'opening' }, layer: 'back', at: 'boss' }, { fx: 'kingOfKnightsStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'kingOfKnightsStar1', at: 'boss' }],
  dancer_hunter: ['D09_SPEED_BLITZ', { fx: 'dancerHunterStrike', opts: { dance: 'position' }, layer: 'back', at: 'boss' }, { fx: 'dancerHunterStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'dancerHunterStar1', at: 'boss' }],
  byakugan_princess: ['D09_SPEED_BLITZ', { fx: 'byakuganPrincessStrike', opts: { dance: 'taps' }, layer: 'back', at: 'boss' }, { fx: 'byakuganPrincessStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'byakuganPrincessStar1', at: 'boss' }],
  red_diva: ['D10_THEATRICAL_FINALE', { fx: 'redDivaStrike', opts: { dance: 'note' }, layer: 'back', at: 'boss' }, { fx: 'redDivaStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'redDivaStar1', at: 'boss' }],
  crimson_explosion: ['D09_SPEED_BLITZ', { fx: 'crimsonExplosionStrike', opts: { dance: 'pose' }, layer: 'back', at: 'boss' }, { fx: 'crimsonExplosionStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'crimsonExplosionStar1', at: 'boss' }],
  titania_knight: ['D06_CHRONO_GLITCH', { fx: 'titaniaKnightStrike', opts: { dance: 'cake' }, layer: 'back', at: 'boss' }, { fx: 'titaniaKnightStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'titaniaKnightStar1', at: 'boss' }],
  lycoris_ace: ['D09_SPEED_BLITZ', { fx: 'lycorisAceStrike', opts: { dance: 'tray' }, layer: 'back', at: 'boss' }, { fx: 'lycorisAceStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'lycorisAceStar1', at: 'boss' }],
  electro_archon: ['D06_CHRONO_GLITCH', { fx: 'electroArchonStrike', opts: { dance: 'naginata' }, layer: 'back', at: 'boss' }, { fx: 'electroArchonStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'electroArchonStar1', at: 'boss' }],
  jade_lightning: ['D09_SPEED_BLITZ', { fx: 'jadeLightningStrike', opts: { dance: 'hairpin' }, layer: 'back', at: 'boss' }, { fx: 'jadeLightningStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'jadeLightningStar1', at: 'boss' }],
  railgun_ace: ['D05_BEAM_OVERDRIVE', { fx: 'railgunAceStrike', opts: { dance: 'coin' }, layer: 'back', at: 'boss' }, { fx: 'railgunAceStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'railgunAceStar1', at: 'boss' }],
  crimson_archer: ['D03_IAIDO_DELAYED', { fx: 'crimsonArcherStrike', opts: { dance: 'memo' }, layer: 'back', at: 'boss' }, { fx: 'crimsonArcherStrike', opts: { dance: 'sleeve' }, at: 'boss', motion: 'static' }, { fx: 'crimsonArcherStar1', at: 'boss' }],
  scarf_sentinel: ['D09_SPEED_BLITZ', { fx: 'scarfSentinelStrike', opts: { dance: 'gas' }, layer: 'back', at: 'boss' }, { fx: 'scarfSentinelStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'scarfSentinelStar1', at: 'boss' }],
  zenin_blade: ['D02_DUAL_ELEMENT', { fx: 'zeninBladeStrike', opts: { dance: 'knuckles' }, layer: 'back', at: 'boss' }, { fx: 'zeninBladeStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'zeninBladeStar1', at: 'boss' }],
  bamboo_demon: ['D09_SPEED_BLITZ', { fx: 'bambooDemonStrike', opts: { dance: 'muzzle' }, layer: 'back', at: 'boss' }, { fx: 'bambooDemonStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'bambooDemonStar1', at: 'boss' }],
  blood_fiend: ['D07_COLOSSAL_DROP', { fx: 'bloodFiendStrike', opts: { dance: 'mallet' }, layer: 'back', at: 'boss' }, { fx: 'bloodFiendStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'bloodFiendStar1', at: 'boss' }],
  control_devil: ['D09_SPEED_BLITZ', { fx: 'controlDevilStrike', opts: { dance: 'kneel' }, layer: 'back', at: 'boss' }, { fx: 'controlDevilStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'controlDevilStar1', at: 'boss' }],
  starlight_idol: ['D10_THEATRICAL_FINALE', { fx: 'starlightIdolStrike', opts: { dance: 'autograph' }, layer: 'back', at: 'boss' }, { fx: 'starlightIdolStar1', at: 'boss', motion: 'static', opts: { tell: 1 } }, { fx: 'starlightIdolStar1', at: 'boss' }],
};
