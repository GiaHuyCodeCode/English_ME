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
import * as bat from '../../../lib/pixelfx/fx/critters/bat.js';
import * as butterfly from '../../../lib/pixelfx/fx/critters/butterfly.js';
import * as ghost from '../../../lib/pixelfx/fx/critters/ghost.js';
import * as snake from '../../../lib/pixelfx/fx/critters/snake.js';
import * as hologram from '../../../lib/pixelfx/fx/scifi/hologram.js';
import * as snow from '../../../lib/pixelfx/fx/weather/snow.js';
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
// Wave A vendored pixelfx modules (no moves/*)
import * as bird from '../../../lib/pixelfx/fx/critters/bird.js';
import * as eyeball from '../../../lib/pixelfx/fx/critters/eyeball.js';
import * as fishSchool from '../../../lib/pixelfx/fx/critters/fish-school.js';
import * as flyingSkull from '../../../lib/pixelfx/fx/critters/flying-skull.js';
import * as frog from '../../../lib/pixelfx/fx/critters/frog.js';
import * as jellyfish from '../../../lib/pixelfx/fx/critters/jellyfish.js';
import * as slime from '../../../lib/pixelfx/fx/critters/slime.js';
import * as wisp from '../../../lib/pixelfx/fx/critters/wisp.js';
import * as blinds from '../../../lib/pixelfx/fx/transitions/blinds.js';
import * as burnAway from '../../../lib/pixelfx/fx/transitions/burn-away.js';
import * as crtOff from '../../../lib/pixelfx/fx/transitions/crt-off.js';
import * as diamondWipe from '../../../lib/pixelfx/fx/transitions/diamond-wipe.js';
import * as glitchWipe from '../../../lib/pixelfx/fx/transitions/glitch-wipe.js';
import * as iris from '../../../lib/pixelfx/fx/transitions/iris.js';
import * as pixelDissolve from '../../../lib/pixelfx/fx/transitions/pixel-dissolve.js';
import * as shatterWipe from '../../../lib/pixelfx/fx/transitions/shatter-wipe.js';
import * as slashWipe from '../../../lib/pixelfx/fx/transitions/slash-wipe.js';
import * as starIris from '../../../lib/pixelfx/fx/transitions/star-iris.js';
import * as clouds from '../../../lib/pixelfx/fx/weather/clouds.js';
import * as fireflies from '../../../lib/pixelfx/fx/weather/fireflies.js';
import * as rain from '../../../lib/pixelfx/fx/weather/rain.js';
import * as drip from '../../../lib/pixelfx/fx/water/drip.js';
import * as fountain from '../../../lib/pixelfx/fx/water/fountain.js';
import * as rainSplash from '../../../lib/pixelfx/fx/water/rain-splash.js';
import * as ripples from '../../../lib/pixelfx/fx/water/ripples.js';
import * as waterfall from '../../../lib/pixelfx/fx/water/waterfall.js';
import * as bulletTracer from '../../../lib/pixelfx/fx/projectiles/bullet-tracer.js';
import * as flare from '../../../lib/pixelfx/fx/projectiles/flare.js';
import * as muzzlePistol from '../../../lib/pixelfx/fx/projectiles/muzzle-pistol.js';
import * as muzzleShotgun from '../../../lib/pixelfx/fx/projectiles/muzzle-shotgun.js';
import * as muzzleSmg from '../../../lib/pixelfx/fx/projectiles/muzzle-smg.js';
import * as powerStar from '../../../lib/pixelfx/fx/pickups/power-star.js';
import * as crystalShard from '../../../lib/pixelfx/fx/pickups/crystal-shard.js';
import * as lootBeam from '../../../lib/pixelfx/fx/pickups/loot-beam.js';
import * as potion from '../../../lib/pixelfx/fx/pickups/potion.js';
import * as xpOrb from '../../../lib/pixelfx/fx/pickups/xp-orb.js';
import * as coinSpin from '../../../lib/pixelfx/fx/pickups/coin-spin.js';
import * as bleeding from '../../../lib/pixelfx/fx/status/bleeding.js';
import * as burning from '../../../lib/pixelfx/fx/status/burning.js';
import * as charmed from '../../../lib/pixelfx/fx/status/charmed.js';
import * as confused from '../../../lib/pixelfx/fx/status/confused.js';
import * as cursed from '../../../lib/pixelfx/fx/status/cursed.js';
import * as frozen from '../../../lib/pixelfx/fx/status/frozen.js';
import * as haste from '../../../lib/pixelfx/fx/status/haste.js';
import * as petrified from '../../../lib/pixelfx/fx/status/petrified.js';
import * as poisoned from '../../../lib/pixelfx/fx/status/poisoned.js';
import * as rage from '../../../lib/pixelfx/fx/status/rage.js';
import * as sleep from '../../../lib/pixelfx/fx/status/sleep.js';
import * as slowed from '../../../lib/pixelfx/fx/status/slowed.js';
import * as stunned from '../../../lib/pixelfx/fx/status/stunned.js';
import * as blessing from '../../../lib/pixelfx/fx/holy/blessing.js';
import * as divineShield from '../../../lib/pixelfx/fx/holy/divine-shield.js';
import * as halo from '../../../lib/pixelfx/fx/holy/halo.js';
import * as heal from '../../../lib/pixelfx/fx/holy/heal.js';
import * as resurrection from '../../../lib/pixelfx/fx/holy/resurrection.js';
import * as chargeUp from '../../../lib/pixelfx/fx/lightning/charge-up.js';
import * as electrified from '../../../lib/pixelfx/fx/lightning/electrified.js';
import * as thunderclap from '../../../lib/pixelfx/fx/lightning/thunderclap.js';
import * as blinkIn from '../../../lib/pixelfx/fx/arcane/blink-in.js';
import * as blinkOut from '../../../lib/pixelfx/fx/arcane/blink-out.js';
import * as curse from '../../../lib/pixelfx/fx/shadow/curse.js';
import * as lifeSteal from '../../../lib/pixelfx/fx/shadow/life-steal.js';
import * as freeze from '../../../lib/pixelfx/fx/ice/freeze.js';
import * as hitFlash from '../../../lib/pixelfx/fx/impacts/hit-flash.js';
import * as shieldBlock from '../../../lib/pixelfx/fx/impacts/shield-block.js';
import * as toxicPuddle from '../../../lib/pixelfx/fx/nature/toxic-puddle.js';
import * as glitch from '../../../lib/pixelfx/fx/scifi/glitch.js';
import * as jetpack from '../../../lib/pixelfx/fx/scifi/jetpack.js';
import * as scanner from '../../../lib/pixelfx/fx/scifi/scanner.js';
import * as teleporterPad from '../../../lib/pixelfx/fx/scifi/teleporter-pad.js';
import * as warpIn from '../../../lib/pixelfx/fx/scifi/warp-in.js';
import * as warpOut from '../../../lib/pixelfx/fx/scifi/warp-out.js';
import * as disintegrate from '../../../lib/pixelfx/fx/spawn/disintegrate.js';
import * as dissolveBurn from '../../../lib/pixelfx/fx/spawn/dissolve-burn.js';
import * as respawnBeam from '../../../lib/pixelfx/fx/spawn/respawn-beam.js';
import * as shatterDeath from '../../../lib/pixelfx/fx/spawn/shatter-death.js';
import * as soulRise from '../../../lib/pixelfx/fx/spawn/soul-rise.js';
import * as brazier from '../../../lib/pixelfx/fx/fire/brazier.js';
import * as torch from '../../../lib/pixelfx/fx/fire/torch.js';
import * as fireworkRocket from '../../../lib/pixelfx/fx/explosions/firework-rocket.js';
import * as confetti from '../../../lib/pixelfx/fx/ui/confetti.js';
import * as exclamation from '../../../lib/pixelfx/fx/ui/exclamation.js';
// Hand-drawn signature moves (this repo): one per canon technique the stock effects cannot show.
import * as crescentWave from '../../../lib/pixelfx/fx/signature/crescent-wave.js';
import * as kiBeam from '../../../lib/pixelfx/fx/signature/ki-beam.js';
import * as kiSphere from '../../../lib/pixelfx/fx/signature/ki-sphere.js';
import * as dragonCoil from '../../../lib/pixelfx/fx/signature/dragon-coil.js';
import * as spiralOrb from '../../../lib/pixelfx/fx/signature/spiral-orb.js';
import * as giantSpirit from '../../../lib/pixelfx/fx/signature/giant-spirit.js';
import * as domainDome from '../../../lib/pixelfx/fx/signature/domain-dome.js';
import * as shadowLegion from '../../../lib/pixelfx/fx/signature/shadow-legion.js';
import * as fistRush from '../../../lib/pixelfx/fx/signature/fist-rush.js';
import * as giantFist from '../../../lib/pixelfx/fx/signature/giant-fist.js';
import * as spearStreak from '../../../lib/pixelfx/fx/signature/spear-streak.js';
import * as slashBarrage from '../../../lib/pixelfx/fx/signature/slash-barrage.js';
import * as susanoo from '../../../lib/pixelfx/fx/signature/susanoo.js';
import * as titan from '../../../lib/pixelfx/fx/signature/titan.js';
import * as gearFist from '../../../lib/pixelfx/fx/signature/gear-fist.js';
import * as oniGiri from '../../../lib/pixelfx/fx/signature/oni-giri.js';
import * as poundCannon from '../../../lib/pixelfx/fx/signature/pound-cannon.js';
import * as asuraDemon from '../../../lib/pixelfx/fx/signature/asura-demon.js';
import * as hinokamiDance from '../../../lib/pixelfx/fx/signature/hinokami-dance.js';
import * as sunHaloDragon from '../../../lib/pixelfx/fx/signature/sun-halo-dragon.js';
import * as thirteenthForm from '../../../lib/pixelfx/fx/signature/thirteenth-form.js';
import * as hollowPurple from '../../../lib/pixelfx/fx/signature/hollow-purple.js';
import * as lapseBlue from '../../../lib/pixelfx/fx/signature/lapse-blue.js';
import * as unlimitedVoid from '../../../lib/pixelfx/fx/signature/unlimited-void.js';
import * as seriousPunch from '../../../lib/pixelfx/fx/signature/serious-punch.js';
import * as diableJambe from '../../../lib/pixelfx/fx/signature/diable-jambe.js';
import * as fireFist from '../../../lib/pixelfx/fx/signature/fire-fist.js';
import * as dragonSlayer from '../../../lib/pixelfx/fx/signature/dragon-slayer.js';
import * as moonBlades from '../../../lib/pixelfx/fx/signature/moon-blades.js';
import * as cruelSun from '../../../lib/pixelfx/fx/signature/cruel-sun.js';
import * as windScars from '../../../lib/pixelfx/fx/signature/wind-scars.js';
import * as thunderclapFlash from '../../../lib/pixelfx/fx/signature/thunderclap-flash.js';
import * as odmSpin from '../../../lib/pixelfx/fx/signature/odm-spin.js';
import * as flyingRaijin from '../../../lib/pixelfx/fx/signature/flying-raijin.js';
import * as theWorld from '../../../lib/pixelfx/fx/signature/the-world.js';
import * as bungeeGum from '../../../lib/pixelfx/fx/signature/bungee-gum.js';
import * as godspeed from '../../../lib/pixelfx/fx/signature/godspeed.js';
import * as jajanken from '../../../lib/pixelfx/fx/signature/jajanken.js';
import * as transmutation from '../../../lib/pixelfx/fx/signature/transmutation.js';
import * as moonTiara from '../../../lib/pixelfx/fx/signature/moon-tiara.js';
import * as halfColdHalfHot from '../../../lib/pixelfx/fx/signature/half-cold-half-hot.js';
import * as detroitSmash from '../../../lib/pixelfx/fx/signature/detroit-smash.js';
import * as howitzerImpact from '../../../lib/pixelfx/fx/signature/howitzer-impact.js';
import * as predator from '../../../lib/pixelfx/fx/signature/predator.js';
import * as returnByDeath from '../../../lib/pixelfx/fx/signature/return-by-death.js';
import * as atomic from '../../../lib/pixelfx/fx/signature/atomic.js';
import * as deepForest from '../../../lib/pixelfx/fx/signature/deep-forest.js';
import * as plumBlossom from '../../../lib/pixelfx/fx/signature/plum-blossom.js';
import * as chainJudgment from '../../../lib/pixelfx/fx/signature/chain-judgment.js';
import * as snapFlame from '../../../lib/pixelfx/fx/signature/snap-flame.js';
import * as guanyin from '../../../lib/pixelfx/fx/signature/guanyin.js';
import * as kamehameha from '../../../lib/pixelfx/fx/signature/kamehameha.js';
import * as finalFlash from '../../../lib/pixelfx/fx/signature/final-flash.js';
import * as pegasusMeteor from '../../../lib/pixelfx/fx/signature/pegasus-meteor.js';
import * as rozanDragon from '../../../lib/pixelfx/fx/signature/rozan-dragon.js';
import * as phoenixWings from '../../../lib/pixelfx/fx/signature/phoenix-wings.js';
import * as gomuGatling from '../../../lib/pixelfx/fx/signature/gomu-gatling.js';
import * as getsuga from '../../../lib/pixelfx/fx/signature/getsuga.js';
import * as mirrorShatter from '../../../lib/pixelfx/fx/signature/mirror-shatter.js';
import * as shunko from '../../../lib/pixelfx/fx/signature/shunko.js';
import * as zarakiCleave from '../../../lib/pixelfx/fx/signature/zaraki-cleave.js';
import * as soulResonance from '../../../lib/pixelfx/fx/signature/soul-resonance.js';
import * as rasengan from '../../../lib/pixelfx/fx/signature/rasengan.js';
import * as kirin from '../../../lib/pixelfx/fx/signature/kirin.js';
import * as kamui from '../../../lib/pixelfx/fx/signature/kamui.js';
import * as gatsuga from '../../../lib/pixelfx/fx/signature/gatsuga.js';
import * as inkBeasts from '../../../lib/pixelfx/fx/signature/ink-beasts.js';
import * as kikaichu from '../../../lib/pixelfx/fx/signature/kikaichu.js';
import * as deadCalm from '../../../lib/pixelfx/fx/signature/dead-calm.js';
import * as flameTiger from '../../../lib/pixelfx/fx/signature/flame-tiger.js';
import * as soundScore from '../../../lib/pixelfx/fx/signature/sound-score.js';
import * as mistMoon from '../../../lib/pixelfx/fx/signature/mist-moon.js';
import * as butterflySting from '../../../lib/pixelfx/fx/signature/butterfly-sting.js';
import * as loveWhip from '../../../lib/pixelfx/fx/signature/love-whip.js';
import * as meteorRain from '../../../lib/pixelfx/fx/signature/meteor-rain.js';
import * as flowingWaterFist from '../../../lib/pixelfx/fx/signature/flowing-water-fist.js';
import * as psychicCrush from '../../../lib/pixelfx/fx/signature/psychic-crush.js';
import * as quinqueScythe from '../../../lib/pixelfx/fx/signature/quinque-scythe.js';
import * as thornNeedles from '../../../lib/pixelfx/fx/signature/thorn-needles.js';
import * as chainsawRev from '../../../lib/pixelfx/fx/signature/chainsaw-rev.js';
import * as bombKiss from '../../../lib/pixelfx/fx/signature/bomb-kiss.js';
import * as dismantle from '../../../lib/pixelfx/fx/signature/dismantle.js';
import * as divineDogs from '../../../lib/pixelfx/fx/signature/divine-dogs.js';
import * as windTunnel from '../../../lib/pixelfx/fx/signature/wind-tunnel.js';
import * as blueFlames from '../../../lib/pixelfx/fx/signature/blue-flames.js';
import * as starburstStream from '../../../lib/pixelfx/fx/signature/starburst-stream.js';
import * as flashingPenetrator from '../../../lib/pixelfx/fx/signature/flashing-penetrator.js';
import * as titanHardening from '../../../lib/pixelfx/fx/signature/titan-hardening.js';
import * as shieldPrison from '../../../lib/pixelfx/fx/signature/shield-prison.js';
import * as argonaut from '../../../lib/pixelfx/fx/signature/argonaut.js';
import * as fireDragonRoar from '../../../lib/pixelfx/fx/signature/fire-dragon-roar.js';
import * as antiMagicSlash from '../../../lib/pixelfx/fx/signature/anti-magic-slash.js';
import * as spiritDive from '../../../lib/pixelfx/fx/signature/spirit-dive.js';
import * as dimensionSlash from '../../../lib/pixelfx/fx/signature/dimension-slash.js';
import * as seaDragon from '../../../lib/pixelfx/fx/signature/sea-dragon.js';
import * as triElement from '../../../lib/pixelfx/fx/signature/tri-element.js';
import * as northernFrost from '../../../lib/pixelfx/fx/signature/northern-frost.js';
import * as nanoCircuit from '../../../lib/pixelfx/fx/signature/nano-circuit.js';
import * as gigaDrill from '../../../lib/pixelfx/fx/signature/giga-drill.js';
import * as alkahestLotus from '../../../lib/pixelfx/fx/signature/alkahest-lotus.js';
import * as stoneRevival from '../../../lib/pixelfx/fx/signature/stone-revival.js';
import * as blueprintBuild from '../../../lib/pixelfx/fx/signature/blueprint-build.js';
import * as capsulePoof from '../../../lib/pixelfx/fx/signature/capsule-poof.js';
import * as netrunnerHack from '../../../lib/pixelfx/fx/signature/netrunner-hack.js';
import * as dempseyRoll from '../../../lib/pixelfx/fx/signature/dempsey-roll.js';
import * as hokutoHundred from '../../../lib/pixelfx/fx/signature/hokuto-hundred.js';
import * as berserkerAxe from '../../../lib/pixelfx/fx/signature/berserker-axe.js';
import * as concertWave from '../../../lib/pixelfx/fx/signature/concert-wave.js';
import * as kineticQuake from '../../../lib/pixelfx/fx/signature/kinetic-quake.js';
import * as shadowArmy from '../../../lib/pixelfx/fx/signature/shadow-army.js';
import * as igrisBlood from '../../../lib/pixelfx/fx/signature/igris-blood.js';
import * as batFrenzy from '../../../lib/pixelfx/fx/signature/bat-frenzy.js';
import * as slayerWave from '../../../lib/pixelfx/fx/signature/slayer-wave.js';
import * as iceLanceRain from '../../../lib/pixelfx/fx/signature/ice-lance-rain.js';
import * as thunderSpear from '../../../lib/pixelfx/fx/signature/thunder-spear.js';
import * as gaeBolg from '../../../lib/pixelfx/fx/signature/gae-bolg.js';
import * as meteorSpear from '../../../lib/pixelfx/fx/signature/meteor-spear.js';
import * as domainShrineCut from '../../../lib/pixelfx/fx/signature/domain-shrine-cut.js';
import * as shadowLegionRise from '../../../lib/pixelfx/fx/signature/shadow-legion-rise.js';
import * as plumVortexQi from '../../../lib/pixelfx/fx/signature/plum-vortex-qi.js';
import * as fourthWallShatter from '../../../lib/pixelfx/fx/signature/fourth-wall-shatter.js';
import * as shinsuThornBeam from '../../../lib/pixelfx/fx/signature/shinsu-thorn-beam.js';
import * as timeStopRoller from '../../../lib/pixelfx/fx/signature/time-stop-roller.js';
import * as fugaArrow from '../../../lib/pixelfx/fx/signature/fuga-arrow.js';
import * as malevolentShrine from '../../../lib/pixelfx/fx/signature/malevolent-shrine.js';
import * as blueFlameCross from '../../../lib/pixelfx/fx/signature/blue-flame-cross.js';
import * as snapInferno from '../../../lib/pixelfx/fx/signature/snap-inferno.js';
import * as phoenixRebirth from '../../../lib/pixelfx/fx/signature/phoenix-rebirth.js';
import * as blackFlameInk from '../../../lib/pixelfx/fx/signature/black-flame-ink.js';
import * as circleInversion from '../../../lib/pixelfx/fx/signature/circle-inversion.js';
import * as rasenshuriken from '../../../lib/pixelfx/fx/signature/rasenshuriken.js';
import * as indraArrow from '../../../lib/pixelfx/fx/signature/indra-arrow.js';
import * as thousandHands from '../../../lib/pixelfx/fx/signature/thousand-hands.js';
import * as mahoraga from '../../../lib/pixelfx/fx/signature/mahoraga.js';
import * as silverCrystal from '../../../lib/pixelfx/fx/signature/silver-crystal.js';
import * as mugetsu from '../../../lib/pixelfx/fx/signature/mugetsu.js';
import * as bajrangGun from '../../../lib/pixelfx/fx/signature/bajrang-gun.js';
import * as entei from '../../../lib/pixelfx/fx/signature/entei.js';
import * as snowPlum from '../../../lib/pixelfx/fx/signature/snow-plum.js';
import * as mothersRosario from '../../../lib/pixelfx/fx/signature/mothers-rosario.js';
import * as rumbling from '../../../lib/pixelfx/fx/signature/rumbling.js';
import * as controlChains from '../../../lib/pixelfx/fx/signature/control-chains.js';
import * as starlightIdol from '../../../lib/pixelfx/fx/signature/starlight-idol.js';
import * as memoryLetter from '../../../lib/pixelfx/fx/signature/memory-letter.js';
import * as cosplayPrism from '../../../lib/pixelfx/fx/signature/cosplay-prism.js';
import * as quantumClock from '../../../lib/pixelfx/fx/signature/quantum-clock.js';
import * as moonlightArrow from '../../../lib/pixelfx/fx/signature/moonlight-arrow.js';
import * as elixirBloom from '../../../lib/pixelfx/fx/signature/elixir-bloom.js';
import * as musouSlash from '../../../lib/pixelfx/fx/signature/musou-slash.js';
import * as operaDeluge from '../../../lib/pixelfx/fx/signature/opera-deluge.js';
import * as stellarThunder from '../../../lib/pixelfx/fx/signature/stellar-thunder.js';
import * as zoltraakRay from '../../../lib/pixelfx/fx/signature/zoltraak-ray.js';
import * as oniFlail from '../../../lib/pixelfx/fx/signature/oni-flail.js';
import * as excaliburBeam from '../../../lib/pixelfx/fx/signature/excalibur-beam.js';
import * as explodingBlood from '../../../lib/pixelfx/fx/signature/exploding-blood.js';
import * as streliziaLance from '../../../lib/pixelfx/fx/signature/strelizia-lance.js';
import * as megaExplosion from '../../../lib/pixelfx/fx/signature/mega-explosion.js';
import * as icicleCathedral from '../../../lib/pixelfx/fx/signature/icicle-cathedral.js';
import * as mahapadmaFreeze from '../../../lib/pixelfx/fx/signature/mahapadma-freeze.js';
import * as hakkaTogame from '../../../lib/pixelfx/fx/signature/hakka-togame.js';
import * as thunderBagua from '../../../lib/pixelfx/fx/signature/thunder-bagua.js';
import * as gideonQuake from '../../../lib/pixelfx/fx/signature/gideon-quake.js';
import * as byakugoImpact from '../../../lib/pixelfx/fx/signature/byakugo-impact.js';
import * as meroBeam from '../../../lib/pixelfx/fx/signature/mero-beam.js';
import * as ginnungagapWall from '../../../lib/pixelfx/fx/signature/ginnungagap-wall.js';
import * as quantumParadox from '../../../lib/pixelfx/fx/signature/quantum-paradox.js';
import * as chronoShield from '../../../lib/pixelfx/fx/signature/chrono-shield.js';
import * as roseArrow from '../../../lib/pixelfx/fx/signature/rose-arrow.js';
import * as zeusTempest from '../../../lib/pixelfx/fx/signature/zeus-tempest.js';
import * as sacredDeluge from '../../../lib/pixelfx/fx/signature/sacred-deluge.js';
import * as cumulonimbusCast from '../../../lib/pixelfx/fx/signature/cumulonimbus-cast.js';
import * as virtuousSlash from '../../../lib/pixelfx/fx/signature/virtuous-slash.js';
import * as destructoDisc from '../../../lib/pixelfx/fx/signature/destructo-disc.js';
import * as hecateSnipe from '../../../lib/pixelfx/fx/signature/hecate-snipe.js';
import * as cienFleur from '../../../lib/pixelfx/fx/signature/cien-fleur.js';
import * as cherryClash from '../../../lib/pixelfx/fx/signature/cherry-clash.js';
import * as peonySlash from '../../../lib/pixelfx/fx/signature/peony-slash.js';
import * as soulTrackVolley from '../../../lib/pixelfx/fx/signature/soul-track-volley.js';
import * as clowStarCircle from '../../../lib/pixelfx/fx/signature/clow-star-circle.js';
import * as uranoMetria from '../../../lib/pixelfx/fx/signature/urano-metria.js';
import * as jewelZelretch from '../../../lib/pixelfx/fx/signature/jewel-zelretch.js';
import * as moeTriBeam from '../../../lib/pixelfx/fx/signature/moe-tri-beam.js';
import * as swordWaltz from '../../../lib/pixelfx/fx/signature/sword-waltz.js';
import * as twinLionFists from '../../../lib/pixelfx/fx/signature/twin-lion-fists.js';
import * as totMusica from '../../../lib/pixelfx/fx/signature/tot-musica.js';
import * as heavensWheel from '../../../lib/pixelfx/fx/signature/heavens-wheel.js';
import * as lycorisFlash from '../../../lib/pixelfx/fx/signature/lycoris-flash.js';
import * as coinRailgun from '../../../lib/pixelfx/fx/signature/coin-railgun.js';
import * as crimsonScarfSpin from '../../../lib/pixelfx/fx/signature/crimson-scarf-spin.js';
import * as splitSoulCut from '../../../lib/pixelfx/fx/signature/split-soul-cut.js';
import * as bloodCarnage from '../../../lib/pixelfx/fx/signature/blood-carnage.js';
import * as heroes from '../../../lib/pixelfx/fx/signature/heroes/index.js';
import { iAmAtomic } from '../../../lib/pixelfx/fx/signature/heroes/std-b6.js';
import * as heroines from '../../../lib/pixelfx/fx/signature/heroines/index.js';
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
  bat, butterfly, ghost, snake, hologram, snow,
  bird, eyeball, fishSchool, flyingSkull, frog, jellyfish, slime, wisp,
  blinds, burnAway, crtOff, diamondWipe, glitchWipe, iris, pixelDissolve, shatterWipe, slashWipe, starIris,
  clouds, fireflies, rain,
  drip, fountain, rainSplash, ripples, waterfall,
  bulletTracer, flare, muzzlePistol, muzzleShotgun, muzzleSmg,
  powerStar, crystalShard, lootBeam, potion, xpOrb, coinSpin,
  bleeding, burning, charmed, confused, cursed, frozen, haste, petrified, poisoned, rage, sleep, slowed, stunned,
  blessing, divineShield, halo, heal, resurrection,
  chargeUp, electrified, thunderclap,
  blinkIn, blinkOut,
  curse, lifeSteal,
  freeze, hitFlash, shieldBlock, toxicPuddle,
  glitch, jetpack, scanner, teleporterPad, warpIn, warpOut,
  disintegrate, dissolveBurn, respawnBeam, shatterDeath, soulRise,
  brazier, torch,
  fireworkRocket, confetti, exclamation,
  crescentWave, kiBeam, kiSphere, dragonCoil, spiralOrb, giantSpirit, domainDome, shadowLegion, fistRush, giantFist, spearStreak, slashBarrage,
  susanoo, titan, gearFist,
  oniGiri, poundCannon, asuraDemon, hinokamiDance, sunHaloDragon, thirteenthForm, hollowPurple, lapseBlue, unlimitedVoid,
  seriousPunch, diableJambe, fireFist, dragonSlayer, moonBlades, cruelSun, windScars, thunderclapFlash, odmSpin, flyingRaijin, theWorld, bungeeGum, godspeed, jajanken, transmutation, moonTiara, halfColdHalfHot, detroitSmash, howitzerImpact, predator, returnByDeath, atomic, deepForest, plumBlossom, chainJudgment, snapFlame, guanyin,
  kamehameha, finalFlash, pegasusMeteor, rozanDragon, phoenixWings, gomuGatling, getsuga, mirrorShatter, shunko, zarakiCleave, soulResonance, rasengan, kirin, kamui, gatsuga, inkBeasts, kikaichu, deadCalm, flameTiger, soundScore, mistMoon, butterflySting, loveWhip, meteorRain, flowingWaterFist, psychicCrush, quinqueScythe, thornNeedles, chainsawRev, bombKiss, dismantle, divineDogs, windTunnel, blueFlames, starburstStream, flashingPenetrator, titanHardening, shieldPrison, argonaut, fireDragonRoar, antiMagicSlash, spiritDive, dimensionSlash, seaDragon, triElement, northernFrost, nanoCircuit, gigaDrill, alkahestLotus, stoneRevival, blueprintBuild, capsulePoof, netrunnerHack, dempseyRoll, hokutoHundred, berserkerAxe, concertWave, kineticQuake, shadowArmy, igrisBlood, batFrenzy, slayerWave, iceLanceRain, thunderSpear, gaeBolg, meteorSpear,
  domainShrineCut, shadowLegionRise, plumVortexQi, fourthWallShatter, shinsuThornBeam, timeStopRoller,
  fugaArrow, malevolentShrine, iAmAtomic, blueFlameCross, snapInferno, phoenixRebirth, blackFlameInk, circleInversion,
  rasenshuriken, indraArrow, thousandHands, mahoraga, silverCrystal, mugetsu, bajrangGun, entei, snowPlum, mothersRosario, rumbling,
  controlChains, starlightIdol, memoryLetter, cosplayPrism, quantumClock, moonlightArrow, elixirBloom, musouSlash,
  operaDeluge, stellarThunder, zoltraakRay, oniFlail, excaliburBeam, explodingBlood, streliziaLance, megaExplosion,
  icicleCathedral,
  mahapadmaFreeze,
  hakkaTogame,
  thunderBagua,
  gideonQuake,
  byakugoImpact,
  meroBeam,
  ginnungagapWall,
  quantumParadox,
  chronoShield,
  roseArrow,
  zeusTempest,
  sacredDeluge,
  cumulonimbusCast,
  virtuousSlash,
  destructoDisc,
  hecateSnipe,
  cienFleur,
  cherryClash,
  peonySlash,
  soulTrackVolley,
  clowStarCircle,
  uranoMetria,
  jewelZelretch,
  moeTriBeam,
  swordWaltz,
  twinLionFists,
  totMusica,
  heavensWheel,
  lycorisFlash,
  coinRailgun,
  crimsonScarfSpin,
  splitSoulCut,
  bloodCarnage,
  // One payoff per star and one personal mark for each of the 50 heroines.
  ...heroines,
  // A mark, a strike and the higher stars' payoffs for each of the first 100 heroes.
  ...heroes,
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

