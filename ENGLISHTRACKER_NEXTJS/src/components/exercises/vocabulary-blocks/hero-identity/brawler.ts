// Quyền Vương — Hajime no Ippo, Hokuto no Ken, Hunter x Hunter, Vinland Saga. Bare strength, read blow by blow.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const BRAWLER: Record<string, HeroIdentityData> = {
  boxer_ghost: {
    school: 'brawler',
    source: { work: 'Hajime no Ippo', character: 'Makunouchi Ippo' },
    techniques: [
      t('rushJab', 'GAZELLE PUNCH!', c('dempseyRoll', { palette: 'blood' })),
      t('thrust', 'LIVER BLOW!', c('fistRush', { at: 'hero', palette: 'blood', fit: 0.5 }), c('stunned', { at: 'boss', actorProxy: 'boss', palette: 'dust', fit: 0.55 })),
      t('roundKick', 'PEEK-A-BOO WEAVE!', c('haste', { at: 'hero', actorProxy: 'hero', palette: 'dust', fit: 0.5 }), c('critHit', { palette: 'blood' })),
      t('uppercut', 'SMASH!', c('meleeUppercut', { palette: 'blood' }), c('groundSlam', { palette: 'dust' })),
      t('aerialRave', 'DEMPSEY ROLL!', c('dempseyRoll', { palette: 'dust', fit: 0.55 })),
      t('heelDrop', 'DEMPSEY ROLL FINISH!', c('quake', { palette: 'blood' }), c('bigExplosion', { fit: 0.45, palette: 'dust' })),
    ],
    finisher: fin('DEMPSEY ROLL: KNOCKOUT!', c('haste', { at: 'hero', actorProxy: 'hero', palette: 'dust', fit: 0.6 }), c('dempseyRoll', { palette: 'blood', fit: 0.75 })),
    ulti: ult('NEW DEMPSEY ROLL'),
  },
  murim_log: {
    school: 'brawler',
    source: { work: 'Hokuto no Ken', character: 'Kenshiro' },
    techniques: [
      t('thrust', 'HOKUTO HYAKURETSU KEN!', c('hokutoHundred', { layer: 'back', at: 'screen', palette: 'electric', fit: 0.55 }), c('ricochet', { palette: 'blood' })),
      t('phantomDash', 'MUSO TENSEI!', c('powerStar', { at: 'mid', palette: 'electric' })),
      t('spinSlash', 'HOKUTO SHICHISEI!', c('hitFlash', { at: 'boss', actorProxy: 'boss', palette: 'blood' })),
      t('uppercut', 'HOKUTO JUHA SAN!', c('soulDrain', { palette: 'blood' })),
      t('aerialRave', 'HOKUTO UJO MOSHO KEN!', c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.55 })),
      t('heelDrop', 'OMAE WA MOU SHINDEIRU!', c('disintegrate', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.6 })),
    ],
    finisher: fin('ATATATATA!', c('implosion', { palette: 'blood' }), c('disintegrate', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.7 })),
    ulti: ult('HOKUTO UJO HAGAN KEN'),
  },
  iron_monk: {
    school: 'brawler',
    source: { work: 'Hunter x Hunter', character: 'Isaac Netero' },
    techniques: [
      t('giantPalm', 'HUNDRED-TYPE GUANYIN BODHISATTVA!', c('guanyin', { at: 'hero', actorProxy: 'hero', palette: 'gold', fit: 0.6 }), c('smite', { palette: 'gold' })),
      t('rushJab', 'FIRST HAND!', c('bluntHit', { palette: 'gold' })),
      t('roundKick', 'THREE-HUNDRED-THIRD HAND!', c('heavyLanding', { palette: 'holy' })),
      t('uppercut', 'NINETY-NINTH HAND!', c('divineShield', { at: 'hero', actorProxy: 'hero', palette: 'gold', fit: 0.55 })),
      t('slashDown', 'GRATITUDE PRAYER!', c('godRays', { layer: 'back', at: 'screen', palette: 'gold', fit: 0.6 })),
      t('heelDrop', 'TOP-DOWN HAND!', c('hammerSmash', { palette: 'gold' })),
    ],
    finisher: fin('ZERO HAND!', c('godRays', { layer: 'back', at: 'screen', palette: 'gold', fit: 0.7 }), c('sunburst', { palette: 'holy' })),
    ulti: ult('HUNDRED-TYPE GUANYIN: ZERO HAND'),
  },
  barbarian_survivor: {
    school: 'brawler',
    source: { work: 'Vinland Saga', character: 'Thorkell' },
    techniques: [
      t('slashDown', 'TWIN AXE CLEAVE!', c('berserkerAxe', { at: 'hero', actorProxy: 'hero', palette: 'blood', fit: 0.55 }), c('spearSweep', { palette: 'wood' })),
      t('quakeStomp', 'BERSERK CHARGE!', c('quake', { palette: 'earth' })),
      t('spinSlash', 'AXE WHIRLWIND!', c('scytheReap', { palette: 'dust' })),
      t('uppercut', 'BRIDGE BREAKER!', c('hammerSmash', { palette: 'wood' })),
      t('aerialRave', 'LOG THROW!', c('boulder', { at: 'hero', motion: 'arc', palette: 'wood' })),
      t('diveSlam', 'THORKELL SMASH!', c('dirtExplosion', { fit: 0.5, palette: 'dust' })),
    ],
    finisher: fin('VALHALLA CHARGE!', c('heavyCleave', { palette: 'blood' }), c('groundSlam', { palette: 'dust' })),
    ulti: ult('BATTLE OF LONDON BRIDGE'),
  },
};
