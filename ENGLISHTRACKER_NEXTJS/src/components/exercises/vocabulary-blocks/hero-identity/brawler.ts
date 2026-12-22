// Quyền Vương — Hajime no Ippo, Hokuto no Ken, Hunter x Hunter, Vinland Saga. Bare strength, read blow by blow.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const BRAWLER: Record<string, HeroIdentityData> = {
  boxer_ghost: {
    school: 'brawler',
    source: { work: 'Hajime no Ippo', character: 'Makunouchi Ippo' },
    techniques: [
      t('rushJab', 'GAZELLE PUNCH!', c('dempseyRoll')),
      t('thrust', 'LIVER BLOW!', c('fistRush', { fit: 0.5 }), c('stunned', { at: 'boss', actorProxy: 'boss', palette: 'dust', fit: 0.55 })),
      t('roundKick', 'PEEK-A-BOO WEAVE!', c('haste', { at: 'hero', actorProxy: 'hero', fit: 0.5 }), c('critHit')),
      t('uppercut', 'SMASH!', c('meleeUppercut'), c('groundSlam', { palette: 'dust' })),
      t('aerialRave', 'DEMPSEY ROLL!', c('dempseyRoll', { fit: 0.55 })),
      t('heelDrop', 'DEMPSEY ROLL FINISH!', c('quake'), c('bigExplosion', { fit: 0.45 })),
    ],
    finisher: fin('DEMPSEY ROLL: KNOCKOUT!', c('haste', { at: 'hero', actorProxy: 'hero', fit: 0.6 }), c('dempseyRoll', { fit: 0.75 })),
    ulti: ult('NEW DEMPSEY ROLL'),
  },
  murim_log: {
    school: 'brawler',
    source: { work: 'Hokuto no Ken', character: 'Kenshiro' },
    techniques: [
      t('thrust', 'HOKUTO HYAKURETSU KEN!', c('hokutoHundred', { layer: 'back', at: 'screen', fit: 0.55 }), c('ricochet')),
      t('phantomDash', 'MUSO TENSEI!', c('powerStar', { at: 'mid' })),
      t('spinSlash', 'HOKUTO SHICHISEI!', c('hitFlash', { at: 'boss', actorProxy: 'boss' })),
      t('uppercut', 'HOKUTO JUHA SAN!', c('soulDrain')),
      t('aerialRave', 'HOKUTO UJO MOSHO KEN!', c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.55 })),
      t('heelDrop', 'OMAE WA MOU SHINDEIRU!', c('disintegrate', { at: 'boss', actorProxy: 'boss', fit: 0.6 })),
    ],
    finisher: fin('ATATATATA!', c('implosion'), c('disintegrate', { at: 'boss', actorProxy: 'boss', fit: 0.7 })),
    ulti: ult('HOKUTO UJO HAGAN KEN'),
  },
  iron_monk: {
    school: 'brawler',
    source: { work: 'Hunter x Hunter', character: 'Isaac Netero' },
    techniques: [
      t('giantPalm', 'HUNDRED-TYPE GUANYIN BODHISATTVA!', c('guanyin', { at: 'hero', actorProxy: 'hero', fit: 0.6 }), c('smite')),
      t('rushJab', 'FIRST HAND!', c('bluntHit')),
      t('roundKick', 'THREE-HUNDRED-THIRD HAND!', c('heavyLanding')),
      t('uppercut', 'NINETY-NINTH HAND!', c('divineShield', { at: 'hero', actorProxy: 'hero', fit: 0.55 })),
      t('slashDown', 'GRATITUDE PRAYER!', c('godRays', { layer: 'back', at: 'screen', fit: 0.6 })),
      t('heelDrop', 'TOP-DOWN HAND!', c('hammerSmash')),
    ],
    finisher: fin('ZERO HAND!', c('godRays', { layer: 'back', at: 'screen', fit: 0.7 }), c('sunburst')),
    ulti: ult('HUNDRED-TYPE GUANYIN: ZERO HAND'),
  },
  barbarian_survivor: {
    school: 'brawler',
    source: { work: 'Vinland Saga', character: 'Thorkell' },
    techniques: [
      t('slashDown', 'TWIN AXE CLEAVE!', c('berserkerAxe', { at: 'hero', actorProxy: 'hero', fit: 0.55 }), c('spearSweep')),
      t('quakeStomp', 'BERSERK CHARGE!', c('quake')),
      t('spinSlash', 'AXE WHIRLWIND!', c('scytheReap')),
      t('uppercut', 'BRIDGE BREAKER!', c('hammerSmash')),
      t('aerialRave', 'LOG THROW!', c('boulder', { at: 'hero', motion: 'arc' })),
      t('diveSlam', 'THORKELL SMASH!', c('dirtExplosion', { fit: 0.5 })),
    ],
    finisher: fin('VALHALLA CHARGE!', c('heavyCleave'), c('groundSlam')),
    ulti: ult('BATTLE OF LONDON BRIDGE'),
  },
};
