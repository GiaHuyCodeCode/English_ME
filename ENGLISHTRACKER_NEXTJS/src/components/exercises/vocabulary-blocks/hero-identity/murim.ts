// Võ Lâm Kiếm Khí — Return of the Mount Hua Sect, Nano Machine, murim manhwa. Plum petals, sword qi, palms.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const MURIM: Record<string, HeroIdentityData> = {
  mount_hua: {
    school: 'murim',
    source: { work: 'Return of the Mount Hua Sect', character: 'Chung Myung' },
    techniques: [
      t('plumBlossom', 'TWENTY-FOUR PLUM BLOSSOM SWORD!', c('plumBlossom', { layer: 'back', at: 'screen', fit: 0.6, palette: 'neon' }), c('doubleSlash', { palette: 'neon' })),
      t('slashDown', 'PLUM BLOSSOM DESCENDS!', c('snowflakeBurst', { palette: 'neon' })),
      t('thrust', 'SWORD QI THRUST!', c('meleeThrust', { palette: 'blood' })),
      t('launcher', 'PLUM BLOSSOM RISING!', c('swordSlash', { palette: 'neon' }), c('cherryBlossoms', { fit: 0.4, palette: 'neon' })),
      t('aerialRave', 'PLUM PETAL STORM!', c('leafStorm', { palette: 'neon', fit: 0.55 })),
      t('diveSlam', 'MOUNT HUA DESCENT!', c('healingBloom', { palette: 'neon' })),
    ],
    finisher: fin('PLUM BLOSSOM FALLS!', c('cherryBlossoms', { layer: 'back', at: 'screen', palette: 'neon', fit: 0.65 }), c('healingBloom', { palette: 'neon' })),
    ulti: ult('PLUM BLOSSOM SWORD: FULL BLOOM'),
  },
  plum_swordsman: {
    school: 'murim',
    source: { work: 'Return of the Mount Hua Sect', character: 'Yu Iseol' },
    techniques: [
      t('slashFlat', 'PLUM PETAL CUT!', c('plumBlossom', { palette: 'ice' }), c('doubleSlash', { palette: 'neon' })),
      t('slashUp', 'SILENT BLOOM!', c('plumVortexQi', { palette: 'neon', fit: 0.55 })),
      t('spinSlash', 'SIX PLUM SWORDS!', c('spinSlash', { palette: 'ice' }), c('cherryBlossoms', { layer: 'back', at: 'screen', palette: 'neon', fit: 0.5 })),
      t('uppercut', 'WHITE PLUM RISE!', c('snow', { layer: 'back', at: 'screen', palette: 'ice', fit: 0.55 }), c('iceShatter', { palette: 'ice' })),
      t('aerialRave', 'PLUM BLIZZARD!', c('blizzardVortex', { at: 'floor', fit: 0.6, palette: 'ice' })),
      t('heelDrop', 'COLD PLUM DROP!', c('icicleFall', { palette: 'ice' }), c('snowflakeBurst', { palette: 'neon' })),
    ],
    finisher: fin('WINTER PLUM BLOSSOM!', c('shatterWipe', { at: 'screen', palette: 'ice', fit: 0.65 }), c('plumBlossom', { palette: 'neon', fit: 0.75 })),
    ulti: ult('PLUM BLOSSOM UNDER SNOW'),
  },
  murim_reborn: {
    school: 'murim',
    source: { work: 'Legend of the Northern Blade', character: 'Jin Mu-won' },
    techniques: [
      t('slashDown', 'NORTHERN HEAVENLY SWORD!', c('northernFrost', { at: 'hero', palette: 'shadow' })),
      t('thrust', 'NORTH STAR THRUST!', c('starFall', { palette: 'cyber' })),
      t('slashFlat', 'BLACK SWORD QI!', c('energyDisc', { at: 'hero', travel: true, palette: 'shadow' })),
      t('quakeStomp', 'NORTHERN HEAVEN DESCENDS!', c('fog', { layer: 'back', at: 'screen', palette: 'shadow', fit: 0.55 })),
      t('aerialRave', 'NORTH WIND SWORD!', c('frostBreath', { at: 'hero', palette: 'cyber' })),
      t('diveSlam', 'HEAVEN SPLITTER!', c('slashWipe', { at: 'screen', palette: 'cyber', fit: 0.55 })),
    ],
    finisher: fin('NORTHERN HEAVENLY SWORD: FINAL FORM!', c('slashWipe', { at: 'screen', palette: 'cyber', fit: 0.65 }), c('tornado', { palette: 'shadow' })),
    ulti: ult('NORTHERN HEAVENLY SECT: BLACK WIND'),
  },
  nano_demon: {
    school: 'murim',
    source: { work: 'Nano Machine', character: 'Cheon Yeo-woon' },
    techniques: [
      t('rushJab', 'HEAVENLY DEMON PALM!', c('nanoCircuit', { at: 'boss', actorProxy: 'boss', palette: 'cyber', fit: 0.55 })),
      t('thrust', 'NANO ANALYSIS STRIKE!', c('laserBolt', { at: 'hero', travel: true, palette: 'cyber' })),
      t('slashUp', 'DEMONIC SWORD QI!', c('shadowFlames', { fit: 0.5, palette: 'arcane' })),
      t('uppercut', 'BLOOD DEMON RISE!', c('glitch', { at: 'boss', actorProxy: 'boss', palette: 'cyber', fit: 0.55 })),
      t('aerialRave', 'NANO BOOST BARRAGE!', c('laserGrid', { at: 'floor', palette: 'cyber', fit: 0.55 })),
      t('diveSlam', 'HEAVENLY DEMON DESCENT!', c('glitchWipe', { at: 'screen', palette: 'cyber', fit: 0.5 })),
    ],
    finisher: fin('HEAVENLY DEMON DIVINE ART!', c('glitchWipe', { at: 'screen', palette: 'cyber', fit: 0.65 }), c('empBlast', { palette: 'arcane' })),
    ulti: ult('HEAVENLY DEMON: NANO OVERDRIVE'),
  },
};
