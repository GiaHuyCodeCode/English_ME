// Tháp Thần & Thương — Tower of God, Fate, Shield Hero. Shinsu, spears and lances.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const TOWER: Record<string, HeroIdentityData> = {
  tower_bam: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Twenty-Fifth Bam' },
    techniques: [
      t('thrust', 'SHINSU BAANG!', c('waterOrb', { at: 'hero', travel: true, fit: 0.4 })),
      t('rushJab', 'SHINSU MYUN!', c('waterJet', { at: 'hero' })),
      t('spinSlash', 'GREEN APRIL!', c('vineWhip')),
      t('quakeStomp', 'SHINSU SOO!', c('whirlpool', { at: 'floor' })),
      t('aerialRave', 'THORN FRAGMENT!', c('thorns')),
      t('diveSlam', 'BLACK MARCH!', c('darkExplosion', { fit: 0.6 })),
    ],
    finisher: fin('BLACK MARCH: SHINSU BLAST!', c('voidOrb'), c('waveCrash')),
    ulti: ult('IRREGULAR: SHINSU CONTROL'),
  },
  tower_khun: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Khun Aguero Agnis' },
    techniques: [
      t('thrust', 'BLUE LIGHTNING SPEAR!', c('iceLance', { at: 'hero', travel: true })),
      t('slashFlat', 'FLOWER OF THUNDER!', c('chainLightning', { at: 'hero' })),
      t('slashUp', 'BLUE ICE BLADE!', c('iceCrystal', { fit: 0.5 })),
      t('launcher', 'LIGHTHOUSE STRIKE!', c('laserBolt', { at: 'hero', travel: true })),
      t('aerialRave', 'FROZEN THUNDER!', c('frostNova', { fit: 0.6 })),
      t('heelDrop', 'BLUE SPEAR DROP!', c('icicleFall')),
    ],
    finisher: fin('FLOWER OF THUNDER: BLOOM!', c('chainLightning', { at: 'hero' }), c('iceShatter')),
    ulti: ult('KHUN STRATEGY: THUNDER BLOOM'),
  },
  tower_rak: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Rak Wraithraiser' },
    techniques: [
      t('thrust', 'BLACK SPEAR!', c('meleeThrust')),
      t('slashDown', 'TURTLE SMASH!', c('hammerSmash')),
      t('spinSlash', 'GATOR SPEAR SPIN!', c('spearSweep')),
      t('uppercut', 'PREY HUNT!', c('spiritFlame'), c('clawSwipe')),
      t('aerialRave', 'GREAT WARRIOR!', c('critHit')),
      t('diveSlam', 'SPEAR METEOR!', c('meteor', { fit: 0.5 })),
    ],
    finisher: fin('BLACK SPEAR: GREAT HUNT!', c('meleeThrust'), c('quake')),
    ulti: ult('GREAT FAMILY WARRIOR'),
  },
  tower_climber: {
    school: 'tower',
    source: { work: 'Fate/stay night', character: 'Cu Chulainn' },
    techniques: [
      t('thrust', 'GAE BOLG!', c('graspingHands'), c('shadowFlames', { fit: 0.4 })),
      t('spinSlash', 'LANCER SWEEP!', c('spearSweep')),
      t('rushJab', 'RUNE STONES!', c('runeCircle', { fit: 0.5 })),
      t('launcher', 'HOUND OF CULANN!', c('clawSwipe'), c('meleeUppercut')),
      t('aerialRave', 'PIERCING SPEAR!', c('doubleSlash')),
      t('heelDrop', 'SOARING SPEAR!', c('arrow', { at: 'hero', travel: true })),
    ],
    finisher: fin('GAE BOLG: BARBED SPEAR!', c('meleeThrust'), c('darkExplosion')),
    ulti: ult('GAE BOLG: SOARING SPEAR OF PIERCING DEATH'),
  },
  spear_hero: {
    school: 'tower',
    source: { work: 'Tate no Yuusha', character: 'Kitamura Motoyasu' },
    techniques: [
      t('thrust', 'METEOR SPEAR!', c('meleeThrust')),
      t('spinSlash', 'SPIRAL STRIKE!', c('spearSweep')),
      t('slashUp', 'AIR STRIKE JAVELIN!', c('arrow', { at: 'hero', travel: true })),
      t('launcher', 'BRIONAC!', c('arcaneBeam', { at: 'hero' })),
      t('aerialRave', 'CHAIN SPEAR!', c('whipCrack')),
      t('diveSlam', 'GUNGNIR FALL!', c('meteor', { fit: 0.6 })),
    ],
    finisher: fin('METEOR SPEAR: FILO!', c('arrow', { at: 'hero', travel: true }), c('fireworkBurst')),
    ulti: ult('LOVE HUNTER: BRIONAC'),
  },
};
