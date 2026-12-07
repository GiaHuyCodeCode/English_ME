// Quyền Vương — Hajime no Ippo, Hokuto no Ken, Hunter x Hunter, Vinland Saga. Bare strength, read blow by blow.
import { c, fin, t, u, ult, type HeroIdentity } from './types';

export const BRAWLER: Record<string, HeroIdentity> = {
  boxer_ghost: {
    school: 'brawler',
    source: { work: 'Hajime no Ippo', character: 'Makunouchi Ippo' },
    techniques: [
      t('rushJab', 'GAZELLE PUNCH!', c('bluntHit')),
      t('thrust', 'LIVER BLOW!', c('bluntHit', { dx: 6 })),
      t('roundKick', 'PEEK-A-BOO WEAVE!', c('ricochet')),
      t('uppercut', 'SMASH!', c('meleeUppercut')),
      t('aerialRave', 'DEMPSEY ROLL!', c('critHit')),
      t('heelDrop', 'DEMPSEY ROLL FINISH!', c('groundSlam')),
    ],
    finisher: fin('DEMPSEY ROLL: KNOCKOUT!', c('critHit'), c('impactFrame')),
    ulti: ult('NEW DEMPSEY ROLL',
      u(0.02, 'ricochet', { at: 'hero' }), u(0.3, 'critHit'), u(0.5, 'impactFrame'),
      u(0.53, 'meleeUppercut'), u(0.64, 'heavyLanding', { shake: 4 })),
  },
  murim_log: {
    school: 'brawler',
    source: { work: 'Hokuto no Ken', character: 'Kenshiro' },
    techniques: [
      t('thrust', 'HOKUTO HYAKURETSU KEN!', c('ricochet')),
      t('phantomDash', 'MUSO TENSEI!', c('hexSigil', { fit: 0.5 })),
      t('spinSlash', 'HOKUTO SHICHISEI!', c('spinSlash')),
      t('uppercut', 'HOKUTO JUHA SAN!', c('meleeUppercut')),
      t('aerialRave', 'HOKUTO UJO MOSHO KEN!', c('critHit')),
      t('heelDrop', 'OMAE WA MOU SHINDEIRU!', c('implosion')),
    ],
    finisher: fin('ATATATATA!', c('bulletImpact'), c('implosion')),
    ulti: ult('HOKUTO UJO HAGAN KEN',
      u(0.02, 'godRays', { at: 'screen' }), u(0.3, 'bulletImpact'), u(0.5, 'impactFrame'),
      u(0.53, 'critHit'), u(0.64, 'implosion', { shake: 4 })),
  },
  iron_monk: {
    school: 'brawler',
    source: { work: 'Hunter x Hunter', character: 'Isaac Netero' },
    techniques: [
      t('giantPalm', 'HUNDRED-TYPE GUANYIN BODHISATTVA!', c('smite')),
      t('rushJab', 'FIRST HAND!', c('bluntHit')),
      t('roundKick', 'THREE-HUNDRED-THIRD HAND!', c('heavyLanding')),
      t('uppercut', 'NINETY-NINTH HAND!', c('meleeUppercut')),
      t('slashDown', 'GRATITUDE PRAYER!', c('holyPillar', { fit: 0.5 })),
      t('heelDrop', 'TOP-DOWN HAND!', c('hammerSmash')),
    ],
    finisher: fin('ZERO HAND!', c('holyPillar'), c('sunburst')),
    ulti: ult('HUNDRED-TYPE GUANYIN: ZERO HAND',
      u(0.02, 'sunburst', { at: 'hero', dy: -20 }), u(0.3, 'smite'), u(0.5, 'impactFrame'),
      u(0.53, 'holyPillar'), u(0.64, 'nuke', { shake: 6, fit: 1 })),
  },
  barbarian_survivor: {
    school: 'brawler',
    source: { work: 'Vinland Saga', character: 'Thorkell' },
    techniques: [
      t('slashDown', 'TWIN AXE CLEAVE!', c('heavyCleave')),
      t('quakeStomp', 'BERSERK CHARGE!', c('quake')),
      t('spinSlash', 'AXE WHIRLWIND!', c('spinSlash')),
      t('uppercut', 'BRIDGE BREAKER!', c('hammerSmash')),
      t('aerialRave', 'LOG THROW!', c('boulder', { at: 'hero' })),
      t('diveSlam', 'THORKELL SMASH!', c('dirtExplosion', { fit: 0.5 })),
    ],
    finisher: fin('VALHALLA CHARGE!', c('heavyCleave'), c('groundSlam')),
    ulti: ult('BATTLE OF LONDON BRIDGE',
      u(0.02, 'dirtExplosion', { at: 'hero', fit: 0.5 }), u(0.3, 'boulder', { at: 'hero' }), u(0.5, 'impactFrame'),
      u(0.53, 'heavyCleave'), u(0.64, 'groundSlam', { shake: 5 })),
  },
};