/** Each boss's own gather, blow and ultimate. */
export const BOSS_FX: Record<BossArchetypeId, { charge: Mod; hit: Mod; ulti: Mod }> = {
  spectral_lich: { charge: implosion, hit: hitSpark, ulti: graspingHands },
  magma_demon: { charge: implosion, hit: bluntHit, ulti: meteor },
  crimson_juggernaut: { charge: quake, hit: bluntHit, ulti: groundSlam },
  shadow_monarch: { charge: shadowTendrils, hit: hitSpark, ulti: darkExplosion },
  curse_king: { charge: hexSigil, hit: hitSpark, ulti: graspingHands },
  six_eyed_swordsman: { charge: implosion, hit: hitSpark, ulti: iceShatter },
  ant_emperor: { charge: quake, hit: bluntHit, ulti: acidSplash },
  storm_dragon: { charge: implosion, hit: zapHit, ulti: lightningStrike },
};

/**
 * Effects that repaint the whole body (ice, stone, a glitching copy, a body that burns away). They only know the boss
 * standing, and whoever plays them is striking it: a standing boss hung in the air over the one being knocked down.
 * On the boss, a blow of the same element lands instead.
 */
export const STRUCK_BY: Readonly<Partial<Record<keyof typeof PFX, keyof typeof PFX>>> = {
  frozen: 'iceShatter', freeze: 'iceShatter', poisoned: 'acidSplash', petrified: 'boulder', glitch: 'empBlast', warpIn: 'manaBurst',
  respawnBeam: 'manaBurst', dissolveBurn: 'snapFlame', disintegrate: 'implosion', shatterDeath: 'critHit', soulRise: 'necroSkulls',
  cursed: 'hexSigil', rage: 'shadowFlames',
};
