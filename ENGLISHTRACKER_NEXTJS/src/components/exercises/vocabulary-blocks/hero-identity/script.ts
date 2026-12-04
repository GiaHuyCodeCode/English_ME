// Kịch Bản & Thần Tượng — Omniscient Reader, Vocaloid, unOrdinary. Stories, constellations and songs.
import { c, fin, t, u, ult, type HeroIdentity } from './types';

export const SCRIPT: Record<string, HeroIdentity> = {
  reader_omniscient: {
    school: 'script',
    source: { work: "Omniscient Reader's Viewpoint", character: 'Kim Dokja' },
    techniques: [
      t('slashFlat', 'UNBREAKABLE FAITH!', c('swordSlash'), c('starFall', { fit: 0.4 })),
      t('thrust', 'OMNISCIENT READER\'S VIEWPOINT!', c('runeCircle', { fit: 0.5 })),
      t('rushJab', 'FOURTH WALL!', c('forceField', { fit: 0.5 })),
      t('launcher', 'STORY: KING OF A KINGLESS WORLD!', c('meleeUppercut'), c('holyPillar', { fit: 0.4 })),
      t('aerialRave', 'WAY OF THE WIND!', c('tornado', { fit: 0.5 })),
      t('diveSlam', 'DEMON KING OF SALVATION!', c('darkExplosion')),
    ],
    finisher: fin('THE OLDEST DREAM!', c('starFall'), c('holyPillar')),
    ulti: ult('DEMON KING OF SALVATION',
      u(0.02, 'runeCircle', { at: 'screen', dy: -40 }), u(0.3, 'shootingStars', { at: 'screen' }), u(0.5, 'impactFrame'),
      u(0.53, 'starFall'), u(0.64, 'holyPillar', { shake: 4, fit: 0.8 })),
  },
  constellation_writer: {
    school: 'script',
    source: { work: "Omniscient Reader's Viewpoint", character: 'Han Sooyoung' },
    techniques: [
      t('slashDown', 'PLAGIARISM!', c('hexSigil', { fit: 0.5 })),
      t('rushJab', 'AVATAR!', c('poof')),
      t('thrust', 'BLACK FLAME DRAGON!', c('shadowFlames', { fit: 0.5 })),
      t('uppercut', 'WRITER\'S AUTHORITY!', c('meleeUppercut'), c('runeCircle', { fit: 0.4 })),
      t('aerialRave', 'CONSTELLATION STROKE!', c('arcaneMissiles', { at: 'hero' })),
      t('heelDrop', 'FINAL CHAPTER!', c('smite')),
    ],
    finisher: fin('REWRITE THE SCENARIO!', c('hexSigil'), c('manaBurst')),
    ulti: ult('SCENARIO: THE END',
      u(0.02, 'magicCircle', { at: 'screen', dy: -30 }), u(0.3, 'shadowFlames', { at: 'hero' }), u(0.5, 'impactFrame'),
      u(0.53, 'arcaneMissiles', { at: 'hero' }), u(0.64, 'manaBurst', { shake: 3, fit: 0.8 })),
  },
  idol_mage: {
    school: 'script',
    source: { work: 'Vocaloid', character: 'Hatsune Miku' },
    techniques: [
      t('spinSlash', 'TWIN TAIL SPIN!', c('spinSlash'), c('bubbles', { fit: 0.4 })),
      t('rushJab', 'LEEK SWING!', c('bluntHit')),
      t('thrust', 'HIGH NOTE BEAM!', c('laserBolt', { at: 'hero', travel: true })),
      t('uppercut', 'WORLD IS MINE!', c('fireworkBurst', { fit: 0.5 })),
      t('aerialRave', 'SENBONZAKURA!', c('cherryBlossoms', { fit: 0.6 })),
      t('heelDrop', 'ENCORE DROP!', c('cartoonPow')),
    ],
    finisher: fin('MELT!', c('sunburst'), c('fireworkBurst')),
    ulti: ult('MIKU MIKU BEAM',
      u(0.02, 'aurora', { at: 'screen', dy: 10 }), u(0.3, 'bubbles', { at: 'hero' }), u(0.5, 'impactFrame'),
      u(0.53, 'arcaneBeam', { at: 'hero' }), u(0.64, 'fireworkBurst', { shake: 3, fit: 0.8 })),
  },
  unordinary_ace: {
    school: 'script',
    source: { work: 'unOrdinary', character: 'John Doe' },
    techniques: [
      t('rushJab', 'ABILITY COPY!', c('magicMissile', { at: 'hero' })),
      t('slashUp', 'GREEN PULSE!', c('manaBurst', { fit: 0.5 })),
      t('thrust', 'KING\'S MIMIC!', c('plasmaShot', { at: 'hero', travel: true })),
      t('quakeStomp', 'ABILITY NULLIFY!', c('empBlast', { fit: 0.5 })),
      t('aerialRave', 'SHOCKWAVE!', c('ricochet')),
      t('heelDrop', 'COPY: SUPERNOVA!', c('plasmaExplosion')),
    ],
    finisher: fin('ACE: OVERLOAD!', c('energyCore'), c('plasmaExplosion')),
    ulti: ult('THE ACE: ALL ABILITIES',
      u(0.02, 'energyCore', { at: 'hero', dy: 6 }), u(0.3, 'magicMissile', { at: 'hero' }), u(0.5, 'impactFrame'),
      u(0.53, 'plasmaShot', { at: 'hero', travel: true }), u(0.64, 'plasmaExplosion', { shake: 5, fit: 0.8 })),
  },
};
