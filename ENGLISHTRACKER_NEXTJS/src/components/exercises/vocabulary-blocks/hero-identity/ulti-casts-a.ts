// Hand-staged ultimates per star (Kimetsu, Naruto, Jujutsu, SAO, One Piece, Attack on Titan, Dragon Ball, Saint Seiya, MHA...).
// Each hero has three casts, ★2 / ★3 / ★4, one per canon move: [director, back-layer effect, middle effect, payoff]. Every effect is a
// PixelFX id; the colours come from the form's palette (form-looks / hero-arcs), so each star plays in its own canon colours.
import { k, type StarCasts } from './ulti-cast-dsl';

export const CASTS_A: Readonly<Record<string, StarCasts>> = {
  // Kimetsu no Yaiba
  water_breather: [k('D09','rain','waterJet','waveCrash'), k('D01','fog','iris','waterfall'), k('D08','whirlpool','ripples','deadCalm')],
  crimson_moon: [k('D10', 'fireflies', 'starIris', 'fireworkBurst'), k('D09', 'chargeUp', 'doubleSlash', 'fireworkBurst'), k('D10', 'shootingStars', 'diamondWipe', 'soundScore')],
  flame_pillar: [k('D09', 'fireRing', 'clawSwipe', 'fireball'), k('D02', 'fireRing', 'fireTornado', 'flamePillar'), k('D07', 'godRays', 'meteor', 'flameTiger')],
  emerald_saber: [k('D09','wisp','slashWipe','crescentWave'), k('D02','fallingLeaves','spinSlash','tornado'), k('D07','storm','slashWipe','windScars')],
  thunder_ronin: [k('D03','chargeUp','slashWipe','lightningStrike'), k('D09','storm','chainLightning','thunderclap'), k('D05','storm','slashWipe','thunderclapFlash')],
  lunar_samurai: [k('D03','fog','slashWipe','crescentWave'), k('D09','eclipse','doubleSlash','crescentWave'), k('D01','eclipse','shatterWipe','moonBlades')],
  sun_breath: [k('D09','fireRing','swordSlash','hinokamiDance'), k('D02','godRays','fireTornado','sunHaloDragon'), k('D09','godRays','spinSlash','thirteenthForm')],
  mist_breath: [k('D03', 'fog', 'slashWipe', 'swordSlash'), k('D06', 'fog', 'blinkOut', 'doubleSlash'), k('D01', 'clouds', 'iris', 'mistMoon')],
  insect_breath: [k('D09', 'butterfly', 'meleeThrust', 'poisonCloud'), k('D09', 'fireflies', 'daggerFlurry', 'toxicPuddle'), k('D01', 'butterfly', 'starIris', 'butterflySting')],
  love_breath: [k('D09', 'cherryBlossoms', 'whipCrack', 'sparkArc'), k('D02', 'cherryBlossoms', 'vineWhip', 'whipCrack'), k('D10', 'cherryBlossoms', 'starIris', 'loveWhip')],
  // Naruto
  nine_tails: [k('D07','fireRing','kiSphere','bigExplosion'), k('D02','halo','spiralOrb','plasmaBall'), k('D07','godRays','shatterWipe','rasengan')],
  spiral_ninja: [k('D09','chargeUp','blinkIn','zapHit'), k('D05','chargeUp','blinkIn','spiralOrb'), k('D01','hexSigil','iris','flyingRaijin')],
  storm_avenger: [k('D03','chargeUp','slashWipe','chainLightning'), k('D02','shadowFlames','fireTornado','fireBreath'), k('D05','susanoo','starIris','kirin')],
  scarlet_sharingan: [k('D03','chargeUp','slashWipe','lightningStrike'), k('D06','portal','blinkIn','implosion'), k('D05','susanoo','starIris','kamui')],
  beast_tamer: [k('D09', 'wisp', 'clawSwipe', 'heavyCleave'), k('D04', 'wisp', 'clawSwipe', 'tornado'), k('D09', 'snow', 'clawSwipe', 'gatsuga')],
  ink_painter: [k('D04', 'bird', 'clawSwipe', 'smallExplosion'), k('D02', 'fog', 'spearSweep', 'darkExplosion'), k('D04', 'bird', 'clawSwipe', 'inkBeasts')],
  insect_shifter: [k('D04', 'butterfly', 'clawSwipe', 'poisonCloud'), k('D01', 'fireflies', 'blinds', 'poisonCloud'), k('D07', 'fog', 'stormCloud', 'kikaichu')],
  sprout_guardian: [k('D04','fallingLeaves','rootSnare','thorns'), k('D02','fallingLeaves','vineWhip','leafStorm'), k('D08','giantSpirit','rootSnare','deepForest')],
  // Jujutsu Kaisen
  shadow_summoner: [k('D04','shadowFlames','clawSwipe','darkExplosion'), k('D08','giantSpirit','curse','heavyCleave'), k('D04','shadowLegion','clawSwipe','divineDogs')],
  infinity_sorcerer: [k('D05','blackHole','lapseBlue','voidOrb'), k('D02','hexSigil',{ fx: 'lapseBlue', palette: 'own', at: 'boss' },{ fx: 'hollowPurple', palette: 'own', at: 'hero' }), k('D01','blackHole','domainShrineCut',{ fx: 'unlimitedVoid', palette: 'own', at: 'screen' })],
  abyss_king: [k('D09','shadowFlames','slashWipe',{ fx: 'dismantle', palette: 'own' }), k('D05','fireRing','slashWipe',{ fx: 'fugaArrow', palette: 'own', at: 'hero' }), k('D01','hexSigil','domainShrineCut',{ fx: 'malevolentShrine', palette: 'own', at: 'boss' })],
  // Sword Art Online
  azure_blade: [k('D09','chargeUp','doubleSlash','slashBarrage'), k('D09','eclipse','spinSlash','slashBarrage'), k('D01','scanner','glitchWipe','starburstStream')],
  aurora_valkyrie: [k('D09','shootingStars','meleeThrust','spearStreak'), k('D09','godRays','spearStreak','starFall'), k('D09','halo','spearStreak','flashingPenetrator')],
  // One Piece
  flame_brawler: [k('D05', 'fireRing', 'burnAway', 'flamethrower'), k('D02', 'fireRing', 'meteor', 'fireFist'), k('D07', 'godRays', 'meteor', 'fireFist')],
  three_sword: [k('D03','chargeUp','slashWipe','oniGiri'), k('D09','shadowFlames','doubleSlash','poundCannon'), k('D01','eclipse','shatterWipe','asuraDemon')],
  rubber_captain: [k('D09','wisp','slashWipe','fistRush'), k('D09','clouds','groundSlam','gearFist'), k('D10','godRays','starIris','gomuGatling')],
  dumpling_chef: [k('D09', 'fireRing', 'clawSwipe', 'meleeUppercut'), k('D09', 'chargeUp', 'meleeUppercut', 'fireBreath'), k('D02', 'fireRing', 'fireTornado', 'diableJambe')],
  // Berserk, Attack on Titan, Shield/Spear Hero
  steel_vanguard: [k('D07','fog','heavyCleave','bigExplosion'), k('D03','shadowFlames','slashWipe','heavyCleave'), k('D03','giantSpirit','slashWipe','dragonSlayer')],
  sky_scout: [k('D09', 'wisp', 'spinSlash', 'swordSlash'), k('D07', 'clouds', 'rocket', 'bigExplosion'), k('D09', 'godRays', 'spinSlash', 'odmSpin')],
  titan_heir: [k('D08','chargeUp','boulder','giantFist'), k('D08','titan','quake','heavyLanding'), k('D08','titan','boulder','titanHardening')],
  shield_hero: [k('D08', 'halo', 'forceField', 'shieldBlock'), k('D08', 'shadowFlames', 'forceField', 'darkExplosion'), k('D01', 'godRays', 'starIris', 'shieldPrison')],
  spear_hero: [k('D05','featherBurst','slashWipe','spearStreak'), k('D02','fireRing','spearStreak','bigExplosion'), k('D10','godRays','starIris','meteorSpear')],
  // Dragon Ball, Saint Seiya
  sun_saiyan: [k('D05','chargeUp','slashWipe','kiBeam'), k('D05','storm','slashWipe','dragonCoil'), k('D07','godRays','kiSphere','kamehameha')],
  ki_master: [k('D05','chargeUp','slashWipe','kiBeam'), k('D05','storm','starIris','kiBeam'), k('D01','eclipse','shatterWipe','finalFlash')],
  pegasus_knight: [k('D09','shootingStars','blinkIn','fistRush'), k('D09','shootingStars','fistRush','meteor'), k('D07','godRays','starFall','pegasusMeteor')],
  dragon_emperor: [k('D05','storm','slashWipe','dragonCoil'), k('D02','storm','dragonCoil','waveCrash'), k('D10','godRays','iris','rozanDragon')],
  phoenix_saint: [k('D04', 'featherBurst', 'spiritFlame', 'fireball'), k('D04', 'featherBurst', 'resurrection', { fx: 'phoenixRebirth', palette: 'own', at: 'hero' }), k('D01', 'godRays', 'iris', 'phoenixWings')],
  // My Hero Academia, Bleach-adjacent
  hero_academy: [k('D09','chargeUp','slashWipe','giantFist'), k('D09','storm','meleeUppercut','giantFist'), k('D01','clouds','starIris','detroitSmash')],
  blast_hero: [k('D05', 'chargeUp', 'burnAway', 'grenade'), k('D09', 'fireRing', 'rocket', 'bigExplosion'), k('D07', 'storm', 'cannonball', 'howitzerImpact')],
  gravity_hero: [k('D09', 'shootingStars', 'blinkIn', 'heavyLanding'), k('D07', 'clouds', 'meteor', 'bigExplosion'), k('D01', 'blackHole', 'iris', 'meteorRain')],
  frost_flame: [k('D02', 'snow', 'frostBreath', 'flamethrower'), k('D02', 'fireRing', 'frostBreath', 'fireBreath'), k('D01', 'aurora', 'shatterWipe', 'halfColdHalfHot')],
  moon_sailor: [k('D10', 'shootingStars', 'starIris', 'halo'), k('D10', 'cherryBlossoms', 'diamondWipe', 'sunburst'), k('D01', 'godRays', 'starIris', 'moonTiara')],
  caped_puncher: [k('D09','chargeUp','blinkIn','fistRush'), k('D07','clouds','groundSlam','quake'), k('D01','shootingStars','shatterWipe','seriousPunch')],
  void_reaper: [k('D03', 'chargeUp', 'slashWipe', 'scytheReap'), k('D09', 'blackHole', 'scytheReap', 'soulDrain'), k('D01', 'eclipse', 'shatterWipe', 'soulResonance')],
};
