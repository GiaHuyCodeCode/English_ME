// Which pixelfx effect plays for each element, skill and boss. Effects with an actor (the stock dummy body)
// are left out: our heroes and bosses are their own sprites.
import * as hitSpark from '../../../lib/pixelfx/fx/impacts/hit-spark.js';
import * as critHit from '../../../lib/pixelfx/fx/impacts/crit-hit.js';
import * as bluntHit from '../../../lib/pixelfx/fx/impacts/blunt-hit.js';
import * as impactFrame from '../../../lib/pixelfx/fx/impacts/impact-frame.js';
import * as groundSlam from '../../../lib/pixelfx/fx/impacts/ground-slam.js';
import * as swordSlash from '../../../lib/pixelfx/fx/melee/sword-slash.js';
import * as doubleSlash from '../../../lib/pixelfx/fx/melee/double-slash.js';
import * as spinSlash from '../../../lib/pixelfx/fx/melee/spin-slash.js';
import * as zapHit from '../../../lib/pixelfx/fx/lightning/zap-hit.js';
import * as lightningStrike from '../../../lib/pixelfx/fx/lightning/lightning-strike.js';
import * as implosion from '../../../lib/pixelfx/fx/explosions/implosion.js';
import * as plasmaExplosion from '../../../lib/pixelfx/fx/explosions/plasma-explosion.js';
import * as dirtExplosion from '../../../lib/pixelfx/fx/explosions/dirt-explosion.js';
import * as fireworkBurst from '../../../lib/pixelfx/fx/explosions/firework-burst.js';
import * as smallExplosion from '../../../lib/pixelfx/fx/explosions/small-explosion.js';
import * as manaBurst from '../../../lib/pixelfx/fx/arcane/mana-burst.js';
import * as magicCircle from '../../../lib/pixelfx/fx/arcane/magic-circle-cast.js';
import * as holyPillar from '../../../lib/pixelfx/fx/holy/holy-pillar.js';
import * as smite from '../../../lib/pixelfx/fx/holy/smite.js';
import * as darkExplosion from '../../../lib/pixelfx/fx/shadow/dark-explosion.js';
import * as graspingHands from '../../../lib/pixelfx/fx/shadow/grasping-hands.js';
import * as shadowTendrils from '../../../lib/pixelfx/fx/shadow/shadow-tendrils.js';
import * as hexSigil from '../../../lib/pixelfx/fx/shadow/hex-sigil.js';
import * as icicleFall from '../../../lib/pixelfx/fx/ice/icicle-fall.js';
import * as snowflakeBurst from '../../../lib/pixelfx/fx/ice/snowflake-burst.js';
import * as iceShatter from '../../../lib/pixelfx/fx/ice/ice-shatter.js';
import * as flamePillar from '../../../lib/pixelfx/fx/fire/flame-pillar.js';
import * as meteor from '../../../lib/pixelfx/fx/fire/meteor.js';
import * as splash from '../../../lib/pixelfx/fx/water/splash.js';
import * as waveCrash from '../../../lib/pixelfx/fx/water/wave-crash.js';
import * as tornado from '../../../lib/pixelfx/fx/nature/tornado.js';
import * as earthSpike from '../../../lib/pixelfx/fx/nature/earth-spike.js';
import * as sporeBurst from '../../../lib/pixelfx/fx/nature/spore-burst.js';
import * as acidSplash from '../../../lib/pixelfx/fx/nature/acid-splash.js';
import * as quake from '../../../lib/pixelfx/fx/nature/quake.js';
import * as poof from '../../../lib/pixelfx/fx/spawn/poof.js';
// Signature-move effects (patch-gg/pixelfx upstream, MIT), all drawn without the stock actor body.
import * as arcaneBeam from '../../../lib/pixelfx/fx/arcane/arcane-beam.js';
import * as arcaneMissiles from '../../../lib/pixelfx/fx/arcane/arcane-missiles.js';
import * as arcaneOrb from '../../../lib/pixelfx/fx/arcane/arcane-orb.js';
import * as portal from '../../../lib/pixelfx/fx/arcane/portal.js';
import * as runeCircle from '../../../lib/pixelfx/fx/arcane/rune-circle.js';
import * as spellCharge from '../../../lib/pixelfx/fx/arcane/spell-charge.js';
import * as starFall from '../../../lib/pixelfx/fx/arcane/star-fall.js';
import * as timeStop from '../../../lib/pixelfx/fx/arcane/time-stop.js';
import * as bigExplosion from '../../../lib/pixelfx/fx/explosions/big-explosion.js';
import * as cartoonPow from '../../../lib/pixelfx/fx/explosions/cartoon-pow.js';
import * as grenade from '../../../lib/pixelfx/fx/explosions/grenade.js';
import * as nuke from '../../../lib/pixelfx/fx/explosions/nuke.js';
import * as smokeBomb from '../../../lib/pixelfx/fx/explosions/smoke-bomb.js';
import * as fireBreath from '../../../lib/pixelfx/fx/fire/fire-breath.js';
import * as fireRing from '../../../lib/pixelfx/fx/fire/fire-ring.js';
import * as fireTornado from '../../../lib/pixelfx/fx/fire/fire-tornado.js';
import * as fireball from '../../../lib/pixelfx/fx/fire/fireball.js';
import * as flamethrower from '../../../lib/pixelfx/fx/fire/flamethrower.js';
import * as spiritFlame from '../../../lib/pixelfx/fx/fire/spirit-flame.js';
import * as featherBurst from '../../../lib/pixelfx/fx/holy/feather-burst.js';
import * as healAoe from '../../../lib/pixelfx/fx/holy/heal-aoe.js';
import * as sunburst from '../../../lib/pixelfx/fx/holy/sunburst.js';
import * as blizzardVortex from '../../../lib/pixelfx/fx/ice/blizzard-vortex.js';
import * as frostBreath from '../../../lib/pixelfx/fx/ice/frost-breath.js';
import * as frostNova from '../../../lib/pixelfx/fx/ice/frost-nova.js';
import * as iceCrystal from '../../../lib/pixelfx/fx/ice/ice-crystal.js';
import * as iceLance from '../../../lib/pixelfx/fx/ice/ice-lance.js';
import * as iceSpikes from '../../../lib/pixelfx/fx/ice/ice-spikes.js';
import * as bulletImpact from '../../../lib/pixelfx/fx/impacts/bullet-impact.js';
import * as heavyLanding from '../../../lib/pixelfx/fx/impacts/heavy-landing.js';
import * as parry from '../../../lib/pixelfx/fx/impacts/parry.js';
import * as ricochet from '../../../lib/pixelfx/fx/impacts/ricochet.js';
import * as ballLightning from '../../../lib/pixelfx/fx/lightning/ball-lightning.js';
import * as chainLightning from '../../../lib/pixelfx/fx/lightning/chain-lightning.js';
import * as plasmaBall from '../../../lib/pixelfx/fx/lightning/plasma-ball.js';
import * as sparkArc from '../../../lib/pixelfx/fx/lightning/spark-arc.js';
import * as stormCloud from '../../../lib/pixelfx/fx/lightning/storm-cloud.js';
import * as teslaCoil from '../../../lib/pixelfx/fx/lightning/tesla-coil.js';
import * as clawSwipe from '../../../lib/pixelfx/fx/melee/claw-swipe.js';
import * as daggerFlurry from '../../../lib/pixelfx/fx/melee/dagger-flurry.js';
import * as hammerSmash from '../../../lib/pixelfx/fx/melee/hammer-smash.js';
import * as heavyCleave from '../../../lib/pixelfx/fx/melee/heavy-cleave.js';
import * as scytheReap from '../../../lib/pixelfx/fx/melee/scythe-reap.js';
import * as spearSweep from '../../../lib/pixelfx/fx/melee/spear-sweep.js';
import * as meleeThrust from '../../../lib/pixelfx/fx/melee/thrust.js';
import * as meleeUppercut from '../../../lib/pixelfx/fx/melee/uppercut.js';
import * as whipCrack from '../../../lib/pixelfx/fx/melee/whip-crack.js';
import * as boulder from '../../../lib/pixelfx/fx/nature/boulder.js';
import * as healingBloom from '../../../lib/pixelfx/fx/nature/healing-bloom.js';
import * as leafStorm from '../../../lib/pixelfx/fx/nature/leaf-storm.js';
import * as poisonCloud from '../../../lib/pixelfx/fx/nature/poison-cloud.js';
import * as rootSnare from '../../../lib/pixelfx/fx/nature/root-snare.js';
import * as thorns from '../../../lib/pixelfx/fx/nature/thorns.js';
import * as vineWhip from '../../../lib/pixelfx/fx/nature/vine-whip.js';
import * as arrow from '../../../lib/pixelfx/fx/projectiles/arrow.js';
import * as cannonball from '../../../lib/pixelfx/fx/projectiles/cannonball.js';
import * as energyDisc from '../../../lib/pixelfx/fx/projectiles/energy-disc.js';
import * as homingMissile from '../../../lib/pixelfx/fx/projectiles/homing-missile.js';
import * as laserBolt from '../../../lib/pixelfx/fx/projectiles/laser-bolt.js';
import * as magicMissile from '../../../lib/pixelfx/fx/projectiles/magic-missile.js';
import * as plasmaShot from '../../../lib/pixelfx/fx/projectiles/plasma-shot.js';
import * as rocket from '../../../lib/pixelfx/fx/projectiles/rocket.js';
import * as empBlast from '../../../lib/pixelfx/fx/scifi/emp-blast.js';
import * as energyCore from '../../../lib/pixelfx/fx/scifi/energy-core.js';
import * as forceField from '../../../lib/pixelfx/fx/scifi/force-field.js';
import * as laserGrid from '../../../lib/pixelfx/fx/scifi/laser-grid.js';
import * as tractorBeam from '../../../lib/pixelfx/fx/scifi/tractor-beam.js';
import * as blackHole from '../../../lib/pixelfx/fx/shadow/black-hole.js';
import * as eclipse from '../../../lib/pixelfx/fx/shadow/eclipse.js';
import * as necroSkulls from '../../../lib/pixelfx/fx/shadow/necro-skulls.js';
import * as shadowFlames from '../../../lib/pixelfx/fx/shadow/shadow-flames.js';
import * as soulDrain from '../../../lib/pixelfx/fx/shadow/soul-drain.js';
import * as voidOrb from '../../../lib/pixelfx/fx/shadow/void-orb.js';
import * as eggHatch from '../../../lib/pixelfx/fx/spawn/egg-hatch.js';
import * as spawnPortal from '../../../lib/pixelfx/fx/spawn/spawn-portal.js';
import * as summonRise from '../../../lib/pixelfx/fx/spawn/summon-rise.js';
import * as bubbles from '../../../lib/pixelfx/fx/water/bubbles.js';
import * as geyser from '../../../lib/pixelfx/fx/water/geyser.js';
import * as waterJet from '../../../lib/pixelfx/fx/water/water-jet.js';
import * as waterOrb from '../../../lib/pixelfx/fx/water/water-orb.js';
import * as whirlpool from '../../../lib/pixelfx/fx/water/whirlpool.js';
import * as aurora from '../../../lib/pixelfx/fx/weather/aurora.js';
import * as cherryBlossoms from '../../../lib/pixelfx/fx/weather/cherry-blossoms.js';
import * as fallingLeaves from '../../../lib/pixelfx/fx/weather/falling-leaves.js';
import * as fog from '../../../lib/pixelfx/fx/weather/fog.js';
import * as godRays from '../../../lib/pixelfx/fx/weather/god-rays.js';
import * as shootingStars from '../../../lib/pixelfx/fx/weather/shooting-stars.js';
import * as storm from '../../../lib/pixelfx/fx/weather/storm.js';
import * as blizzard from '../../../lib/pixelfx/fx/weather/blizzard.js';
import * as rain from '../../../lib/pixelfx/fx/weather/rain.js';
import * as snow from '../../../lib/pixelfx/fx/weather/snow.js';
import * as clouds from '../../../lib/pixelfx/fx/weather/clouds.js';
import * as fireflies from '../../../lib/pixelfx/fx/weather/fireflies.js';
import * as slashWipe from '../../../lib/pixelfx/fx/transitions/slash-wipe.js';
import * as shatterWipe from '../../../lib/pixelfx/fx/transitions/shatter-wipe.js';
import * as heartLost from '../../../lib/pixelfx/fx/ui/heart-lost.js';
import type { BossArchetypeId } from './boss-stages';
import type { HeroSkillId, TechniqueFx } from './combat-engine';

