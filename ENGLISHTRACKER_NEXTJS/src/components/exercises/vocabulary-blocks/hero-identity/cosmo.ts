// Khí Công & Tiểu Vũ Trụ — Dragon Ball, Saint Seiya, Sailor Moon. Power gathered, then released as light.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const COSMO: Record<string, HeroIdentityData> = {
  sun_saiyan: {
    school: 'ki',
    source: { work: 'Dragon Ball', character: 'Son Goku' },
    techniques: [
      t('kiBeam', 'KAMEHAMEHA!', c('kamehameha', { at: 'hero', palette: 'electric' })),
      t('slashUp', 'INSTANT TRANSMISSION!', c('blinkOut', { at: 'hero', actorProxy: 'hero', palette: 'gold' }), c('bluntHit', { palette: 'gold' })),
      t('slashDown', 'KAIOKEN ATTACK!', c('rage', { at: 'hero', actorProxy: 'hero', palette: 'blood', fit: 0.5 }), c('fireRing', { fit: 0.4, palette: 'blood' })),
      t('uppercut', 'DRAGON FIST!', c('chargeUp', { at: 'hero', actorProxy: 'hero', palette: 'gold' }), c('holyPillar', { fit: 0.4, palette: 'gold' })),
      t('aerialRave', 'ULTRA INSTINCT RUSH!', c('xpOrb', { at: 'mid', layer: 'back', palette: 'cyber' })),
      t('heelDrop', 'METEOR SMASH!', c('meteor', { fit: 0.5, palette: 'gold' })),
    ],
    finisher: fin('SUPER KAMEHAMEHA!', c('godRays', { at: 'screen', layer: 'back', palette: 'gold', fit: 0.7 }), c('plasmaExplosion', { palette: 'electric', fit: 0.75 })),
    ulti: ult('SPIRIT BOMB'),
  },
  ki_master: {
    school: 'ki',
    source: { work: 'Dragon Ball', character: 'Vegeta' },
    techniques: [
      t('kiBeam', 'GALICK GUN!', c('finalFlash', { at: 'hero', palette: 'arcane' })),
      t('rushJab', 'BIG BANG ATTACK!', c('plasmaShot', { at: 'hero', travel: true, palette: 'electric' })),
      t('roundKick', 'PRIDE KICK!', c('electrified', { at: 'hero', actorProxy: 'hero', palette: 'arcane', fit: 0.5 }), c('boulder', { palette: 'gold' })),
      t('uppercut', 'FINAL IMPACT!', c('rage', { at: 'hero', actorProxy: 'hero', palette: 'arcane', fit: 0.5 }), c('plasmaExplosion', { fit: 0.5, palette: 'gold' })),
      t('aerialRave', 'CONSECUTIVE ENERGY BLAST!', c('arcaneMissiles', { at: 'hero', palette: 'arcane' })),
      t('diveSlam', 'FINAL EXPLOSION!', c('chargeUp', { at: 'hero', actorProxy: 'hero', palette: 'gold' }), c('smallExplosion', { fit: 0.5, palette: 'gold' })),
    ],
    finisher: fin('FINAL FLASH!', c('diamondWipe', { at: 'screen', palette: 'arcane', fit: 0.65 }), c('arcaneBeam', { at: 'hero', palette: 'gold' })),
    ulti: ult('FINAL FLASH'),
  },
  pegasus_knight: {
    school: 'ki',
    source: { work: 'Saint Seiya', character: 'Pegasus Seiya' },
    techniques: [
      t('meteorFist', 'PEGASUS METEOR FIST!', c('pegasusMeteor', { layer: 'back', at: 'screen', palette: 'electric', fit: 0.65 }), c('starFall', { fit: 0.65, palette: 'gold' })),
      t('rushJab', 'PEGASUS ROLLING CRUSH!', c('powerStar', { at: 'mid', palette: 'electric' })),
      t('drillSpin', 'PEGASUS COMET FIST!', c('plasmaShot', { at: 'hero', travel: true, palette: 'gold' })),
      t('uppercut', 'PEGASUS RISING!', c('bulletTracer', { at: 'hero', travel: true, palette: 'gold' })),
      t('roundKick', 'COSMO BURST KICK!', c('fireworkBurst', { fit: 0.6, palette: 'electric' })),
      t('heelDrop', 'PEGASUS FALL!', c('starFall', { palette: 'gold' })),
    ],
    finisher: fin('PEGASUS SUISEI KEN!', c('starIris', { at: 'screen', palette: 'gold', fit: 0.65 }), c('smite', { palette: 'electric' })),
    ulti: ult('PEGASUS COMET FIST: SEVENTH SENSE'),
  },
  dragon_emperor: {
    school: 'ki',
    source: { work: 'Saint Seiya', character: 'Dragon Shiryu' },
    techniques: [
      t('dragonCoil', 'ROZAN SHO RYU HA!', c('rozanDragon', { at: 'floor', palette: 'heal' }), c('geyser', { palette: 'heal' })),
      t('slashDown', 'EXCALIBUR!', c('slashWipe', { at: 'screen', palette: 'gold', fit: 0.55 }), c('heavyCleave', { palette: 'gold' })),
      t('slashFlat', 'DRAGON SHIELD!', c('shieldBlock', { at: 'hero', actorProxy: 'hero', palette: 'heal' })),
      t('thrust', 'ROZAN RYU HI SHO!', c('divineShield', { at: 'hero', actorProxy: 'hero', palette: 'heal', fit: 0.55 })),
      t('aerialRave', 'DRAGON CLAW!', c('waterJet', { at: 'hero', palette: 'heal' })),
      t('diveSlam', 'DRAGON FALL!', c('quake', { palette: 'earth' })),
    ],
    finisher: fin('ROZAN HYAKU RYU HA!', c('waterfall', { at: 'floor', palette: 'heal', fit: 0.7 }), c('waveCrash', { palette: 'gold' })),
    ulti: ult('ROZAN HUNDRED DRAGONS'),
  },
  phoenix_saint: {
    school: 'ki',
    source: { work: 'Saint Seiya', character: 'Phoenix Ikki' },
    techniques: [
      t('slashFlat', 'PHOENIX WING!', c('phoenixWings', { layer: 'back', at: 'mid', palette: 'fire' }), c('featherBurst', { fit: 0.6, palette: 'fire' })),
      t('launcher', 'HOYOKU TENSHO!', c('fireTornado', { palette: 'fire' })),
      t('aerialRave', 'PHOENIX FLAPPING!', c('fireball', { at: 'hero', travel: true, palette: 'ember' })),
      t('thrust', 'PHOENIX DEMON ILLUSION FIST!', c('confused', { at: 'boss', actorProxy: 'boss', palette: 'neon', fit: 0.6 })),
      t('roundKick', 'FLAME FEATHER KICK!', c('resurrection', { at: 'hero', actorProxy: 'hero', palette: 'fire', fit: 0.6 })),
      t('diveSlam', 'PHOENIX DIVE!', c('flamePillar', { palette: 'ember' })),
    ],
    finisher: fin('HOYOKU TENSHO: PHOENIX!', c('burnAway', { at: 'screen', palette: 'fire', fit: 0.65 }), c('fireTornado', { palette: 'neon' })),
    ulti: ult('PHOENIX REBIRTH'),
  },
  moon_sailor: {
    school: 'stage',
    source: { work: 'Sailor Moon', character: 'Tsukino Usagi' },
    techniques: [
      t('tiaraDisc', 'MOON TIARA ACTION!', c('moonTiara', { at: 'hero', travel: true, palette: 'gold' })),
      t('thrust', 'MOON HEALING ESCALATION!', c('healAoe', { at: 'floor', fit: 0.7, palette: 'neon' })),
      t('slashUp', 'MOON SPIRAL HEART ATTACK!', c('powerStar', { at: 'mid', palette: 'holy' }), c('healingBloom', { fit: 0.5, palette: 'neon' })),
      t('uppercut', 'MOON PRINCESS HALATION!', c('halo', { at: 'hero', actorProxy: 'hero', palette: 'gold', fit: 0.6 })),
      t('aerialRave', 'STARLIGHT HONEYMOON THERAPY KISS!', c('blessing', { at: 'hero', actorProxy: 'hero', palette: 'neon', fit: 0.6 })),
      t('heelDrop', 'MOON COSMIC POWER!', c('shootingStars', { layer: 'back', at: 'screen', palette: 'holy', fit: 0.6 })),
    ],
    finisher: fin('SILVER CRYSTAL POWER!', c('starIris', { at: 'screen', palette: 'holy', fit: 0.65 }), c('sunburst', { palette: 'neon' })),
    ulti: ult('MOON HEALING ESCALATION'),
  },
};
