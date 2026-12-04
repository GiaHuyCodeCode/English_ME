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
import type { BossArchetypeId } from './boss-stages';
import type { HeroSkillId, TechniqueFx } from './combat-engine';

export const PFX = {
  hitSpark, critHit, bluntHit, impactFrame, groundSlam, swordSlash, doubleSlash, spinSlash, zapHit, lightningStrike,
  implosion, plasmaExplosion, dirtExplosion, fireworkBurst, smallExplosion, manaBurst, magicCircle, holyPillar, smite,
  darkExplosion, graspingHands, shadowTendrils, hexSigil, icicleFall, snowflakeBurst, iceShatter, flamePillar, meteor,
  splash, waveCrash, tornado, earthSpike, sporeBurst, acidSplash, quake, poof,
};
type Mod = (typeof PFX)[keyof typeof PFX];
export type PixelFxModule = Mod;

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

/** Each boss's own gather, blow, ultimate and defeat. */
export const BOSS_FX: Record<BossArchetypeId, { charge: Mod; hit: Mod; ulti: Mod; death: Mod }> = {
  spectral_lich: { charge: implosion, hit: hitSpark, ulti: graspingHands, death: poof },
  magma_demon: { charge: implosion, hit: bluntHit, ulti: meteor, death: smallExplosion },
  crimson_juggernaut: { charge: quake, hit: bluntHit, ulti: groundSlam, death: dirtExplosion },
  shadow_monarch: { charge: shadowTendrils, hit: hitSpark, ulti: darkExplosion, death: poof },
  curse_king: { charge: hexSigil, hit: hitSpark, ulti: graspingHands, death: darkExplosion },
  six_eyed_swordsman: { charge: implosion, hit: hitSpark, ulti: iceShatter, death: snowflakeBurst },
  ant_emperor: { charge: quake, hit: bluntHit, ulti: acidSplash, death: sporeBurst },
  storm_dragon: { charge: implosion, hit: zapHit, ulti: lightningStrike, death: plasmaExplosion },
};
