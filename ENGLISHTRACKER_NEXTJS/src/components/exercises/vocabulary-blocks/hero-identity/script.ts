// Kịch Bản & Thần Tượng — Omniscient Reader, Vocaloid, unOrdinary. Stories, constellations and songs.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const SCRIPT: Record<string, HeroIdentityData> = {
  reader_omniscient: {
    school: 'stars',
    source: { work: "Omniscient Reader's Viewpoint", character: 'Kim Dokja' },
    techniques: [
      t('slashFlat', 'UNBREAKABLE FAITH!', c('swordSlash'), c('starFall', { fit: 0.4 })),
      t('thrust', 'OMNISCIENT READER\'S VIEWPOINT!', c('hologram', { layer: 'back', at: 'screen', fit: 0.55 })),
      t('rushJab', 'FOURTH WALL!', c('fourthWallShatter', { at: 'screen', fit: 0.55 })),
      t('launcher', 'STORY: KING OF A KINGLESS WORLD!', c('lootBeam', { at: 'hero' }), c('holyPillar', { fit: 0.4 })),
      t('aerialRave', 'WAY OF THE WIND!', c('tornado', { fit: 0.5 })),
      t('diveSlam', 'DEMON KING OF SALVATION!', c('featherBurst')),
    ],
    finisher: fin('THE OLDEST DREAM!', c('pixelDissolve', { at: 'screen', fit: 0.65 }), c('holyPillar')),
    ulti: ult('DEMON KING OF SALVATION'),
  },
  constellation_writer: {
    school: 'stars',
    source: { work: "Omniscient Reader's Viewpoint", character: 'Han Sooyoung' },
    techniques: [
      t('slashDown', 'PLAGIARISM!', c('blinds', { at: 'screen', fit: 0.55 }), c('fourthWallShatter', { at: 'screen', fit: 0.5 })),
      t('rushJab', 'AVATAR!', c('shadowLegion', { at: 'floor', fit: 0.55 })),
      t('thrust', 'BLACK FLAME DRAGON!', c('blackFlameInk', { at: 'hero', palette: 'own', fit: 0.55 })),
      t('uppercut', 'WRITER\'S AUTHORITY!', c('soulDrain'), c('runeCircle', { fit: 0.4 })),
      t('aerialRave', 'CONSTELLATION STROKE!', c('shootingStars', { layer: 'back', at: 'screen', fit: 0.55 }), c('starFall')),
      t('heelDrop', 'FINAL CHAPTER!', c('blackFlameInk', { at: 'hero', palette: 'own', fit: 0.6 }), c('smite')),
    ],
    finisher: fin('REWRITE THE SCENARIO!', c('fourthWallShatter', { at: 'screen', fit: 0.65 }), c('blackFlameInk', { at: 'hero', palette: 'own', fit: 0.75 })),
    ulti: ult('SCENARIO: THE END'),
  },
  idol_mage: {
    school: 'stage',
    source: { work: 'Vocaloid', character: 'Hatsune Miku' },
    techniques: [
      t('spinSlash', 'TWIN TAIL SPIN!', c('concertWave', { at: 'mid' }), c('bubbles', { fit: 0.4 })),
      t('rushJab', 'LEEK SWING!', c('confetti', { layer: 'back', at: 'screen', fit: 0.55 })),
      t('thrust', 'HIGH NOTE BEAM!', c('laserBolt', { at: 'hero', travel: true })),
      t('uppercut', 'WORLD IS MINE!', c('charmed', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
      t('aerialRave', 'SENBONZAKURA!', c('cherryBlossoms', { layer: 'back', at: 'screen', fit: 0.6 })),
      t('heelDrop', 'ENCORE DROP!', c('hologram', { layer: 'back', at: 'screen', fit: 0.55 })),
    ],
    finisher: fin('MELT!', c('starIris', { at: 'screen', fit: 0.65 }), c('arcaneBeam', { at: 'hero' })),
    ulti: ult('MIKU MIKU BEAM'),
  },
  unordinary_ace: {
    school: 'stars',
    source: { work: 'unOrdinary', character: 'John Doe' },
    techniques: [
      t('rushJab', 'ABILITY COPY!', c('kineticQuake', { at: 'hero', actorProxy: 'hero', fit: 0.55 })),
      t('slashUp', 'GREEN PULSE!', c('manaBurst', { fit: 0.5 })),
      t('thrust', 'KING\'S MIMIC!', c('plasmaShot', { at: 'hero', travel: true })),
      t('quakeStomp', 'ABILITY NULLIFY!', c('empBlast', { fit: 0.5 })),
      t('aerialRave', 'SHOCKWAVE!', c('forceField', { at: 'hero', actorProxy: 'hero', fit: 0.55 })),
      t('heelDrop', 'COPY: SUPERNOVA!', c('chainLightning', { at: 'hero' })),
    ],
    finisher: fin('ACE: OVERLOAD!', c('glitchWipe', { at: 'screen', fit: 0.65 }), c('lightningStrike')),
    ulti: ult('THE ACE: ALL ABILITIES'),
  },
};
