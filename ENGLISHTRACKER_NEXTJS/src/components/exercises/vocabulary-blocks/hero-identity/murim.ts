// Võ Lâm Kiếm Khí — Return of the Mount Hua Sect, Nano Machine, murim manhwa. Plum petals, sword qi, palms.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const MURIM: Record<string, HeroIdentityData> = {
  mount_hua: {
    school: 'murim',
    source: { work: 'Return of the Mount Hua Sect', character: 'Chung Myung' },
    techniques: [
      t('plumBlossom', 'TWENTY-FOUR PLUM BLOSSOM SWORD!', c('plumBlossom', { layer: 'back', at: 'screen', fit: 0.6 }), c('doubleSlash')),
      t('slashDown', 'PLUM BLOSSOM DESCENDS!', c('snowflakeBurst')),
      t('thrust', 'SWORD QI THRUST!', c('meleeThrust')),
      t('launcher', 'PLUM BLOSSOM RISING!', c('swordSlash'), c('cherryBlossoms', { layer: 'back', at: 'screen', fit: 0.4 })),
      t('aerialRave', 'PLUM PETAL STORM!', c('leafStorm', { fit: 0.55 })),
      t('diveSlam', 'MOUNT HUA DESCENT!', c('healingBloom')),
    ],
    finisher: fin('PLUM BLOSSOM FALLS!', c('cherryBlossoms', { layer: 'back', at: 'screen', fit: 0.65 }), c('healingBloom')),
    ulti: ult('PLUM BLOSSOM SWORD: FULL BLOOM'),
  },
  plum_swordsman: {
    school: 'murim',
    source: { work: 'Return of the Mount Hua Sect', character: 'Yu Iseol' },
    techniques: [
      t('slashFlat', 'PLUM PETAL CUT!', c('plumBlossom'), c('doubleSlash')),
      t('slashUp', 'SILENT BLOOM!', c('plumVortexQi', { fit: 0.55 })),
      t('spinSlash', 'SIX PLUM SWORDS!', c('spinSlash'), c('cherryBlossoms', { layer: 'back', at: 'screen', fit: 0.5 })),
      t('uppercut', 'WHITE PLUM RISE!', c('snow', { layer: 'back', at: 'screen', fit: 0.55 }), c('iceShatter')),
      t('aerialRave', 'PLUM BLIZZARD!', c('blizzardVortex', { at: 'floor', fit: 0.6 })),
      t('heelDrop', 'COLD PLUM DROP!', c('icicleFall'), c('snowflakeBurst')),
    ],
    finisher: fin('WINTER PLUM BLOSSOM!', c('shatterWipe', { at: 'screen', fit: 0.65 }), c('plumBlossom', { fit: 0.75 })),
    ulti: ult('PLUM BLOSSOM UNDER SNOW'),
  },
  murim_reborn: {
    school: 'murim',
    source: { work: 'Legend of the Northern Blade', character: 'Jin Mu-won' },
    techniques: [
      t('slashDown', 'NORTHERN HEAVENLY SWORD!', c('northernFrost', { at: 'hero' })),
      t('thrust', 'NORTH STAR THRUST!', c('starFall')),
      t('slashFlat', 'BLACK SWORD QI!', c('energyDisc', { at: 'hero', travel: true })),
      t('quakeStomp', 'NORTHERN HEAVEN DESCENDS!', c('fog', { layer: 'back', at: 'screen', fit: 0.55 })),
      t('aerialRave', 'NORTH WIND SWORD!', c('northernFrost', { at: 'hero' })),
      t('diveSlam', 'HEAVEN SPLITTER!', c('slashWipe', { at: 'screen', fit: 0.55 })),
    ],
    finisher: fin('NORTHERN HEAVENLY SWORD: FINAL FORM!', c('slashWipe', { at: 'screen', fit: 0.65 }), c('tornado')),
    ulti: ult('NORTHERN HEAVENLY SECT: BLACK WIND'),
  },
  nano_demon: {
    school: 'murim',
    source: { work: 'Nano Machine', character: 'Cheon Yeo-woon' },
    techniques: [
      t('rushJab', 'HEAVENLY DEMON PALM!', c('nanoCircuit', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
      t('thrust', 'NANO ANALYSIS STRIKE!', c('laserBolt', { at: 'hero', travel: true })),
      t('slashUp', 'DEMONIC SWORD QI!', c('shadowFlames', { fit: 0.5 })),
      t('uppercut', 'BLOOD DEMON RISE!', c('glitch', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
      t('aerialRave', 'NANO BOOST BARRAGE!', c('laserGrid', { at: 'floor', fit: 0.55 })),
      t('diveSlam', 'HEAVENLY DEMON DESCENT!', c('glitchWipe', { at: 'screen', fit: 0.5 })),
    ],
    finisher: fin('HEAVENLY DEMON DIVINE ART!', c('glitchWipe', { at: 'screen', fit: 0.65 }), c('empBlast')),
    ulti: ult('HEAVENLY DEMON: NANO OVERDRIVE'),
  },
};
