// Tháp Thần & Thương — Tower of God, Fate, Shield Hero. Shinsu, spears and lances.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const TOWER: Record<string, HeroIdentityData> = {
  tower_bam: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Twenty-Fifth Bam' },
    techniques: [
      t('thrust', 'SHINSU BAANG!', c('slayerWave', { at: 'hero', travel: true, fit: 0.4 })),
      t('rushJab', 'SHINSU MYUN!', c('waterJet', { at: 'hero' })),
      t('spinSlash', 'GREEN APRIL!', c('butterfly', { layer: 'back', at: 'mid' }), c('vineWhip')),
      t('quakeStomp', 'SHINSU SOO!', c('whirlpool', { at: 'floor' })),
      t('aerialRave', 'THORN FRAGMENT!', c('thorns')),
      t('diveSlam', 'BLACK MARCH!', c('fountain', { at: 'floor' }), c('darkExplosion', { fit: 0.5 })),
    ],
    finisher: fin('BLACK MARCH: SHINSU BLAST!', c('butterfly', { layer: 'back', at: 'mid', fit: 0.65 }), c('waterJet', { at: 'hero' })),
    ulti: ult('IRREGULAR: SHINSU CONTROL'),
  },
  tower_khun: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Khun Aguero Agnis' },
    techniques: [
      t('thrust', 'BLUE LIGHTNING SPEAR!', c('iceLanceRain', { at: 'hero', travel: true })),
      t('slashFlat', 'FLOWER OF THUNDER!', c('jellyfish', { layer: 'back', at: 'mid' }), c('chainLightning', { at: 'hero' })),
      t('slashUp', 'BLUE ICE BLADE!', c('crystalShard', { at: 'mid' }), c('iceCrystal', { fit: 0.5 })),
      t('launcher', 'LIGHTHOUSE STRIKE!', c('hologram', { layer: 'back', at: 'boss', fit: 0.55 }), c('laserBolt', { at: 'hero', travel: true })),
      t('aerialRave', 'FROZEN THUNDER!', c('freeze', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
      t('heelDrop', 'BLUE SPEAR DROP!', c('laserGrid', { at: 'floor', fit: 0.55 })),
    ],
    finisher: fin('FLOWER OF THUNDER: BLOOM!', c('hologram', { layer: 'back', at: 'boss', fit: 0.65 }), c('iceShatter')),
    ulti: ult('KHUN STRATEGY: THUNDER BLOOM'),
  },
  tower_rak: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Rak Wraithraiser' },
    techniques: [
      t('thrust', 'BLACK SPEAR!', c('thunderSpear')),
      t('slashDown', 'TURTLE SMASH!', c('hammerSmash')),
      t('spinSlash', 'GATOR SPEAR SPIN!', c('spearSweep')),
      t('uppercut', 'PREY HUNT!', c('earthSpike')),
      t('aerialRave', 'GREAT WARRIOR!', c('boulder', { at: 'sky', motion: 'drop' })),
      t('diveSlam', 'SPEAR METEOR!', c('meteor', { fit: 0.5 })),
    ],
    finisher: fin('BLACK SPEAR: GREAT HUNT!', c('boulder', { at: 'sky', motion: 'drop', fit: 0.65 }), c('quake')),
    ulti: ult('GREAT FAMILY WARRIOR'),
  },
  tower_climber: {
    school: 'tower',
    source: { work: 'Fate/stay night', character: 'Cu Chulainn' },
    techniques: [
      t('thrust', 'GAE BOLG!', c('gaeBolg', { at: 'hero', actorProxy: 'boss', fit: 0.55 }), c('shadowFlames', { fit: 0.4 })),
      t('spinSlash', 'LANCER SWEEP!', c('spearSweep')),
      t('rushJab', 'RUNE STONES!', c('runeCircle', { fit: 0.5 })),
      t('launcher', 'HOUND OF CULANN!', c('clawSwipe')),
      t('aerialRave', 'PIERCING SPEAR!', c('slashWipe', { at: 'screen', fit: 0.5 })),
      t('heelDrop', 'SOARING SPEAR!', c('arrow', { at: 'hero', travel: true })),
    ],
    finisher: fin('GAE BOLG: BARBED SPEAR!', c('slashWipe', { at: 'screen', fit: 0.65 }), c('arrow', { at: 'hero', travel: true })),
    ulti: ult('GAE BOLG: SOARING SPEAR OF PIERCING DEATH'),
  },
  spear_hero: {
    school: 'tower',
    source: { work: 'Tate no Yuusha', character: 'Kitamura Motoyasu' },
    techniques: [
      t('thrust', 'METEOR SPEAR!', c('meteorSpear')),
      t('spinSlash', 'SPIRAL STRIKE!', c('spearSweep')),
      t('slashUp', 'AIR STRIKE JAVELIN!', c('arrow', { at: 'hero', travel: true })),
      t('launcher', 'BRIONAC!', c('arcaneBeam', { at: 'hero' })),
      t('aerialRave', 'CHAIN SPEAR!', c('featherBurst', { fit: 0.55 })),
      t('diveSlam', 'GUNGNIR FALL!', c('shootingStars', { layer: 'back', at: 'screen', fit: 0.6 })),
    ],
    finisher: fin('METEOR SPEAR: FILO!', c('featherBurst', { fit: 0.65 }), c('arcaneBeam', { at: 'hero' })),
    ulti: ult('LOVE HUNTER: BRIONAC'),
  },
};