export const PFX = {
  hitSpark, critHit, bluntHit, impactFrame, groundSlam, swordSlash, doubleSlash, spinSlash, zapHit, lightningStrike,
  implosion, plasmaExplosion, dirtExplosion, fireworkBurst, smallExplosion, manaBurst, magicCircle, holyPillar, smite,
  darkExplosion, graspingHands, shadowTendrils, hexSigil, icicleFall, snowflakeBurst, iceShatter, flamePillar, meteor,
  splash, waveCrash, tornado, earthSpike, sporeBurst, acidSplash, quake, poof,
  arcaneBeam, arcaneMissiles, arcaneOrb, portal, runeCircle, spellCharge, starFall, timeStop, bigExplosion, cartoonPow,
  grenade, nuke, smokeBomb, fireBreath, fireRing, fireTornado, fireball, flamethrower, spiritFlame, featherBurst, healAoe,
  sunburst, blizzardVortex, frostBreath, frostNova, iceCrystal, iceLance, iceSpikes, bulletImpact, heavyLanding, parry,
  ricochet, ballLightning, chainLightning, plasmaBall, sparkArc, stormCloud, teslaCoil, clawSwipe, daggerFlurry,
  hammerSmash, heavyCleave, scytheReap, spearSweep, meleeThrust, meleeUppercut, whipCrack, boulder, healingBloom,
  leafStorm, poisonCloud, rootSnare, thorns, vineWhip, arrow, cannonball, energyDisc, homingMissile, laserBolt,
  magicMissile, plasmaShot, rocket, empBlast, energyCore, forceField, laserGrid, tractorBeam, blackHole, eclipse,
  necroSkulls, shadowFlames, soulDrain, voidOrb, eggHatch, spawnPortal, summonRise, bubbles, geyser, waterJet, waterOrb,
  whirlpool, aurora, cherryBlossoms, fallingLeaves, fog, godRays, shootingStars, storm, blizzard,
  rain, snow, clouds, fireflies, slashWipe, shatterWipe, heartLost,
};
type Mod = (typeof PFX)[keyof typeof PFX];
export type PixelFxModule = Mod;
/** Catalog name of an effect: what data tables and the worker protocol pass around. */
export type PixelFxId = keyof typeof PFX;

