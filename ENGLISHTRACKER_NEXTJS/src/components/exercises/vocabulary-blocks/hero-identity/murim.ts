// Võ Lâm Kiếm Khí — Return of the Mount Hua Sect, Nano Machine, murim manhwa. Plum petals, sword qi, palms.
import { c, fin, t, u, ult, type HeroIdentity } from './types';

export const MURIM: Record<string, HeroIdentity> = {
  mount_hua: {
    school: 'murim',
    source: { work: 'Return of the Mount Hua Sect', character: 'Chung Myung' },
    techniques: [
      t('plumBlossom', 'TWENTY-FOUR PLUM BLOSSOM SWORD!', c('cherryBlossoms', { at: 'hero', fit: 0.6 }), c('doubleSlash')),
      t('slashDown', 'PLUM BLOSSOM DESCENDS!', c('swordSlash')),
      t('thrust', 'SWORD QI THRUST!', c('meleeThrust')),
      t('launcher', 'PLUM BLOSSOM RISING!', c('meleeUppercut'), c('cherryBlossoms', { fit: 0.4 })),
      t('aerialRave', 'PLUM PETAL STORM!', c('spinSlash')),
      t('diveSlam', 'MOUNT HUA DESCENT!', c('groundSlam')),
    ],
    finisher: fin('PLUM BLOSSOM FALLS!', c('cherryBlossoms'), c('critHit')),
    ulti: ult('PLUM BLOSSOM SWORD: FULL BLOOM',
      u(0.02, 'cherryBlossoms', { at: 'screen' }), u(0.3, 'doubleSlash', { dx: -10 }), u(0.5, 'impactFrame'),
      u(0.53, 'spinSlash'), u(0.64, 'fireworkBurst', { shake: 4 })),
  },
  plum_swordsman: {
    school: 'murim',
    source: { work: 'Return of the Mount Hua Sect', character: 'Yu Iseol' },
    techniques: [
      t('slashFlat', 'PLUM PETAL CUT!', c('swordSlash')),
      t('slashUp', 'SILENT BLOOM!', c('meleeUppercut')),
      t('spinSlash', 'SIX PLUM SWORDS!', c('spinSlash')),
      t('uppercut', 'WHITE PLUM RISE!', c('healingBloom', { fit: 0.5 })),
      t('aerialRave', 'PLUM BLIZZARD!', c('blizzard', { at: 'screen', fit: 0.6 })),
      t('heelDrop', 'COLD PLUM DROP!', c('icicleFall')),
    ],
    finisher: fin('WINTER PLUM BLOSSOM!', c('frostNova'), c('cherryBlossoms')),
    ulti: ult('PLUM BLOSSOM UNDER SNOW',
      u(0.02, 'blizzard', { at: 'screen' }), u(0.3, 'frostNova', { at: 'floor' }), u(0.5, 'impactFrame'),
      u(0.53, 'doubleSlash'), u(0.64, 'iceShatter', { shake: 3 })),
  },
  murim_reborn: {
    school: 'murim',
    source: { work: 'Legend of the Northern Blade', character: 'Jin Mu-won' },
    techniques: [
      t('slashDown', 'NORTHERN HEAVENLY SWORD!', c('heavyCleave')),
      t('thrust', 'NORTH STAR THRUST!', c('meleeThrust')),
      t('slashFlat', 'BLACK SWORD QI!', c('energyDisc', { at: 'hero', travel: true })),
      t('quakeStomp', 'NORTHERN HEAVEN DESCENDS!', c('quake')),
      t('aerialRave', 'NORTH WIND SWORD!', c('frostBreath', { at: 'hero' })),
      t('diveSlam', 'HEAVEN SPLITTER!', c('groundSlam')),
    ],
    finisher: fin('NORTHERN HEAVENLY SWORD: FINAL FORM!', c('energyDisc', { at: 'hero', travel: true }), c('heavyCleave')),
    ulti: ult('NORTHERN HEAVENLY SECT: BLACK WIND',
      u(0.02, 'fog', { at: 'screen', dy: 10 }), u(0.3, 'energyDisc', { at: 'hero', travel: true }), u(0.5, 'impactFrame'),
      u(0.53, 'heavyCleave'), u(0.64, 'quake', { shake: 4 })),
  },
  nano_demon: {
    school: 'murim',
    source: { work: 'Nano Machine', character: 'Cheon Yeo-woon' },
    techniques: [
      t('rushJab', 'HEAVENLY DEMON PALM!', c('smite', { fit: 0.5 })),
      t('thrust', 'NANO ANALYSIS STRIKE!', c('laserBolt', { at: 'hero', travel: true })),
      t('slashUp', 'DEMONIC SWORD QI!', c('shadowFlames', { fit: 0.5 })),
      t('uppercut', 'BLOOD DEMON RISE!', c('meleeUppercut')),
      t('aerialRave', 'NANO BOOST BARRAGE!', c('ricochet')),
      t('diveSlam', 'HEAVENLY DEMON DESCENT!', c('darkExplosion')),
    ],
    finisher: fin('HEAVENLY DEMON DIVINE ART!', c('energyCore'), c('darkExplosion')),
    ulti: ult('HEAVENLY DEMON: NANO OVERDRIVE',
      u(0.02, 'laserGrid', { at: 'floor', dy: 6 }), u(0.3, 'shadowFlames', { at: 'hero' }), u(0.5, 'impactFrame'),
      u(0.53, 'smite'), u(0.64, 'empBlast', { shake: 4 })),
  },
};
