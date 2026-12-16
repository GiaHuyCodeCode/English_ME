// Hand-staged ultimates per star (Kimetsu, Naruto, Jujutsu, SAO, One Piece, Attack on Titan, Dragon Ball, Saint Seiya, MHA...).
// Each hero has three casts, ★2 / ★3 / ★4, one per canon move: [director, back-layer effect, middle effect, payoff]. Every effect is a
// PixelFX id; the colours come from the form's palette (form-looks / hero-arcs), so each star plays in its own canon colours.
import { k, type StarCasts } from './ulti-cast-dsl';

export const CASTS_A: Readonly<Record<string, StarCasts>> = {
  // Kimetsu no Yaiba
  water_breather: [k('D09', 'rain', 'waterJet', 'waveCrash'), k('D01', 'fog', 'iris', 'waterfall'), k('D07', 'whirlpool', 'waterfall', 'waveCrash')],
  crimson_moon: [k('D10', 'fireflies', 'starIris', 'fireworkBurst'), k('D09', 'chargeUp', 'doubleSlash', 'fireworkBurst'), k('D10', 'shootingStars', 'diamondWipe', 'bigExplosion')],
  flame_pillar: [k('D09', 'fireRing', 'clawSwipe', 'fireball'), k('D02', 'fireRing', 'fireTornado', 'flamePillar'), k('D07', 'godRays', 'meteor', 'bigExplosion')],
  emerald_saber: [k('D09', 'wisp', 'slashWipe', 'tornado'), k('D02', 'fallingLeaves', 'spinSlash', 'tornado'), k('D07', 'storm', 'slashWipe', 'tornado')],
  thunder_ronin: [k('D03', 'chargeUp', 'slashWipe', 'lightningStrike'), k('D09', 'storm', 'chainLightning', 'thunderclap'), k('D05', 'storm', 'shatterWipe', 'lightningStrike')],
  lunar_samurai: [k('D03', 'fog', 'slashWipe', 'spinSlash'), k('D09', 'eclipse', 'doubleSlash', 'scytheReap'), k('D01', 'eclipse', 'shatterWipe', 'heavyCleave')],
  sun_breath: [k('D09', 'fireRing', 'swordSlash', 'fireTornado'), k('D02', 'godRays', 'fireTornado', 'flamePillar'), k('D09', 'godRays', 'spinSlash', 'sunburst')],
  mist_breath: [k('D03', 'fog', 'slashWipe', 'swordSlash'), k('D06', 'fog', 'blinkOut', 'doubleSlash'), k('D01', 'clouds', 'iris', 'spinSlash')],
  insect_breath: [k('D09', 'butterfly', 'meleeThrust', 'poisonCloud'), k('D09', 'fireflies', 'daggerFlurry', 'toxicPuddle'), k('D01', 'butterfly', 'starIris', 'toxicPuddle')],
  love_breath: [k('D09', 'cherryBlossoms', 'whipCrack', 'sparkArc'), k('D02', 'cherryBlossoms', 'vineWhip', 'whipCrack'), k('D10', 'cherryBlossoms', 'starIris', 'fireworkBurst')],
  // Naruto
  nine_tails: [k('D05', 'fireRing', 'slashWipe', 'bigExplosion'), k('D02', 'halo', 'spinSlash', 'plasmaBall'), k('D07', 'godRays', 'shatterWipe', 'nuke')],
  spiral_ninja: [k('D09', 'chargeUp', 'blinkIn', 'zapHit'), k('D05', 'chargeUp', 'blinkIn', 'plasmaBall'), k('D01', 'hexSigil', 'iris', 'soulDrain')],
  storm_avenger: [k('D03', 'chargeUp', 'slashWipe', 'chainLightning'), k('D02', 'shadowFlames', 'fireTornado', 'fireBreath'), k('D07', 'storm', 'arrow', 'lightningStrike')],
  scarlet_sharingan: [k('D03', 'chargeUp', 'slashWipe', 'lightningStrike'), k('D06', 'portal', 'blinkIn', 'implosion'), k('D05', 'portal', 'starIris', 'chainLightning')],
  beast_tamer: [k('D09', 'wisp', 'clawSwipe', 'heavyCleave'), k('D04', 'wisp', 'clawSwipe', 'tornado'), k('D09', 'snow', 'clawSwipe', 'groundSlam')],
  ink_painter: [k('D04', 'bird', 'clawSwipe', 'smallExplosion'), k('D02', 'fog', 'spearSweep', 'darkExplosion'), k('D04', 'bird', 'clawSwipe', 'bigExplosion')],
  insect_shifter: [k('D04', 'butterfly', 'clawSwipe', 'poisonCloud'), k('D01', 'fireflies', 'blinds', 'poisonCloud'), k('D07', 'fog', 'stormCloud', 'poisonCloud')],
  sprout_guardian: [k('D04', 'fallingLeaves', 'rootSnare', 'thorns'), k('D02', 'fallingLeaves', 'vineWhip', 'leafStorm'), k('D07', 'godRays', 'boulder', 'leafStorm')],
  // Jujutsu Kaisen
  shadow_summoner: [k('D04', 'shadowFlames', 'clawSwipe', 'darkExplosion'), k('D08', 'hexSigil', 'curse', 'heavyCleave'), k('D01', 'blackHole', 'shatterWipe', 'graspingHands')],
  infinity_sorcerer: [k('D05', 'blackHole', 'implosion', 'voidOrb'), k('D02', 'hexSigil', 'voidOrb', 'darkExplosion'), k('D01', 'blackHole', 'starIris', 'eclipse')],
  abyss_king: [k('D09', 'shadowFlames', 'slashWipe', 'heavyCleave'), k('D09', 'eclipse', 'daggerFlurry', 'scytheReap'), k('D01', 'hexSigil', 'shatterWipe', 'darkExplosion')],
  // Sword Art Online
  azure_blade: [k('D09', 'chargeUp', 'doubleSlash', 'starFall'), k('D09', 'eclipse', 'spinSlash', 'swordSlash'), k('D01', 'scanner', 'glitchWipe', 'bigExplosion')],
  aurora_valkyrie: [k('D09', 'shootingStars', 'meleeThrust', 'swordSlash'), k('D09', 'godRays', 'meleeThrust', 'starFall'), k('D10', 'halo', 'starIris', 'sunburst')],
  // One Piece
  flame_brawler: [k('D05', 'fireRing', 'burnAway', 'flamethrower'), k('D02', 'fireRing', 'fireTornado', 'flamePillar'), k('D07', 'godRays', 'meteor', 'fireBreath')],
  three_sword: [k('D03', 'chargeUp', 'slashWipe', 'swordSlash'), k('D09', 'shadowFlames', 'doubleSlash', 'scytheReap'), k('D01', 'eclipse', 'shatterWipe', 'heavyCleave')],
  rubber_captain: [k('D09', 'wisp', 'slashWipe', 'thunderclap'), k('D07', 'clouds', 'groundSlam', 'quake'), k('D10', 'godRays', 'starIris', 'thunderclap')],
  dumpling_chef: [k('D09', 'fireRing', 'clawSwipe', 'meleeUppercut'), k('D09', 'chargeUp', 'meleeUppercut', 'fireBreath'), k('D02', 'fireRing', 'fireTornado', 'bigExplosion')],
  // Berserk, Attack on Titan, Shield/Spear Hero
  steel_vanguard: [k('D07', 'fog', 'heavyCleave', 'bigExplosion'), k('D03', 'shadowFlames', 'slashWipe', 'heavyCleave'), k('D07', 'eclipse', 'boulder', 'bigExplosion')],
  sky_scout: [k('D09', 'wisp', 'spinSlash', 'swordSlash'), k('D07', 'clouds', 'rocket', 'bigExplosion'), k('D09', 'godRays', 'spinSlash', 'heavyCleave')],
  titan_heir: [k('D07', 'chargeUp', 'boulder', 'heavyLanding'), k('D01', 'hexSigil', 'iris', 'quake'), k('D07', 'storm', 'boulder', 'bigExplosion')],
  shield_hero: [k('D08', 'halo', 'forceField', 'shieldBlock'), k('D08', 'shadowFlames', 'forceField', 'darkExplosion'), k('D01', 'godRays', 'starIris', 'divineShield')],
  spear_hero: [k('D05', 'chargeUp', 'slashWipe', 'spearSweep'), k('D02', 'fireRing', 'spearSweep', 'bigExplosion'), k('D10', 'godRays', 'starIris', 'smite')],
  // Dragon Ball, Saint Seiya
  sun_saiyan: [k('D05', 'chargeUp', 'flamethrower', 'sunburst'), k('D02', 'storm', 'chainLightning', 'lightningStrike'), k('D10', 'godRays', 'slashWipe', 'sunburst')],
  ki_master: [k('D05', 'chargeUp', 'slashWipe', 'plasmaExplosion'), k('D05', 'storm', 'starIris', 'laserBolt'), k('D01', 'eclipse', 'shatterWipe', 'nuke')],
  pegasus_knight: [k('D09', 'shootingStars', 'meleeThrust', 'cartoonPow'), k('D09', 'shootingStars', 'meleeThrust', 'meteor'), k('D07', 'godRays', 'starFall', 'bigExplosion')],
  dragon_emperor: [k('D07', 'whirlpool', 'waterfall', 'waveCrash'), k('D02', 'storm', 'tornado', 'waveCrash'), k('D10', 'godRays', 'iris', 'sunburst')],
  phoenix_saint: [k('D04', 'featherBurst', 'spiritFlame', 'fireball'), k('D02', 'fireRing', 'fireTornado', 'flamePillar'), k('D01', 'godRays', 'iris', 'resurrection')],
  // My Hero Academia, Bleach-adjacent
  hero_academy: [k('D09', 'chargeUp', 'slashWipe', 'groundSlam'), k('D09', 'storm', 'meleeUppercut', 'bigExplosion'), k('D07', 'clouds', 'starIris', 'nuke')],
  blast_hero: [k('D05', 'chargeUp', 'burnAway', 'grenade'), k('D09', 'fireRing', 'rocket', 'bigExplosion'), k('D07', 'storm', 'cannonball', 'nuke')],
  gravity_hero: [k('D09', 'shootingStars', 'blinkIn', 'heavyLanding'), k('D07', 'clouds', 'meteor', 'bigExplosion'), k('D01', 'blackHole', 'iris', 'implosion')],
  frost_flame: [k('D02', 'snow', 'frostBreath', 'flamethrower'), k('D02', 'fireRing', 'frostBreath', 'fireBreath'), k('D01', 'aurora', 'shatterWipe', 'plasmaExplosion')],
  moon_sailor: [k('D10', 'shootingStars', 'starIris', 'halo'), k('D10', 'cherryBlossoms', 'diamondWipe', 'sunburst'), k('D01', 'godRays', 'starIris', 'resurrection')],
  caped_puncher: [k('D09', 'chargeUp', 'blinkIn', 'bluntHit'), k('D07', 'clouds', 'groundSlam', 'quake'), k('D01', 'shootingStars', 'shatterWipe', 'nuke')],
  void_reaper: [k('D03', 'chargeUp', 'slashWipe', 'scytheReap'), k('D09', 'blackHole', 'scytheReap', 'soulDrain'), k('D01', 'eclipse', 'shatterWipe', 'bleeding')],
};
