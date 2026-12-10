// Quyền Vương — Hajime no Ippo, Hokuto no Ken, Hunter x Hunter, Vinland Saga. Bare strength, read blow by blow.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const BRAWLER: Record<string, HeroIdentityData> = {
  boxer_ghost: {
    school: 'brawler',
    source: { work: 'Hajime no Ippo', character: 'Makunouchi Ippo' },
    techniques: [
      t('rushJab', 'GAZELLE PUNCH!', c('bluntHit')),
      t('thrust', 'LIVER BLOW!', c('parry', { dx: 6 })),
      t('roundKick', 'PEEK-A-BOO WEAVE!', c('ricochet')),
      t('uppercut', 'SMASH!', c('hitSpark')),
      t('aerialRave', 'DEMPSEY ROLL!', c('critHit')),
      t('heelDrop', 'DEMPSEY ROLL FINISH!', c('heavyLanding')),
    ],
    finisher: fin('DEMPSEY ROLL: KNOCKOUT!', c('critHit'), c('impactFrame')),
    ulti: ult('NEW DEMPSEY ROLL'),
  },
  murim_log: {
    school: 'brawler',
    source: { work: 'Hokuto no Ken', character: 'Kenshiro' },
    techniques: [
      t('thrust', 'HOKUTO HYAKURETSU KEN!', c('ricochet')),
      t('phantomDash', 'MUSO TENSEI!', c('hexSigil', { fit: 0.5 })),
      t('spinSlash', 'HOKUTO SHICHISEI!', c('scytheReap')),
      t('uppercut', 'HOKUTO JUHA SAN!', c('soulDrain')),
      t('aerialRave', 'HOKUTO UJO MOSHO KEN!', c('critHit')),
      t('heelDrop', 'OMAE WA MOU SHINDEIRU!', c('implosion')),
    ],
    finisher: fin('ATATATATA!', c('bulletImpact'), c('implosion')),
    ulti: ult('HOKUTO UJO HAGAN KEN'),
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
    ulti: ult('HUNDRED-TYPE GUANYIN: ZERO HAND'),
  },
  barbarian_survivor: {
    school: 'brawler',
    source: { work: 'Vinland Saga', character: 'Thorkell' },
    techniques: [
      t('slashDown', 'TWIN AXE CLEAVE!', c('spearSweep')),
      t('quakeStomp', 'BERSERK CHARGE!', c('quake')),
      t('spinSlash', 'AXE WHIRLWIND!', c('scytheReap')),
      t('uppercut', 'BRIDGE BREAKER!', c('hammerSmash')),
      t('aerialRave', 'LOG THROW!', c('boulder', { at: 'hero' })),
      t('diveSlam', 'THORKELL SMASH!', c('dirtExplosion', { fit: 0.5 })),
    ],
    finisher: fin('VALHALLA CHARGE!', c('heavyCleave'), c('groundSlam')),
    ulti: ult('BATTLE OF LONDON BRIDGE'),
  },
};