export type Element = 'fire' | 'water' | 'wind' | 'shadow' | 'arcane' | 'earth' | 'ice' | 'tech' | 'holy' | 'nature' | 'lightning';

const ELEMENT_OF: Record<TechniqueFx, Element> = {
  flame: 'fire', inferno: 'fire', wildfire: 'fire', blood: 'fire',
  tide: 'water', bubble: 'water', steam: 'water',
  gale: 'wind', fang: 'wind', howl: 'wind', hunt: 'wind', saw: 'wind', feather: 'wind',
  shadow: 'shadow', void: 'shadow', smoke: 'shadow', soul: 'shadow', ink: 'shadow',
  crescent: 'arcane', dream: 'arcane', chakra: 'arcane', rune: 'arcane', card: 'arcane', chain: 'arcane', clock: 'arcane', page: 'arcane', spirit: 'arcane',
  stone: 'earth', impact: 'earth', mortar: 'earth', shock: 'earth', scale: 'earth', chitin: 'earth',
  frost: 'ice',
  prism: 'tech', laser: 'tech', circuit: 'tech',
  radiant: 'holy', gold: 'holy', sparkle: 'holy', note: 'holy',
  leaf: 'nature', petal: 'nature', vine: 'nature', harvest: 'nature',
  bolt: 'lightning', static: 'lightning',
};

