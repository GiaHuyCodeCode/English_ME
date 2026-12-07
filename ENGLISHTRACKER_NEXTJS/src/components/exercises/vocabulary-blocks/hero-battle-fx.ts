import type { PixelFxModule } from './pixel-fx-catalog';
import { PFX } from './pixel-fx-catalog';
import type { TechniqueFx } from './combat-engine';

/** Pixel effects for the old technique families: the fallback for warriors without an identity (previews). */
export const HERO_TECHNIQUE_FX: Record<TechniqueFx, readonly [PixelFxModule, PixelFxModule?]> = {
  tide: [PFX.splash, PFX.waveCrash], bubble: [PFX.hitSpark, PFX.splash], gale: [PFX.swordSlash, PFX.tornado],
  fang: [PFX.doubleSlash, PFX.critHit], shadow: [PFX.hitSpark, PFX.darkExplosion], crescent: [PFX.swordSlash, PFX.doubleSlash],
  flame: [PFX.hitSpark, PFX.flamePillar], stone: [PFX.bluntHit, PFX.groundSlam], shock: [PFX.bluntHit, PFX.groundSlam],
  frost: [PFX.hitSpark, PFX.iceShatter], prism: [PFX.zapHit, PFX.plasmaExplosion], radiant: [PFX.hitSpark, PFX.holyPillar],
  leaf: [PFX.hitSpark, PFX.sporeBurst], bolt: [PFX.zapHit, PFX.lightningStrike], void: [PFX.hitSpark, PFX.implosion],
  feather: [PFX.swordSlash, PFX.tornado], smoke: [PFX.poof, PFX.darkExplosion], chakra: [PFX.manaBurst, PFX.waveCrash],
  rune: [PFX.hitSpark, PFX.magicCircle], sparkle: [PFX.hitSpark, PFX.fireworkBurst], soul: [PFX.hitSpark, PFX.graspingHands],
  gold: [PFX.hitSpark, PFX.smite], petal: [PFX.swordSlash, PFX.snowflakeBurst], card: [PFX.doubleSlash, PFX.magicCircle],
  chain: [PFX.bluntHit, PFX.graspingHands], howl: [PFX.swordSlash, PFX.tornado], laser: [PFX.zapHit, PFX.plasmaExplosion],
  note: [PFX.hitSpark, PFX.fireworkBurst], ink: [PFX.hitSpark, PFX.shadowTendrils], scale: [PFX.bluntHit, PFX.quake],
  clock: [PFX.hitSpark, PFX.magicCircle], inferno: [PFX.hitSpark, PFX.meteor], blood: [PFX.critHit, PFX.acidSplash],
  vine: [PFX.hitSpark, PFX.earthSpike], steam: [PFX.splash, PFX.flamePillar], page: [PFX.doubleSlash, PFX.magicCircle],
  spirit: [PFX.hitSpark, PFX.graspingHands], static: [PFX.zapHit, PFX.lightningStrike], mortar: [PFX.bluntHit, PFX.groundSlam],
  chitin: [PFX.bluntHit, PFX.acidSplash], dream: [PFX.hitSpark, PFX.iceShatter], saw: [PFX.spinSlash, PFX.smallExplosion],
  impact: [PFX.bluntHit, PFX.critHit], wildfire: [PFX.hitSpark, PFX.flamePillar], circuit: [PFX.zapHit, PFX.plasmaExplosion],
  hunt: [PFX.doubleSlash, PFX.hexSigil], harvest: [PFX.hitSpark, PFX.sporeBurst],
};
