// Tháp Thần & Thương — Tower of God, Fate, Shield Hero. Shinsu, spears and lances.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const TOWER: Record<string, HeroIdentityData> = {
  tower_bam: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Twenty-Fifth Bam' },
    techniques: [
      t('thrust', 'SHINSU BAANG!', c('slayerWave', { at: 'hero', travel: true, fit: 0.4, palette: 'water' })),
      t('rushJab', 'SHINSU MYUN!', c('waterJet', { at: 'hero', palette: 'water' })),
      t('spinSlash', 'GREEN APRIL!', c('butterfly', { layer: 'back', at: 'mid', palette: 'cyber' }), c('vineWhip', { palette: 'heal' })),
      t('quakeStomp', 'SHINSU SOO!', c('whirlpool', { at: 'floor', palette: 'water' })),
      t('aerialRave', 'THORN FRAGMENT!', c('thorns', { palette: 'blood' })),
      t('diveSlam', 'BLACK MARCH!', c('fountain', { at: 'floor', palette: 'water' }), c('darkExplosion', { fit: 0.5, palette: 'blood' })),
    ],
    finisher: fin('BLACK MARCH: SHINSU BLAST!', c('butterfly', { layer: 'back', at: 'mid', palette: 'cyber', fit: 0.65 }), c('waterJet', { at: 'hero', palette: 'water' })),
    ulti: ult('IRREGULAR: SHINSU CONTROL'),
  },
  tower_khun: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Khun Aguero Agnis' },
    techniques: [
      t('thrust', 'BLUE LIGHTNING SPEAR!', c('iceLanceRain', { at: 'hero', travel: true, palette: 'ice' })),
      t('slashFlat', 'FLOWER OF THUNDER!', c('jellyfish', { layer: 'back', at: 'mid', palette: 'electric' }), c('chainLightning', { at: 'hero', palette: 'electric' })),
      t('slashUp', 'BLUE ICE BLADE!', c('crystalShard', { at: 'mid', palette: 'ice' }), c('iceCrystal', { fit: 0.5, palette: 'ice' })),
      t('launcher', 'LIGHTHOUSE STRIKE!', c('hologram', { layer: 'back', at: 'boss', palette: 'cyber', fit: 0.55 }), c('laserBolt', { at: 'hero', travel: true, palette: 'ice' })),
      t('aerialRave', 'FROZEN THUNDER!', c('freeze', { at: 'boss', actorProxy: 'boss', palette: 'ice', fit: 0.55 })),
      t('heelDrop', 'BLUE SPEAR DROP!', c('laserGrid', { at: 'floor', palette: 'ice', fit: 0.55 })),
    ],
    finisher: fin('FLOWER OF THUNDER: BLOOM!', c('hologram', { layer: 'back', at: 'boss', palette: 'cyber', fit: 0.65 }), c('iceShatter', { palette: 'ice' })),
    ulti: ult('KHUN STRATEGY: THUNDER BLOOM'),
  },
  tower_rak: {
    school: 'tower',
    source: { work: 'Tower of God', character: 'Rak Wraithraiser' },
    techniques: [
      t('thrust', 'BLACK SPEAR!', c('thunderSpear', { palette: 'stone' })),
      t('slashDown', 'TURTLE SMASH!', c('hammerSmash', { palette: 'earth' })),
      t('spinSlash', 'GATOR SPEAR SPIN!', c('spearSweep', { palette: 'earth' })),
      t('uppercut', 'PREY HUNT!', c('earthSpike', { palette: 'stone' })),
      t('aerialRave', 'GREAT WARRIOR!', c('boulder', { at: 'sky', motion: 'drop', palette: 'stone' })),
      t('diveSlam', 'SPEAR METEOR!', c('meteor', { fit: 0.5, palette: 'earth' })),
    ],
    finisher: fin('BLACK SPEAR: GREAT HUNT!', c('boulder', { at: 'sky', motion: 'drop', palette: 'stone', fit: 0.65 }), c('quake', { palette: 'earth' })),
    ulti: ult('GREAT FAMILY WARRIOR'),
  },
  tower_climber: {
    school: 'tower',
    source: { work: 'Fate/stay night', character: 'Cu Chulainn' },
    techniques: [
      t('thrust', 'GAE BOLG!', c('gaeBolg', { at: 'hero', actorProxy: 'boss', palette: 'blood', fit: 0.55 }), c('shadowFlames', { fit: 0.4, palette: 'blood' })),
      t('spinSlash', 'LANCER SWEEP!', c('spearSweep', { palette: 'blood' })),
      t('rushJab', 'RUNE STONES!', c('runeCircle', { fit: 0.5, palette: 'blood' })),
      t('launcher', 'HOUND OF CULANN!', c('clawSwipe', { palette: 'arcane' })),
      t('aerialRave', 'PIERCING SPEAR!', c('slashWipe', { at: 'screen', palette: 'blood', fit: 0.5 })),
      t('heelDrop', 'SOARING SPEAR!', c('arrow', { at: 'hero', travel: true, palette: 'blood' })),
    ],
    finisher: fin('GAE BOLG: BARBED SPEAR!', c('slashWipe', { at: 'screen', palette: 'blood', fit: 0.65 }), c('arrow', { at: 'hero', travel: true, palette: 'blood' })),
    ulti: ult('GAE BOLG: SOARING SPEAR OF PIERCING DEATH'),
  },
  spear_hero: {
    school: 'tower',
    source: { work: 'Tate no Yuusha', character: 'Kitamura Motoyasu' },
    techniques: [
      t('thrust', 'METEOR SPEAR!', c('meteorSpear', { palette: 'gold' })),
      t('spinSlash', 'SPIRAL STRIKE!', c('spearSweep', { palette: 'volt' })),
      t('slashUp', 'AIR STRIKE JAVELIN!', c('arrow', { at: 'hero', travel: true, palette: 'gold' })),
      t('launcher', 'BRIONAC!', c('arcaneBeam', { at: 'hero', palette: 'gold' })),
      t('aerialRave', 'CHAIN SPEAR!', c('featherBurst', { fit: 0.55, palette: 'gold' })),
      t('diveSlam', 'GUNGNIR FALL!', c('shootingStars', { layer: 'back', at: 'screen', palette: 'gold', fit: 0.6 })),
    ],
    finisher: fin('METEOR SPEAR: FILO!', c('featherBurst', { palette: 'gold', fit: 0.65 }), c('arcaneBeam', { at: 'hero', palette: 'volt' })),
    ulti: ult('LOVE HUNTER: BRIONAC'),
  },
};
