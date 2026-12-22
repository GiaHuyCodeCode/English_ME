// Kịch Bản & Thần Tượng — Omniscient Reader, Vocaloid, unOrdinary. Stories, constellations and songs.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const SCRIPT: Record<string, HeroIdentityData> = {
  reader_omniscient: {
    school: 'stars',
    source: { work: "Omniscient Reader's Viewpoint", character: 'Kim Dokja' },
    techniques: [
      t('slashFlat', 'UNBREAKABLE FAITH!', c('swordSlash', { palette: 'cyber' }), c('starFall', { fit: 0.4, palette: 'holy' })),
      t('thrust', 'OMNISCIENT READER\'S VIEWPOINT!', c('hologram', { layer: 'back', at: 'screen', palette: 'cyber', fit: 0.55 })),
      t('rushJab', 'FOURTH WALL!', c('fourthWallShatter', { at: 'screen', palette: 'cyber', fit: 0.55 })),
      t('launcher', 'STORY: KING OF A KINGLESS WORLD!', c('lootBeam', { at: 'hero', palette: 'gold' }), c('holyPillar', { fit: 0.4, palette: 'holy' })),
      t('aerialRave', 'WAY OF THE WIND!', c('tornado', { fit: 0.5, palette: 'cyber' })),
      t('diveSlam', 'DEMON KING OF SALVATION!', c('featherBurst', { palette: 'bone' })),
    ],
    finisher: fin('THE OLDEST DREAM!', c('pixelDissolve', { at: 'screen', palette: 'cyber', fit: 0.65 }), c('holyPillar', { palette: 'holy' })),
    ulti: ult('DEMON KING OF SALVATION'),
  },
  constellation_writer: {
    school: 'stars',
    source: { work: "Omniscient Reader's Viewpoint", character: 'Han Sooyoung' },
    techniques: [
      t('slashDown', 'PLAGIARISM!', c('blinds', { at: 'screen', palette: 'arcane', fit: 0.55 }), c('fourthWallShatter', { at: 'screen', palette: 'arcane', fit: 0.5 })),
      t('rushJab', 'AVATAR!', c('shadowLegion', { at: 'floor', palette: 'shadow', fit: 0.55 })),
      t('thrust', 'BLACK FLAME DRAGON!', c('blackFlameInk', { at: 'hero', palette: 'own', fit: 0.55 })),
      t('uppercut', 'WRITER\'S AUTHORITY!', c('soulDrain', { palette: 'arcane' }), c('runeCircle', { fit: 0.4, palette: 'arcane' })),
      t('aerialRave', 'CONSTELLATION STROKE!', c('shootingStars', { layer: 'back', at: 'screen', palette: 'arcane', fit: 0.55 }), c('starFall', { palette: 'gold' })),
      t('heelDrop', 'FINAL CHAPTER!', c('blackFlameInk', { at: 'hero', palette: 'own', fit: 0.6 }), c('smite', { palette: 'gold' })),
    ],
    finisher: fin('REWRITE THE SCENARIO!', c('fourthWallShatter', { at: 'screen', palette: 'arcane', fit: 0.65 }), c('blackFlameInk', { at: 'hero', palette: 'own', fit: 0.75 })),
    ulti: ult('SCENARIO: THE END'),
  },
  idol_mage: {
    school: 'stage',
    source: { work: 'Vocaloid', character: 'Hatsune Miku' },
    techniques: [
      t('spinSlash', 'TWIN TAIL SPIN!', c('concertWave', { at: 'mid', palette: 'cyber' }), c('bubbles', { fit: 0.4, palette: 'cyber' })),
      t('rushJab', 'LEEK SWING!', c('confetti', { layer: 'back', at: 'screen', palette: 'candy', fit: 0.55 })),
      t('thrust', 'HIGH NOTE BEAM!', c('laserBolt', { at: 'hero', travel: true, palette: 'cyber' })),
      t('uppercut', 'WORLD IS MINE!', c('charmed', { at: 'boss', actorProxy: 'boss', palette: 'candy', fit: 0.55 })),
      t('aerialRave', 'SENBONZAKURA!', c('cherryBlossoms', { layer: 'back', at: 'screen', fit: 0.6, palette: 'candy' })),
      t('heelDrop', 'ENCORE DROP!', c('hologram', { layer: 'back', at: 'screen', palette: 'cyber', fit: 0.55 })),
    ],
    finisher: fin('MELT!', c('starIris', { at: 'screen', palette: 'cyber', fit: 0.65 }), c('arcaneBeam', { at: 'hero', palette: 'cyber' })),
    ulti: ult('MIKU MIKU BEAM'),
  },
  unordinary_ace: {
    school: 'stars',
    source: { work: 'unOrdinary', character: 'John Doe' },
    techniques: [
      t('rushJab', 'ABILITY COPY!', c('kineticQuake', { at: 'hero', actorProxy: 'hero', palette: 'shadow', fit: 0.55 })),
      t('slashUp', 'GREEN PULSE!', c('manaBurst', { fit: 0.5, palette: 'volt' })),
      t('thrust', 'KING\'S MIMIC!', c('plasmaShot', { at: 'hero', travel: true, palette: 'shadow' })),
      t('quakeStomp', 'ABILITY NULLIFY!', c('empBlast', { fit: 0.5, palette: 'volt' })),
      t('aerialRave', 'SHOCKWAVE!', c('forceField', { at: 'hero', actorProxy: 'hero', palette: 'gold', fit: 0.55 })),
      t('heelDrop', 'COPY: SUPERNOVA!', c('chainLightning', { at: 'hero', palette: 'shadow' })),
    ],
    finisher: fin('ACE: OVERLOAD!', c('glitchWipe', { at: 'screen', palette: 'volt', fit: 0.65 }), c('lightningStrike', { palette: 'shadow' })),
    ulti: ult('THE ACE: ALL ABILITIES'),
  },
};