export function elementOf(fx: TechniqueFx | undefined): Element {
  return (fx && ELEMENT_OF[fx]) || 'arcane';
}

/** A skill's own burst on the boss, in the element's native palette. */
export const SKILL_BURST: Record<Element, Mod> = {
  fire: flamePillar, water: splash, wind: tornado, shadow: shadowTendrils, arcane: manaBurst, earth: earthSpike,
  ice: snowflakeBurst, tech: plasmaExplosion, holy: smite, nature: sporeBurst, lightning: zapHit,
};

/** The ultimate's payload on the boss, after the gather and the impact frame. */
export const ULTI_PAYLOAD: Record<Element, Mod> = {
  fire: meteor, water: waveCrash, wind: tornado, shadow: darkExplosion, arcane: magicCircle, earth: groundSlam,
  ice: icicleFall, tech: plasmaExplosion, holy: holyPillar, nature: fireworkBurst, lightning: lightningStrike,
};

/** Skills that used to share one vector slash fan, each with its own cut. */
export const SKILL_SLASH: Partial<Record<HeroSkillId, Mod>> = {
  slash: swordSlash,
  octaTempest: spinSlash,
  dualCrescent: doubleSlash,
  lunarCrossSlash: doubleSlash,
  cyberThrust: swordSlash,
  triadSaber: doubleSlash,
  dragonTail: spinSlash,
  dragonImpact: spinSlash,
  crescentWave: swordSlash,
  starFlurry: spinSlash,
  cosmicNova: doubleSlash,
  xCrossFinish: doubleSlash,
};

/** Each boss's own gather, blow, ultimate, defeat and the sky it brings in its second phase. */
export const BOSS_FX: Record<BossArchetypeId, { charge: Mod; hit: Mod; ulti: Mod; death: Mod; weather: Mod }> = {
  spectral_lich: { charge: implosion, hit: hitSpark, ulti: graspingHands, death: poof, weather: fog },
  magma_demon: { charge: implosion, hit: bluntHit, ulti: meteor, death: smallExplosion, weather: fallingLeaves },
  crimson_juggernaut: { charge: quake, hit: bluntHit, ulti: groundSlam, death: dirtExplosion, weather: fog },
  shadow_monarch: { charge: shadowTendrils, hit: hitSpark, ulti: darkExplosion, death: poof, weather: fog },
  curse_king: { charge: hexSigil, hit: hitSpark, ulti: graspingHands, death: darkExplosion, weather: rain },
  six_eyed_swordsman: { charge: implosion, hit: hitSpark, ulti: iceShatter, death: snowflakeBurst, weather: cherryBlossoms },
  ant_emperor: { charge: quake, hit: bluntHit, ulti: acidSplash, death: sporeBurst, weather: fireflies },
  storm_dragon: { charge: implosion, hit: zapHit, ulti: lightningStrike, death: plasmaExplosion, weather: storm },
};
