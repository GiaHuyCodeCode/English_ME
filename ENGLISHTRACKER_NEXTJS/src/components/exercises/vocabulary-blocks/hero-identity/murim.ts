// Võ Lâm Kiếm Khí — Return of the Mount Hua Sect, Nano Machine, murim manhwa. Plum petals, sword qi, palms.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const MURIM: Record<string, HeroIdentityData> = {
  mount_hua: {
    school: 'murim',
    source: { work: 'Return of the Mount Hua Sect', character: 'Chung Myung' },
    techniques: [
      t('plumBlossom', 'TWENTY-FOUR PLUM BLOSSOM SWORD!', c('cherryBlossoms', { at: 'hero', fit: 0.6 }), c('doubleSlash')),
      t('slashDown', 'PLUM BLOSSOM DESCENDS!', c('snowflakeBurst')),
      t('thrust', 'SWORD QI THRUST!', c('meleeThrust')),
      t('launcher', 'PLUM BLOSSOM RISING!', c('hitSpark'), c('cherryBlossoms', { fit: 0.4 })),
      t('aerialRave', 'PLUM PETAL STORM!', c('snowflakeBurst')),
      t('diveSlam', 'MOUNT HUA DESCENT!', c('groundSlam')),
    ],
    finisher: fin('PLUM BLOSSOM FALLS!', c('cherryBlossoms'), c('critHit')),
    ulti: ult('PLUM BLOSSOM SWORD: FULL BLOOM'),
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
    ulti: ult('PLUM BLOSSOM UNDER SNOW'),
  },
  murim_reborn: {
    school: 'murim',
    source: { work: 'Legend of the Northern Blade', character: 'Jin Mu-won' },
    techniques: [
      t('slashDown', 'NORTHERN HEAVENLY SWORD!', c('heavyCleave')),
      t('thrust', 'NORTH STAR THRUST!', c('starFall')),
      t('slashFlat', 'BLACK SWORD QI!', c('energyDisc', { at: 'hero', travel: true })),
      t('quakeStomp', 'NORTHERN HEAVEN DESCENDS!', c('quake')),
      t('aerialRave', 'NORTH WIND SWORD!', c('frostBreath', { at: 'hero' })),
      t('diveSlam', 'HEAVEN SPLITTER!', c('parry')),
    ],
    finisher: fin('NORTHERN HEAVENLY SWORD: FINAL FORM!', c('energyDisc', { at: 'hero', travel: true }), c('heavyCleave')),
    ulti: ult('NORTHERN HEAVENLY SECT: BLACK WIND'),
  },
  nano_demon: {
    school: 'murim',
    source: { work: 'Nano Machine', character: 'Cheon Yeo-woon' },
    techniques: [
      t('rushJab', 'HEAVENLY DEMON PALM!', c('smite', { fit: 0.5 })),
      t('thrust', 'NANO ANALYSIS STRIKE!', c('laserBolt', { at: 'hero', travel: true })),
      t('slashUp', 'DEMONIC SWORD QI!', c('shadowFlames', { fit: 0.5 })),
      t('uppercut', 'BLOOD DEMON RISE!', c('graspingHands')),
      t('aerialRave', 'NANO BOOST BARRAGE!', c('ricochet')),
      t('diveSlam', 'HEAVENLY DEMON DESCENT!', c('darkExplosion')),
    ],
    finisher: fin('HEAVENLY DEMON DIVINE ART!', c('energyCore'), c('darkExplosion')),
    ulti: ult('HEAVENLY DEMON: NANO OVERDRIVE'),
  },
};
