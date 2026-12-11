// Nhẫn Thuật — Naruto. Smoke, clones, chakra spheres and lightning in the hand.
import { c, fin, t, ult, type HeroIdentityData } from './types';

const work = 'Naruto';

export const NINJA: Record<string, HeroIdentityData> = {
  spiral_ninja: {
    school: 'chakra',
    source: { work, character: 'Namikaze Minato' },
    techniques: [
      t('phantomDash', 'FLYING THUNDER GOD!', c('sparkArc', { at: 'hero' }), c('zapHit')),
      t('rushJab', 'KUNAI BARRAGE!', c('daggerFlurry')),
      t('slashUp', 'FLYING RAIJIN SLASH!', c('swordSlash')),
      t('spiralOrb', 'RASENGAN!', c('arcaneOrb', { fit: 0.7 })),
      t('aerialRave', 'TELEPORT BARRAGE!', c('empBlast')),
      t('heelDrop', 'SPACE-TIME BARRIER!', c('portal', { at: 'floor', fit: 0.6 })),
    ],
    finisher: fin('FLYING THUNDER GOD: SECOND STEP!', c('arcaneOrb'), c('plasmaExplosion')),
    ulti: ult('FLYING THUNDER GOD: RASENGAN'),
  },
  nine_tails: {
    school: 'chakra',
    source: { work, character: 'Uzumaki Naruto' },
    techniques: [
      t('cloneRush', 'SHADOW CLONE JUTSU!', c('poof'), c('bulletImpact')),
      t('slashFlat', 'UZUMAKI BARRAGE!', c('daggerFlurry')),
      t('slashDown', 'KURAMA CHAKRA CLAW!', c('clawSwipe')),
      t('spiralOrb', 'ODAMA RASENGAN!', c('arcaneOrb'), c('manaBurst', { fit: 0.5 })),
      t('aerialRave', 'NARUTO UZUMAKI BARRAGE!', c('magicMissile')),
      t('diveSlam', 'TAILED BEAST BOMB!', c('voidOrb', { fit: 0.5 }), c('smallExplosion', { fit: 0.5 })),
    ],
    finisher: fin('RASENSHURIKEN!', c('energyDisc', { at: 'hero', travel: true }), c('tornado')),
    ulti: ult('SAGE ART: RASENSHURIKEN'),
  },
  storm_avenger: {
    school: 'chakra',
    source: { work, character: 'Uchiha Sasuke' },
    techniques: [
      t('chidoriLance', 'CHIDORI!', c('chainLightning', { at: 'hero' })),
      t('slashFlat', 'CHIDORI SWORD!', c('chainLightning'), c('zapHit')),
      t('slashUp', "LION'S BARRAGE!", c('empBlast')),
      t('launcher', 'CHIDORI SHARP SPEAR!', c('lightningStrike', { fit: 0.4 })),
      t('aerialRave', 'FIRE STYLE: PHOENIX FLOWER!', c('fireball', { at: 'hero', travel: true })),
      t('heelDrop', 'AMATERASU!', c('shadowFlames')),
    ],
    finisher: fin("INDRA'S ARROW!", c('arcaneBeam', { at: 'hero' }), c('lightningStrike')),
    ulti: ult('KIRIN'),
  },
  scarlet_sharingan: {
    school: 'chakra',
    source: { work, character: 'Hatake Kakashi' },
    techniques: [
      t('slashUp', 'WHITE LIGHT CHAKRA SABRE!', c('swordSlash')),
      t('chidoriLance', 'RAIKIRI!', c('chainLightning', { at: 'hero' }), c('zapHit')),
      t('slashDown', 'LIGHTNING HOUND!', c('clawSwipe')),
      t('quakeStomp', 'EARTH STYLE: MUD WALL!', c('earthSpike')),
      t('aerialRave', 'SHARINGAN COPY BARRAGE!', c('daggerFlurry')),
      t('diveSlam', 'PURPLE LIGHTNING!', c('lightningStrike')),
    ],
    finisher: fin('KAMUI!', c('blackHole', { fit: 0.7 }), c('implosion')),
    ulti: ult('KAMUI RAIKIRI'),
  },
  beast_tamer: {
    school: 'clan',
    source: { work, character: 'Inuzuka Kiba' },
    techniques: [
      t('rushJab', 'FANG OVER FANG!', c('clawSwipe')),
      t('uppercut', 'PASSING FANG!', c('hitSpark')),
      t('roundKick', 'DYNAMIC MARKING!', c('acidSplash', { palette: 'own' })),
      t('slashDown', 'BEAST HUMAN CLONE!', c('poof'), c('clawSwipe')),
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
      t('slashDown', 'SUPER BEAST IMITATING DRAWING!', c('shadowTendrils', { fit: 0.6 })),
      t('slashUp', 'INK SNAKES!', c('vineWhip')),
      t('launcher', 'INK LIONS!', c('clawSwipe')),
      t('phantomDash', 'INK MIST!', c('poisonCloud', { fit: 0.6 })),
      t('spinSlash', 'INK BIRDS!', c('arcaneMissiles', { at: 'hero' })),
      t('diveSlam', 'INK SEAL!', c('hexSigil', { fit: 0.6 })),
    ],
    finisher: fin('SECRET TECHNIQUE: INK DRAGON!', c('shadowTendrils'), c('darkExplosion')),
    ulti: ult('SUPER BEAST SCROLL: INK DRAGON'),
  },
  insect_shifter: {
    school: 'clan',
    source: { work, character: 'Aburame Shino' },
    techniques: [
      t('slashFlat', 'PARASITIC INSECTS!', c('poisonCloud', { fit: 0.6 })),
      t('thrust', 'INSECT CLONE!', c('poof')),
      t('drillSpin', 'BUG SWARM DRILL!', c('tornado', { fit: 0.6 })),
      t('uppercut', 'INSECT JAR TECHNIQUE!', c('sporeBurst', { fit: 0.6 })),
      t('aerialRave', 'SECRET TECHNIQUE: INSECT SPHERE!', c('blizzardVortex', { fit: 0.6 })),
      t('diveSlam', 'HIDDEN INSECT SWARM!', c('graspingHands')),
    ],
    finisher: fin('KIKAICHU SWARM!', c('poisonCloud'), c('sporeBurst')),
    ulti: ult('INSECT SPHERE: HIDDEN SWARM'),
  },
  sprout_guardian: {
    school: 'clan',
    source: { work, character: 'Senju Hashirama' },
    techniques: [
      t('slashFlat', 'WOOD RELEASE: SMOTHERING BINDING!', c('vineWhip')),
      t('thrust', 'WOOD SPIKES!', c('thorns', { at: 'hero' })),
      t('spinSlash', 'DEEP FOREST EMERGENCE!', c('rootSnare')),
      t('launcher', 'WOOD DRAGON!', c('earthSpike')),
      t('aerialRave', 'GREAT FOREST CANOPY!', c('leafStorm', { fit: 0.6 })),
      t('diveSlam', 'WOOD HUMAN!', c('hammerSmash')),
    ],
    finisher: fin('WOOD RELEASE: WOOD DRAGON!', c('earthSpike'), c('vineWhip')),
    ulti: ult('SAGE ART: TRUE SEVERAL THOUSAND HANDS'),
  },
};
