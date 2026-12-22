// Nhẫn Thuật — Naruto. Smoke, clones, chakra spheres and lightning in the hand.
import { c, fin, t, ult, type HeroIdentityData } from './types';

const work = 'Naruto';

export const NINJA: Record<string, HeroIdentityData> = {
  spiral_ninja: {
    school: 'chakra',
    source: { work, character: 'Namikaze Minato' },
    techniques: [
      t('phantomDash', 'FLYING THUNDER GOD!', c('flyingRaijin', { at: 'hero', actorProxy: 'hero', palette: 'gold' }), c('blinkIn', { at: 'boss', actorProxy: 'hero', palette: 'electric', delay: 0.12 })),
      t('rushJab', 'KUNAI BARRAGE!', c('daggerFlurry', { palette: 'gold' })),
      t('slashUp', 'FLYING RAIJIN SLASH!', c('swordSlash', { palette: 'electric' })),
      t('spiralOrb', 'RASENGAN!', c('arcaneOrb', { fit: 0.7, palette: 'electric' })),
      t('aerialRave', 'TELEPORT BARRAGE!', c('teleporterPad', { at: 'floor', palette: 'electric' })),
      t('heelDrop', 'SPACE-TIME BARRIER!', c('portal', { at: 'floor', fit: 0.6, palette: 'electric' })),
    ],
    finisher: fin('FLYING THUNDER GOD: SECOND STEP!', c('slashWipe', { at: 'screen', palette: 'electric', fit: 0.65 }), c('ballLightning', { palette: 'gold' })),
    ulti: ult('FLYING THUNDER GOD: RASENGAN'),
  },
  nine_tails: {
    school: 'chakra',
    source: { work, character: 'Uzumaki Naruto' },
    techniques: [
      t('cloneRush', 'SHADOW CLONE JUTSU!', c('rasengan', { palette: 'smoke' }), c('bulletImpact', { palette: 'gold' })),
      t('slashFlat', 'UZUMAKI BARRAGE!', c('frog', { layer: 'back', at: 'floor', palette: 'ember' }), c('bluntHit', { palette: 'gold' })),
      t('slashDown', 'KURAMA CHAKRA CLAW!', c('rage', { at: 'hero', actorProxy: 'hero', palette: 'gold', fit: 0.5 }), c('clawSwipe', { palette: 'ember' })),
      t('spiralOrb', 'ODAMA RASENGAN!', c('arcaneOrb', { palette: 'electric' }), c('manaBurst', { fit: 0.5, palette: 'electric' })),
      t('aerialRave', 'NARUTO UZUMAKI BARRAGE!', c('chargeUp', { at: 'hero', actorProxy: 'hero', palette: 'gold' })),
      t('diveSlam', 'TAILED BEAST BOMB!', c('voidOrb', { fit: 0.5, palette: 'shadow' }), c('smallExplosion', { fit: 0.5, palette: 'ember' })),
    ],
    finisher: fin('RASENSHURIKEN!', c('energyDisc', { at: 'hero', travel: true, palette: 'electric' }), c('tornado', { palette: 'gold' })),
    ulti: ult('SAGE ART: RASENSHURIKEN'),
  },
  storm_avenger: {
    school: 'chakra',
    source: { work, character: 'Uchiha Sasuke' },
    techniques: [
      t('chidoriLance', 'CHIDORI!', c('kirin', { at: 'hero', palette: 'electric' })),
      t('slashFlat', 'CHIDORI SWORD!', c('eyeball', { layer: 'back', at: 'hero', palette: 'blood' }), c('zapHit', { palette: 'electric' })),
      t('slashUp', "LION'S BARRAGE!", c('snake', { layer: 'back', at: 'floor', palette: 'shadow' }), c('empBlast', { palette: 'electric' })),
      t('launcher', 'CHIDORI SHARP SPEAR!', c('lightningStrike', { fit: 0.4, palette: 'electric' })),
      t('aerialRave', 'FIRE STYLE: PHOENIX FLOWER!', c('fireball', { at: 'hero', travel: true, palette: 'fire' })),
      t('heelDrop', 'AMATERASU!', c('spiritFlame', { palette: 'shadow' }), c('burning', { at: 'boss', actorProxy: 'boss', palette: 'shadow', fit: 0.55 })),
    ],
    finisher: fin("INDRA'S ARROW!", c('stormCloud', { at: 'screen', layer: 'back', palette: 'electric', fit: 0.7 }), c('thunderclap', { actorProxy: 'boss', palette: 'electric', fit: 0.7 })),
    ulti: ult('KIRIN'),
  },
  scarlet_sharingan: {
    school: 'chakra',
    source: { work, character: 'Hatake Kakashi' },
    techniques: [
      t('slashUp', 'WHITE LIGHT CHAKRA SABRE!', c('kamui', { palette: 'electric' })),
      t('chidoriLance', 'RAIKIRI!', c('electrified', { at: 'hero', actorProxy: 'hero', palette: 'electric', fit: 0.55 }), c('zapHit', { palette: 'electric' })),
      t('slashDown', 'LIGHTNING HOUND!', c('clawSwipe', { palette: 'electric' })),
      t('quakeStomp', 'EARTH STYLE: MUD WALL!', c('earthSpike', { palette: 'earth' })),
      t('aerialRave', 'SHARINGAN COPY BARRAGE!', c('eyeball', { layer: 'back', at: 'hero', palette: 'blood' }), c('blinkIn', { at: 'boss', actorProxy: 'hero', palette: 'electric' })),
      t('diveSlam', 'PURPLE LIGHTNING!', c('lightningStrike', { palette: 'arcane' })),
    ],
    finisher: fin('KAMUI!', c('iris', { at: 'screen', palette: 'arcane', fit: 0.65 }), c('blackHole', { fit: 0.7, palette: 'arcane' })),
    ulti: ult('KAMUI RAIKIRI'),
  },
  beast_tamer: {
    school: 'clan',
    source: { work, character: 'Inuzuka Kiba' },
    techniques: [
      t('rushJab', 'FANG OVER FANG!', c('gatsuga', { at: 'hero', palette: 'dust' })),
      t('uppercut', 'PASSING FANG!', c('haste', { at: 'hero', actorProxy: 'hero', palette: 'ember', fit: 0.5 })),
      t('roundKick', 'DYNAMIC MARKING!', c('acidSplash', { palette: 'gold' })),
      t('slashDown', 'BEAST HUMAN CLONE!', c('smokeBomb', { palette: 'dust', fit: 0.5 }), c('clawSwipe', { palette: 'ember' })),
      t('aerialRave', 'GATSUGA!', c('tornado', { fit: 0.5, palette: 'dust' })),
      t('heelDrop', 'FANG WOLF FANG!', c('groundSlam', { palette: 'ember' })),
    ],
    finisher: fin('TWIN-HEADED WOLF!', c('tornado', { palette: 'ember' }), c('critHit', { palette: 'dust' })),
    ulti: ult('GAROUGA: WOLF FANG OVER FANG'),
  },
  ink_painter: {
    school: 'clan',
    source: { work, character: 'Sai' },
    techniques: [
      t('slashDown', 'SUPER BEAST IMITATING DRAWING!', c('inkBeasts', { at: 'hero', layer: 'back', palette: 'smoke' }), c('shadowTendrils', { fit: 0.6, palette: 'smoke' })),
      t('slashUp', 'INK SNAKES!', c('vineWhip', { palette: 'smoke' })),
      t('launcher', 'INK LIONS!', c('clawSwipe', { palette: 'bone' })),
      t('phantomDash', 'INK MIST!', c('pixelDissolve', { at: 'screen', palette: 'smoke', fit: 0.5 })),
      t('spinSlash', 'INK BIRDS!', c('bird', { layer: 'back', at: 'mid', palette: 'smoke' }), c('arcaneMissiles', { at: 'hero', palette: 'bone' })),
      t('diveSlam', 'INK SEAL!', c('hexSigil', { fit: 0.6, palette: 'smoke' })),
    ],
    finisher: fin('SECRET TECHNIQUE: INK DRAGON!', c('pixelDissolve', { at: 'screen', palette: 'smoke', fit: 0.65 }), c('darkExplosion', { palette: 'bone' })),
    ulti: ult('SUPER BEAST SCROLL: INK DRAGON'),
  },
  insect_shifter: {
    school: 'clan',
    source: { work, character: 'Aburame Shino' },
    techniques: [
      t('slashFlat', 'PARASITIC INSECTS!', c('kikaichu', { layer: 'back', at: 'screen', palette: 'poison', fit: 0.6 }), c('poisonCloud', { fit: 0.5, palette: 'shadow' })),
      t('thrust', 'INSECT CLONE!', c('poof', { palette: 'shadow' }), c('lifeSteal', { at: 'boss', actorProxy: 'boss', palette: 'poison' })),
      t('drillSpin', 'BUG SWARM DRILL!', c('tornado', { fit: 0.6, palette: 'shadow' })),
      t('uppercut', 'INSECT JAR TECHNIQUE!', c('sporeBurst', { fit: 0.6, palette: 'poison' })),
      t('aerialRave', 'SECRET TECHNIQUE: INSECT SPHERE!', c('toxicPuddle', { at: 'floor', palette: 'poison' })),
      t('diveSlam', 'HIDDEN INSECT SWARM!', c('poisoned', { at: 'boss', actorProxy: 'boss', palette: 'poison', fit: 0.6 })),
    ],
    finisher: fin('KIKAICHU SWARM!', c('lifeSteal', { at: 'boss', actorProxy: 'boss', palette: 'poison', fit: 0.7 }), c('sporeBurst', { palette: 'shadow' })),
    ulti: ult('INSECT SPHERE: HIDDEN SWARM'),
  },
  sprout_guardian: {
    school: 'clan',
    source: { work, character: 'Senju Hashirama' },
    techniques: [
      t('slashFlat', 'WOOD RELEASE: SMOTHERING BINDING!', c('deepForest', { palette: 'wood' })),
      t('thrust', 'WOOD SPIKES!', c('thorns', { at: 'hero', palette: 'leaf' })),
      t('spinSlash', 'DEEP FOREST EMERGENCE!', c('rootSnare', { palette: 'wood', actorProxy: 'boss' })),
      t('launcher', 'WOOD DRAGON!', c('earthSpike', { palette: 'wood' })),
      t('aerialRave', 'GREAT FOREST CANOPY!', c('leafStorm', { fit: 0.6, palette: 'leaf' })),
      t('diveSlam', 'WOOD HUMAN!', c('halo', { layer: 'back', at: 'hero', actorProxy: 'hero', palette: 'gold', fit: 0.6 }), c('hammerSmash', { palette: 'wood' })),
    ],
    finisher: fin('WOOD RELEASE: WOOD DRAGON!', c('halo', { at: 'hero', actorProxy: 'hero', palette: 'gold', fit: 0.65 }), c('earthSpike', { palette: 'wood' })),
    ulti: ult('SAGE ART: TRUE SEVERAL THOUSAND HANDS'),
  },
};
