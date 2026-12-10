// Khí Công & Tiểu Vũ Trụ — Dragon Ball, Saint Seiya, Sailor Moon. Power gathered, then released as light.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const COSMO: Record<string, HeroIdentityData> = {
  sun_saiyan: {
    school: 'ki',
    source: { work: 'Dragon Ball', character: 'Son Goku' },
    techniques: [
      t('kiBeam', 'KAMEHAMEHA!', c('arcaneBeam', { at: 'hero' })),
      t('slashUp', 'INSTANT TRANSMISSION!', c('poof'), c('bluntHit')),
      t('slashDown', 'KAIOKEN ATTACK!', c('critHit'), c('fireRing', { fit: 0.4 })),
      t('uppercut', 'DRAGON FIST!', c('fireBreath'), c('holyPillar', { fit: 0.4 })),
      t('aerialRave', 'ULTRA INSTINCT RUSH!', c('ricochet')),
      t('heelDrop', 'METEOR SMASH!', c('meteor', { fit: 0.5 })),
    ],
    finisher: fin('SUPER KAMEHAMEHA!', c('arcaneBeam', { at: 'hero' }), c('bigExplosion', { fit: 0.8 })),
    ulti: ult('SPIRIT BOMB'),
  },
  ki_master: {
    school: 'ki',
    source: { work: 'Dragon Ball', character: 'Vegeta' },
    techniques: [
      t('kiBeam', 'GALICK GUN!', c('arcaneBeam', { at: 'hero' })),
      t('rushJab', 'BIG BANG ATTACK!', c('plasmaShot', { at: 'hero', travel: true })),
      t('roundKick', 'PRIDE KICK!', c('boulder')),
      t('uppercut', 'FINAL IMPACT!', c('spiritFlame'), c('plasmaExplosion', { fit: 0.5 })),
      t('aerialRave', 'CONSECUTIVE ENERGY BLAST!', c('arcaneMissiles', { at: 'hero' })),
      t('diveSlam', 'FINAL EXPLOSION!', c('smallExplosion', { fit: 0.6 })),
    ],
    finisher: fin('FINAL FLASH!', c('arcaneBeam', { at: 'hero' }), c('plasmaExplosion')),
    ulti: ult('FINAL FLASH'),
  },
  pegasus_knight: {
    school: 'ki',
    source: { work: 'Saint Seiya', character: 'Pegasus Seiya' },
    techniques: [
      t('meteorFist', 'PEGASUS METEOR FIST!', c('starFall', { fit: 0.8 })),
      t('rushJab', 'PEGASUS ROLLING CRUSH!', c('bluntHit')),
      t('drillSpin', 'PEGASUS COMET FIST!', c('plasmaShot', { at: 'hero', travel: true })),
      t('uppercut', 'PEGASUS RISING!', c('starFall')),
      t('roundKick', 'COSMO BURST KICK!', c('fireworkBurst', { fit: 0.6 })),
      t('heelDrop', 'PEGASUS FALL!', c('starFall')),
    ],
    finisher: fin('PEGASUS SUISEI KEN!', c('starFall'), c('critHit')),
    ulti: ult('PEGASUS COMET FIST: SEVENTH SENSE'),
  },
  dragon_emperor: {
    school: 'ki',
    source: { work: 'Saint Seiya', character: 'Dragon Shiryu' },
    techniques: [
      t('dragonCoil', 'ROZAN SHO RYU HA!', c('tornado')),
      t('slashDown', 'EXCALIBUR!', c('heavyCleave')),
      t('slashFlat', 'DRAGON SHIELD!', c('parry')),
      t('thrust', 'ROZAN RYU HI SHO!', c('meleeThrust')),
      t('aerialRave', 'DRAGON CLAW!', c('clawSwipe')),
      t('diveSlam', 'DRAGON FALL!', c('quake')),
    ],
    finisher: fin('ROZAN HYAKU RYU HA!', c('tornado'), c('waveCrash')),
    ulti: ult('ROZAN HUNDRED DRAGONS'),
  },
  phoenix_saint: {
    school: 'ki',
    source: { work: 'Saint Seiya', character: 'Phoenix Ikki' },
    techniques: [
      t('slashFlat', 'PHOENIX WING!', c('featherBurst', { fit: 0.6 })),
      t('launcher', 'HOYOKU TENSHO!', c('fireTornado')),
      t('aerialRave', 'PHOENIX FLAPPING!', c('fireball', { at: 'hero', travel: true })),
      t('thrust', 'PHOENIX DEMON ILLUSION FIST!', c('fireBreath'), c('implosion', { fit: 0.4 })),
      t('roundKick', 'FLAME FEATHER KICK!', c('fireRing')),
      t('diveSlam', 'PHOENIX DIVE!', c('flamePillar')),
    ],
    finisher: fin('HOYOKU TENSHO: PHOENIX!', c('fireBreath', { at: 'hero' }), c('meteor', { fit: 0.8 })),
    ulti: ult('PHOENIX REBIRTH'),
  },
  moon_sailor: {
    school: 'stage',
    source: { work: 'Sailor Moon', character: 'Tsukino Usagi' },
    techniques: [
      t('tiaraDisc', 'MOON TIARA ACTION!', c('energyDisc', { at: 'hero', travel: true })),
      t('thrust', 'MOON HEALING ESCALATION!', c('healAoe', { at: 'floor', fit: 0.7 })),
      t('slashUp', 'MOON SPIRAL HEART ATTACK!', c('healingBloom', { fit: 0.6 })),
      t('uppercut', 'MOON PRINCESS HALATION!', c('holyPillar', { fit: 0.6 })),
      t('aerialRave', 'STARLIGHT HONEYMOON THERAPY KISS!', c('fireworkBurst', { fit: 0.6 })),
      t('heelDrop', 'MOON COSMIC POWER!', c('smite')),
    ],
    finisher: fin('SILVER CRYSTAL POWER!', c('holyPillar'), c('sunburst')),
    ulti: ult('MOON HEALING ESCALATION'),
  },
};
