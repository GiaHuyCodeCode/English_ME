// Hand-staged ultimates per star (Kimetsu, Naruto, Jujutsu, SAO, One Piece, Attack on Titan, Dragon Ball, Saint Seiya, MHA...).
// Each hero has three casts, ★2 / ★3 / ★4, one per canon move: [director, back-layer effect, middle effect, payoff]. Every effect is a
// PixelFX id; the colours come from the form's palette (form-looks / hero-arcs), so each star plays in its own canon colours.
import { k, type StarCasts } from './ulti-cast-dsl';

export const CASTS_A: Readonly<Record<string, StarCasts>> = {
  // Kimetsu no Yaiba
  water_breather: [k('D09', 'rain', 'waterJet', 'waterBreatherStar2'), k('D01', 'fog', 'iris', 'waterBreatherStar3'), k('D08', 'whirlpool', 'deadCalm', 'waterBreatherStar4')],
  crimson_moon: [k('D10', 'shootingStars', 'starIris', 'crimsonMoonStar2'), k('D09', 'chargeUp', 'doubleSlash', 'crimsonMoonStar3'), k('D10', 'godRays', 'diamondWipe', 'crimsonMoonStar4')],
  flame_pillar: [k('D09', 'fireRing', 'clawSwipe', 'flamePillarStar2'), k('D02', 'fireRing', 'fireTornado', 'flamePillarStar3'), k('D07', 'godRays', 'meteor', 'flamePillarStar4')],
  emerald_saber: [k('D09', 'wisp', 'slashWipe', 'emeraldSaberStar2'), k('D02', 'fallingLeaves', 'spinSlash', 'emeraldSaberStar3'), k('D07', 'storm', 'slashWipe', 'emeraldSaberStar4')],
  thunder_ronin: [k('D03', 'chargeUp', 'slashWipe', 'thunderRoninStar2'), k('D09', 'storm', 'chainLightning', 'thunderRoninStar3'), k('D05', 'storm', 'slashWipe', 'thunderRoninStar4')],
  lunar_samurai: [k('D03', 'fog', 'slashWipe', 'lunarSamuraiStar2'), k('D09', 'eclipse', 'doubleSlash', 'lunarSamuraiStar3'), k('D01', 'eclipse', 'shatterWipe', 'lunarSamuraiStar4')],
  sun_breath: [k('D09', 'fireRing', 'swordSlash', 'sunBreathStar2'), k('D02', 'godRays', 'fireTornado', 'sunBreathStar3'), k('D09', 'godRays', 'spinSlash', 'sunBreathStar4')],
  mist_breath: [k('D03', 'fog', 'slashWipe', 'mistBreathStar2'), k('D06', 'fog', 'blinkOut', 'mistBreathStar3'), k('D01', 'clouds', 'iris', 'mistBreathStar4')],
  insect_breath: [k('D09', 'butterfly', 'meleeThrust', 'insectBreathStar2'), k('D09', 'fireflies', 'daggerFlurry', 'insectBreathStar3'), k('D01', 'butterfly', 'starIris', 'insectBreathStar4')],
  love_breath: [k('D09', 'cherryBlossoms', 'whipCrack', 'loveBreathStar2'), k('D02', 'cherryBlossoms', 'vineWhip', 'loveBreathStar3'), k('D10', 'cherryBlossoms', 'starIris', 'loveBreathStar4')],
  // Naruto
  nine_tails: [k('D07', 'fireRing', 'kiSphere', 'nineTailsStar2'), k('D02', 'halo', 'spiralOrb', 'nineTailsStar3'), k('D07', 'godRays', 'shatterWipe', 'nineTailsStar4')],
  spiral_ninja: [k('D09', 'chargeUp', 'blinkIn', 'spiralNinjaStar2'), k('D05', 'chargeUp', 'blinkIn', 'spiralNinjaStar3'), k('D01', 'hexSigil', 'iris', 'spiralNinjaStar4')],
  storm_avenger: [k('D03', 'chargeUp', 'slashWipe', 'stormAvengerStar2'), k('D02', 'shadowFlames', 'fireTornado', 'stormAvengerStar3'), k('D05', 'susanoo', 'starIris', 'stormAvengerStar4')],
  scarlet_sharingan: [k('D03', 'chargeUp', 'slashWipe', 'scarletSharinganStar2'), k('D06', 'portal', 'blinkIn', 'scarletSharinganStar3'), k('D05', 'susanoo', 'starIris', 'scarletSharinganStar4')],
  beast_tamer: [k('D09', 'wisp', 'clawSwipe', 'beastTamerStar2'), k('D04', 'wisp', 'clawSwipe', 'beastTamerStar3'), k('D09', 'snow', 'clawSwipe', 'beastTamerStar4')],
  ink_painter: [k('D04', 'bird', 'clawSwipe', 'inkPainterStar2'), k('D02', 'fog', 'spearSweep', 'inkPainterStar3'), k('D04', 'bird', 'dragonCoil', 'inkPainterStar4')],
  insect_shifter: [k('D04', 'butterfly', 'clawSwipe', 'insectShifterStar2'), k('D01', 'fireflies', 'blinds', 'insectShifterStar3'), k('D07', 'fog', 'stormCloud', 'insectShifterStar4')],
  sprout_guardian: [k('D04', 'fallingLeaves', 'rootSnare', 'sproutGuardianStar2'), k('D02', 'fallingLeaves', 'vineWhip', 'sproutGuardianStar3'), k('D08', 'giantSpirit', 'rootSnare', 'sproutGuardianStar4')],
  // Jujutsu Kaisen
  shadow_summoner: [k('D04', 'shadowFlames', 'clawSwipe', 'shadowSummonerStar2'), k('D08', 'giantSpirit', 'curse', 'shadowSummonerStar3'), k('D04', 'shadowLegion', 'clawSwipe', 'shadowSummonerStar4')],
  infinity_sorcerer: [k('D05', 'blackHole', 'voidOrb', { fx: 'lapseBlue', palette: 'own' }), k('D02','hexSigil',{ fx: 'lapseBlue', palette: 'own', at: 'boss' },{ fx: 'hollowPurple', palette: 'own', at: 'hero' }), k('D01', 'blackHole', 'domainShrineCut', 'infinitySorcererStar4')],
  abyss_king: [k('D09', 'shadowFlames', 'slashWipe', 'abyssKingStar2'), k('D05', 'fireRing', 'slashWipe', 'abyssKingStar3'), k('D01', 'hexSigil', 'domainShrineCut', 'abyssKingStar4')],
  // Sword Art Online
  azure_blade: [k('D09', 'chargeUp', 'doubleSlash', 'azureBladeStar2'), k('D09', 'eclipse', 'spinSlash', 'azureBladeStar3'), k('D01', 'scanner', 'glitchWipe', 'azureBladeStar4')],
  aurora_valkyrie: [k('D09', 'shootingStars', 'meleeThrust', 'auroraValkyrieStar2'), k('D09', 'godRays', 'spearStreak', 'auroraValkyrieStar3'), k('D09', 'halo', 'spearStreak', 'auroraValkyrieStar4')],
  // One Piece
  flame_brawler: [k('D05', 'fireRing', 'burnAway', 'flameBrawlerStar2'), k('D02', 'fireRing', 'meteor', 'flameBrawlerStar3'), k('D07', 'godRays', 'meteor', 'flameBrawlerStar4')],
  three_sword: [k('D03', 'chargeUp', 'slashWipe', 'threeSwordStar2'), k('D09', 'shadowFlames', 'doubleSlash', 'threeSwordStar3'), k('D01', 'eclipse', 'shatterWipe', 'threeSwordStar4')],
  rubber_captain: [k('D09', 'wisp', 'slashWipe', 'rubberCaptainStar2'), k('D09', 'clouds', 'groundSlam', 'rubberCaptainStar3'), k('D10', 'godRays', 'starIris', 'rubberCaptainStar4')],
  dumpling_chef: [k('D09', 'fireRing', 'clawSwipe', 'dumplingChefStar2'), k('D09', 'chargeUp', 'meleeUppercut', 'dumplingChefStar3'), k('D02', 'fireRing', 'fireTornado', 'dumplingChefStar4')],
  // Berserk, Attack on Titan, Shield/Spear Hero
  steel_vanguard: [k('D07', 'fog', 'heavyCleave', 'steelVanguardStar2'), k('D03', 'shadowFlames', 'slashWipe', 'steelVanguardStar3'), k('D03', 'giantSpirit', 'slashWipe', 'steelVanguardStar4')],
  sky_scout: [k('D09', 'wisp', 'spinSlash', 'skyScoutStar2'), k('D07', 'clouds', 'rocket', 'skyScoutStar3'), k('D09', 'godRays', 'spinSlash', 'skyScoutStar4')],
  titan_heir: [k('D08', 'chargeUp', 'boulder', 'titanHeirStar2'), k('D08', 'titan', 'quake', 'titanHeirStar3'), k('D08', 'titan', 'boulder', 'titanHeirStar4')],
  shield_hero: [k('D08', 'halo', 'forceField', 'shieldHeroStar2'), k('D08', 'shadowFlames', 'forceField', 'shieldHeroStar3'), k('D01', 'godRays', 'starIris', 'shieldHeroStar4')],
  spear_hero: [k('D05', 'featherBurst', 'slashWipe', 'spearHeroStar2'), k('D02', 'fireRing', 'spearStreak', 'spearHeroStar3'), k('D10', 'godRays', 'starIris', 'spearHeroStar4')],
  // Dragon Ball, Saint Seiya
  sun_saiyan: [k('D05', 'chargeUp', 'slashWipe', 'sunSaiyanStar2'), k('D05', 'storm', 'slashWipe', 'sunSaiyanStar3'), k('D07', 'godRays', 'plasmaBall', 'sunSaiyanStar4')],
  ki_master: [k('D05', 'chargeUp', 'slashWipe', 'kiMasterStar2'), k('D05', 'storm', 'starIris', 'kiMasterStar3'), k('D01', 'eclipse', 'shatterWipe', 'kiMasterStar4')],
  pegasus_knight: [k('D09', 'shootingStars', 'blinkIn', 'pegasusKnightStar2'), k('D09', 'shootingStars', 'fistRush', 'pegasusKnightStar3'), k('D07', 'godRays', 'starFall', 'pegasusKnightStar4')],
  dragon_emperor: [k('D05', 'storm', 'slashWipe', 'dragonEmperorStar2'), k('D02', 'storm', 'dragonCoil', 'dragonEmperorStar3'), k('D10', 'godRays', 'slashWipe', 'dragonEmperorStar4')],
  phoenix_saint: [k('D04', 'featherBurst', 'spiritFlame', 'phoenixSaintStar2'), k('D04', 'featherBurst', 'resurrection', 'phoenixSaintStar3'), k('D01', 'godRays', 'iris', 'phoenixSaintStar4')],
  // My Hero Academia, Bleach-adjacent
  hero_academy: [k('D09', 'chargeUp', 'slashWipe', 'heroAcademyStar2'), k('D09', 'storm', 'meleeUppercut', 'heroAcademyStar3'), k('D01', 'clouds', 'starIris', 'heroAcademyStar4')],
  blast_hero: [k('D05', 'chargeUp', 'burnAway', 'blastHeroStar2'), k('D09', 'fireRing', 'rocket', 'blastHeroStar3'), k('D07', 'storm', 'cannonball', 'blastHeroStar4')],
  gravity_hero: [k('D09', 'shootingStars', 'blinkIn', 'gravityHeroStar2'), k('D07', 'clouds', 'meteorRain', 'gravityHeroStar3'), k('D01', 'blackHole', 'iris', 'gravityHeroStar4')],
  frost_flame: [k('D02', 'snow', 'frostBreath', 'frostFlameStar2'), k('D02', 'fireRing', 'frostBreath', 'frostFlameStar3'), k('D01', 'aurora', 'shatterWipe', 'frostFlameStar4')],
  moon_sailor: [k('D10', 'shootingStars', 'starIris', 'moonSailorStar2'), k('D10', 'cherryBlossoms', 'diamondWipe', 'moonSailorStar3'), k('D01', 'godRays', 'starIris', 'moonSailorStar4')],
  caped_puncher: [k('D09', 'chargeUp', 'blinkIn', 'capedPuncherStar2'), k('D07', 'clouds', 'groundSlam', 'capedPuncherStar3'), k('D01', 'shootingStars', 'shatterWipe', 'capedPuncherStar4')],
  void_reaper: [k('D03', 'chargeUp', 'slashWipe', 'voidReaperStar2'), k('D09', 'blackHole', 'scytheReap', 'voidReaperStar3'), k('D01', 'eclipse', 'shatterWipe', 'voidReaperStar4')],
};
