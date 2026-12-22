// Nhẫn Thuật — Naruto. Smoke, clones, chakra spheres and lightning in the hand.
import { c, fin, t, ult, type HeroIdentityData } from './types';

const work = 'Naruto';

export const NINJA: Record<string, HeroIdentityData> = {
  spiral_ninja: {
    school: 'chakra',
    source: { work, character: 'Namikaze Minato' },
    techniques: [
      t('phantomDash', 'FLYING THUNDER GOD!', c('flyingRaijin', { at: 'hero', actorProxy: 'hero' }), c('blinkIn', { at: 'boss', actorProxy: 'hero', delay: 0.12 })),
      t('rushJab', 'KUNAI BARRAGE!', c('daggerFlurry')),
      t('slashUp', 'FLYING RAIJIN SLASH!', c('swordSlash')),
      t('spiralOrb', 'RASENGAN!', c('arcaneOrb', { fit: 0.7 })),
      t('aerialRave', 'TELEPORT BARRAGE!', c('teleporterPad', { at: 'floor' })),
      t('heelDrop', 'SPACE-TIME BARRIER!', c('portal', { at: 'floor', fit: 0.6 })),
    ],
    finisher: fin('FLYING THUNDER GOD: SECOND STEP!', c('slashWipe', { at: 'screen', fit: 0.65 }), c('ballLightning')),
    ulti: ult('FLYING THUNDER GOD: RASENGAN'),
  },
  nine_tails: {
    school: 'chakra',
    source: { work, character: 'Uzumaki Naruto' },
    techniques: [
      t('cloneRush', 'SHADOW CLONE JUTSU!', c('rasengan'), c('bulletImpact')),
      t('slashFlat', 'UZUMAKI BARRAGE!', c('frog', { layer: 'back', at: 'floor' }), c('bluntHit')),
      t('slashDown', 'KURAMA CHAKRA CLAW!', c('rage', { at: 'hero', actorProxy: 'hero', fit: 0.5 }), c('clawSwipe')),
      t('spiralOrb', 'ODAMA RASENGAN!', c('arcaneOrb'), c('manaBurst', { fit: 0.5 })),
      t('aerialRave', 'NARUTO UZUMAKI BARRAGE!', c('chargeUp', { at: 'hero', actorProxy: 'hero' })),
      t('diveSlam', 'TAILED BEAST BOMB!', c('voidOrb', { fit: 0.5 }), c('smallExplosion', { fit: 0.5 })),
    ],
    finisher: fin('RASENSHURIKEN!', c('energyDisc', { at: 'hero', travel: true }), c('tornado')),
    ulti: ult('SAGE ART: RASENSHURIKEN'),
  },
  storm_avenger: {
    school: 'chakra',
    source: { work, character: 'Uchiha Sasuke' },
    techniques: [
      t('chidoriLance', 'CHIDORI!', c('kirin', { at: 'hero' })),
      t('slashFlat', 'CHIDORI SWORD!', c('eyeball', { layer: 'back', at: 'hero' }), c('zapHit')),
      t('slashUp', "LION'S BARRAGE!", c('snake', { layer: 'back', at: 'floor' }), c('empBlast')),
      t('launcher', 'CHIDORI SHARP SPEAR!', c('lightningStrike', { fit: 0.4 })),
      t('aerialRave', 'FIRE STYLE: PHOENIX FLOWER!', c('fireball', { at: 'hero', travel: true })),
      t('heelDrop', 'AMATERASU!', c('spiritFlame'), c('burning', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
    ],
    finisher: fin("INDRA'S ARROW!", c('stormCloud', { at: 'screen', layer: 'back', fit: 0.7 }), c('thunderclap', { actorProxy: 'boss', fit: 0.7 })),
    ulti: ult('KIRIN'),
  },
  scarlet_sharingan: {
    school: 'chakra',
    source: { work, character: 'Hatake Kakashi' },
    techniques: [
      t('slashUp', 'WHITE LIGHT CHAKRA SABRE!', c('kamui')),
      t('chidoriLance', 'RAIKIRI!', c('electrified', { at: 'hero', actorProxy: 'hero', fit: 0.55 }), c('zapHit')),
      t('slashDown', 'LIGHTNING HOUND!', c('clawSwipe')),
      t('quakeStomp', 'EARTH STYLE: MUD WALL!', c('earthSpike', { palette: 'earth' })),
      t('aerialRave', 'SHARINGAN COPY BARRAGE!', c('eyeball', { layer: 'back', at: 'hero' }), c('blinkIn', { at: 'boss', actorProxy: 'hero' })),
      t('diveSlam', 'PURPLE LIGHTNING!', c('lightningStrike')),
    ],
    finisher: fin('KAMUI!', c('iris', { at: 'screen', fit: 0.65 }), c('blackHole', { fit: 0.7 })),
    ulti: ult('KAMUI RAIKIRI'),
  },
  beast_tamer: {
    school: 'clan',
    source: { work, character: 'Inuzuka Kiba' },
    techniques: [
      t('rushJab', 'FANG OVER FANG!', c('gatsuga', { at: 'hero' })),
      t('uppercut', 'PASSING FANG!', c('haste', { at: 'hero', actorProxy: 'hero', fit: 0.5 })),
      t('roundKick', 'DYNAMIC MARKING!', c('acidSplash')),
      t('slashDown', 'BEAST HUMAN CLONE!', c('smokeBomb', { palette: 'dust', fit: 0.5 }), c('clawSwipe')),
      t('aerialRave', 'GATSUGA!', c('tornado', { fit: 0.5 })),
      t('heelDrop', 'FANG WOLF FANG!', c('groundSlam')),
    ],
    finisher: fin('TWIN-HEADED WOLF!', c('tornado'), c('critHit')),
    ulti: ult('GAROUGA: WOLF FANG OVER FANG'),
  },
  ink_painter: {
    school: 'clan',
    source: { work, character: 'Sai' },
    techniques: [
      t('slashDown', 'SUPER BEAST IMITATING DRAWING!', c('inkBeasts', { at: 'hero', layer: 'back' }), c('shadowTendrils', { fit: 0.6 })),
      t('slashUp', 'INK SNAKES!', c('vineWhip')),
      t('launcher', 'INK LIONS!', c('clawSwipe')),
      t('phantomDash', 'INK MIST!', c('pixelDissolve', { at: 'screen', fit: 0.5 })),
      t('spinSlash', 'INK BIRDS!', c('bird', { layer: 'back', at: 'mid' }), c('arcaneMissiles', { at: 'hero' })),
      t('diveSlam', 'INK SEAL!', c('hexSigil', { fit: 0.6 })),
    ],
    finisher: fin('SECRET TECHNIQUE: INK DRAGON!', c('pixelDissolve', { at: 'screen', fit: 0.65 }), c('darkExplosion')),
    ulti: ult('SUPER BEAST SCROLL: INK DRAGON'),
  },
  insect_shifter: {
    school: 'clan',
    source: { work, character: 'Aburame Shino' },
    techniques: [
      t('slashFlat', 'PARASITIC INSECTS!', c('kikaichu', { layer: 'back', at: 'screen', fit: 0.6 }), c('poisonCloud', { fit: 0.5 })),
      t('thrust', 'INSECT CLONE!', c('poof'), c('lifeSteal', { at: 'boss', actorProxy: 'boss' })),
      t('drillSpin', 'BUG SWARM DRILL!', c('tornado', { fit: 0.6 })),
      t('uppercut', 'INSECT JAR TECHNIQUE!', c('sporeBurst', { fit: 0.6 })),
      t('aerialRave', 'SECRET TECHNIQUE: INSECT SPHERE!', c('toxicPuddle', { at: 'floor' })),
      t('diveSlam', 'HIDDEN INSECT SWARM!', c('poisoned', { at: 'boss', actorProxy: 'boss', fit: 0.6 })),
    ],
    finisher: fin('KIKAICHU SWARM!', c('lifeSteal', { at: 'boss', actorProxy: 'boss', fit: 0.7 }), c('sporeBurst')),
    ulti: ult('INSECT SPHERE: HIDDEN SWARM'),
  },
  sprout_guardian: {
    school: 'clan',
    source: { work, character: 'Senju Hashirama' },
    techniques: [
      t('slashFlat', 'WOOD RELEASE: SMOTHERING BINDING!', c('deepForest')),
      t('thrust', 'WOOD SPIKES!', c('thorns', { at: 'hero' })),
      t('spinSlash', 'DEEP FOREST EMERGENCE!', c('rootSnare', { actorProxy: 'boss' })),
      t('launcher', 'WOOD DRAGON!', c('earthSpike', { palette: 'wood' })),
      t('aerialRave', 'GREAT FOREST CANOPY!', c('leafStorm', { fit: 0.6 })),
      t('diveSlam', 'WOOD HUMAN!', c('halo', { layer: 'back', at: 'hero', actorProxy: 'hero', fit: 0.6 }), c('hammerSmash')),
    ],
    finisher: fin('WOOD RELEASE: WOOD DRAGON!', c('halo', { at: 'hero', actorProxy: 'hero', fit: 0.65 }), c('earthSpike', { palette: 'wood' })),
    ulti: ult('SAGE ART: TRUE SEVERAL THOUSAND HANDS'),
  },
};
