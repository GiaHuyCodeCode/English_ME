// Hand-staged ultimates per star (Kimetsu, Naruto, Jujutsu, SAO, One Piece, Attack on Titan, Dragon Ball, Saint Seiya, MHA...).
// Each hero has three casts, ★2 / ★3 / ★4, one per canon move: [director, back-layer effect, middle effect, payoff]. Every effect is a
// PixelFX id; the colours come from the form's palette (form-looks / hero-arcs), so each star plays in its own canon colours.
import { k, type StarCasts } from './ulti-cast-dsl';

export const CASTS_A: Readonly<Record<string, StarCasts>> = {
  // Kimetsu no Yaiba
  water_breather: [k('D09','rain','waterJet','waveCrash'), k('D01', 'fog', 'iris', 'deadCalm'), k('D08', 'whirlpool', 'deadCalm', 'seaDragon')],
  crimson_moon: [k('D10', 'shootingStars', 'starIris', 'plasmaExplosion'), k('D09', 'chargeUp', 'doubleSlash', 'bigExplosion'), k('D10', 'godRays', 'diamondWipe', 'soundScore')],
  flame_pillar: [k('D09', 'fireRing', 'clawSwipe', 'flameTiger'), k('D02', 'fireRing', 'fireTornado', 'flamePillar'), k('D07', 'godRays', 'meteor', 'flameTiger')],
  emerald_saber: [k('D09','wisp','slashWipe','crescentWave'), k('D02','fallingLeaves','spinSlash','tornado'), k('D07','storm','slashWipe','windScars')],
  thunder_ronin: [k('D03', 'chargeUp', 'slashWipe', 'thunderclapFlash'), k('D09','storm','chainLightning','thunderclap'), k('D05','storm','slashWipe','thunderclapFlash')],
  lunar_samurai: [k('D03','fog','slashWipe','crescentWave'), k('D09', 'eclipse', 'doubleSlash', 'moonBlades'), k('D01','eclipse','shatterWipe','moonBlades')],
  sun_breath: [k('D09','fireRing','swordSlash','hinokamiDance'), k('D02','godRays','fireTornado','sunHaloDragon'), k('D09','godRays','spinSlash','thirteenthForm')],
  mist_breath: [k('D03', 'fog', 'slashWipe', 'iceShatter'), k('D06', 'fog', 'blinkOut', 'blizzardVortex'), k('D01', 'clouds', 'iris', 'mistMoon')],
  insect_breath: [k('D09', 'butterfly', 'meleeThrust', 'poisonCloud'), k('D09', 'fireflies', 'daggerFlurry', 'butterflySting'), k('D01', 'butterfly', 'starIris', 'butterflySting')],
  love_breath: [k('D09', 'cherryBlossoms', 'whipCrack', 'slashBarrage'), k('D02', 'cherryBlossoms', 'vineWhip', 'loveWhip'), k('D10', 'cherryBlossoms', 'starIris', 'loveWhip')],
  // Naruto
  nine_tails: [k('D07','fireRing','kiSphere','bigExplosion'), k('D02', 'halo', 'spiralOrb', 'rasenshuriken'), k('D07','godRays','shatterWipe','rasengan')],
  spiral_ninja: [k('D09','chargeUp','blinkIn','zapHit'), k('D05', 'chargeUp', 'blinkIn', 'rasengan'), k('D01', 'hexSigil', 'iris', 'graspingHands')],
  storm_avenger: [k('D03','chargeUp','slashWipe','chainLightning'), k('D02', 'shadowFlames', 'fireTornado', { fx: 'flamePillar', palette: 'shadow' }), k('D05', 'susanoo', 'starIris', 'indraArrow')],
  scarlet_sharingan: [k('D03','chargeUp','slashWipe','lightningStrike'), k('D06','portal','blinkIn','implosion'), k('D05','susanoo','starIris','kamui')],
  beast_tamer: [k('D09', 'wisp', 'clawSwipe', 'gatsuga'), k('D04', 'wisp', 'clawSwipe', 'tornado'), k('D09', 'snow', 'clawSwipe', 'gatsuga')],
  ink_painter: [k('D04', 'bird', 'clawSwipe', 'inkBeasts'), k('D02', 'fog', 'spearSweep', 'dragonCoil'), k('D04', 'bird', 'dragonCoil', 'inkBeasts')],
  insect_shifter: [k('D04', 'butterfly', 'clawSwipe', 'poisonCloud'), k('D01', 'fireflies', 'blinds', 'kikaichu'), k('D07', 'fog', 'stormCloud', 'kikaichu')],
  sprout_guardian: [k('D04', 'fallingLeaves', 'rootSnare', 'deepForest'), k('D02', 'fallingLeaves', 'vineWhip', 'giantFist'), k('D08', 'giantSpirit', 'rootSnare', 'thousandHands')],
  // Jujutsu Kaisen
  shadow_summoner: [k('D04', 'shadowFlames', 'clawSwipe', 'divineDogs'), k('D08', 'giantSpirit', 'curse', 'mahoraga'), k('D04','shadowLegion','clawSwipe','divineDogs')],
  infinity_sorcerer: [k('D05', 'blackHole', 'voidOrb', { fx: 'lapseBlue', palette: 'own' }), k('D02','hexSigil',{ fx: 'lapseBlue', palette: 'own', at: 'boss' },{ fx: 'hollowPurple', palette: 'own', at: 'hero' }), k('D01','blackHole','domainShrineCut',{ fx: 'unlimitedVoid', palette: 'own', at: 'screen' })],
  abyss_king: [k('D09','shadowFlames','slashWipe','dismantle'), k('D05','fireRing','slashWipe',{ fx: 'fugaArrow', palette: 'own', at: 'hero' }), k('D01','hexSigil','domainShrineCut',{ fx: 'malevolentShrine', palette: 'own', at: 'boss' })],
  // Sword Art Online
  azure_blade: [k('D09', 'chargeUp', 'doubleSlash', 'starburstStream'), k('D09','eclipse','spinSlash','slashBarrage'), k('D01','scanner','glitchWipe','starburstStream')],
  aurora_valkyrie: [k('D09', 'shootingStars', 'meleeThrust', 'flashingPenetrator'), k('D09','godRays','spearStreak','starFall'), k('D09', 'halo', 'spearStreak', 'mothersRosario')],
  // One Piece
  flame_brawler: [k('D05', 'fireRing', 'burnAway', 'fireFist'), k('D02', 'fireRing', 'meteor', 'entei'), k('D07', 'godRays', 'meteor', 'entei')],
  three_sword: [k('D03','chargeUp','slashWipe','oniGiri'), k('D09','shadowFlames','doubleSlash','poundCannon'), k('D01','eclipse','shatterWipe','asuraDemon')],
  rubber_captain: [k('D09', 'wisp', 'slashWipe', 'gomuGatling'), k('D09','clouds','groundSlam','gearFist'), k('D10', 'godRays', 'starIris', 'bajrangGun')],
  dumpling_chef: [k('D09', 'fireRing', 'clawSwipe', 'diableJambe'), k('D09', 'chargeUp', 'meleeUppercut', 'fireTornado'), k('D02', 'fireRing', 'fireTornado', 'diableJambe')],
  // Berserk, Attack on Titan, Shield/Spear Hero
  steel_vanguard: [k('D07', 'fog', 'heavyCleave', 'dragonSlayer'), k('D03','shadowFlames','slashWipe','heavyCleave'), k('D03','giantSpirit','slashWipe','dragonSlayer')],
  sky_scout: [k('D09', 'wisp', 'spinSlash', 'odmSpin'), k('D07', 'clouds', 'rocket', 'bigExplosion'), k('D09', 'godRays', 'spinSlash', 'odmSpin')],
  titan_heir: [k('D08','chargeUp','boulder',{ fx: 'giantFist', palette: 'bone' }), k('D08', 'titan', 'quake', 'titanHardening'), k('D08', 'titan', 'boulder', 'rumbling')],
  shield_hero: [k('D08', 'halo', 'forceField', 'shieldBlock'), k('D08', 'shadowFlames', 'forceField', 'shieldPrison'), k('D01', 'godRays', 'starIris', 'shieldPrison')],
  spear_hero: [k('D05','featherBurst','slashWipe','spearStreak'), k('D02', 'fireRing', 'spearStreak', 'meteorSpear'), k('D10','godRays','starIris','meteorSpear')],
  // Dragon Ball, Saint Seiya
  sun_saiyan: [k('D05', 'chargeUp', 'slashWipe', 'kamehameha'), k('D05','storm','slashWipe','dragonCoil'), k('D07', 'godRays', 'plasmaBall', 'kiSphere')],
  ki_master: [k('D05','chargeUp','slashWipe',{ fx: 'kiBeam', palette: 'arcane' }), k('D05', 'storm', 'starIris', 'finalFlash'), k('D01', 'eclipse', 'shatterWipe', 'implosion')],
  pegasus_knight: [k('D09', 'shootingStars', 'blinkIn', 'pegasusMeteor'), k('D09','shootingStars','fistRush','meteor'), k('D07','godRays','starFall','pegasusMeteor')],
  dragon_emperor: [k('D05','storm','slashWipe','dragonCoil'), k('D02', 'storm', 'dragonCoil', 'rozanDragon'), k('D10', 'godRays', 'slashWipe', 'dimensionSlash')],
  phoenix_saint: [k('D04', 'featherBurst', 'spiritFlame', 'fireball'), k('D04', 'featherBurst', 'resurrection', { fx: 'phoenixRebirth', palette: 'own', at: 'hero' }), k('D01', 'godRays', 'iris', 'phoenixWings')],
  // My Hero Academia, Bleach-adjacent
  hero_academy: [k('D09','chargeUp','slashWipe','giantFist'), k('D09', 'storm', 'meleeUppercut', 'detroitSmash'), k('D01','clouds','starIris','detroitSmash')],
  blast_hero: [k('D05', 'chargeUp', 'burnAway', 'howitzerImpact'), k('D09', 'fireRing', 'rocket', 'bigExplosion'), k('D07', 'storm', 'cannonball', 'howitzerImpact')],
  gravity_hero: [k('D09', 'shootingStars', 'blinkIn', 'meteorRain'), k('D07', 'clouds', 'meteorRain', 'bigExplosion'), k('D01', 'blackHole', 'iris', 'meteor')],
  frost_flame: [k('D02', 'snow', 'frostBreath', 'halfColdHalfHot'), k('D02', 'fireRing', 'frostBreath', 'fireBreath'), k('D01', 'aurora', 'shatterWipe', 'halfColdHalfHot')],
  moon_sailor: [k('D10', 'shootingStars', 'starIris', 'moonTiara'), k('D10', 'cherryBlossoms', 'diamondWipe', 'sunburst'), k('D01', 'godRays', 'starIris', 'silverCrystal')],
  caped_puncher: [k('D09','chargeUp','blinkIn','fistRush'), k('D07','clouds','groundSlam','quake'), k('D01','shootingStars','shatterWipe','seriousPunch')],
  void_reaper: [k('D03', 'chargeUp', 'slashWipe', 'scytheReap'), k('D09', 'blackHole', 'scytheReap', 'soulResonance'), k('D01', 'eclipse', 'shatterWipe', 'soulResonance')],
};
