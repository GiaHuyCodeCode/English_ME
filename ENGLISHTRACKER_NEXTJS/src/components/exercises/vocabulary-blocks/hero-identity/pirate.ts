// Hải Tặc — One Piece. Rubber fists, three swords, fire fists and kicks.
import { c, fin, t, u, ult, type HeroIdentity } from './types';

const work = 'One Piece';

export const PIRATE: Record<string, HeroIdentity> = {
  rubber_captain: {
    school: 'pirate',
    source: { work, character: 'Monkey D. Luffy' },
    techniques: [
      t('slashUp', 'GOMU GOMU NO PISTOL!', c('meleeThrust')),
      t('roundKick', 'GOMU GOMU NO WHIP!', c('whipCrack')),
      t('slashDown', 'GOMU GOMU NO GATLING!', c('bulletImpact')),
      t('uppercut', 'GEAR SECOND: JET BAZOOKA!', c('meleeUppercut'), c('poof', { palette: 'own' })),
      t('aerialRave', 'RED HAWK!', c('fireball', { at: 'hero', travel: true })),
      t('diveSlam', 'GOMU GOMU NO ELEPHANT GUN!', c('hammerSmash')),
    ],
    finisher: fin("CONQUEROR'S HAKI!", c('empBlast'), c('critHit')),
    ulti: ult('GEAR FIFTH: BAJRANG GUN',
      u(0.02, 'poof', { at: 'hero' }), u(0.25, 'cartoonPow', { at: 'hero' }), u(0.5, 'impactFrame'),
      u(0.53, 'hammerSmash', { dy: -30 }), u(0.65, 'bigExplosion', { shake: 5, fit: 1 })),
  },
  three_sword: {
    school: 'pirate',
    source: { work, character: 'Roronoa Zoro' },
    techniques: [
      t('slashFlat', 'ONI GIRI!', c('doubleSlash')),
      t('thrust', 'HYAKUHACHI POUND HO!', c('energyDisc', { at: 'hero', travel: true })),
      t('spinSlash', 'TORA GARI!', c('spinSlash')),
      t('tripleTornado', 'TATSUMAKI!', c('tornado')),
      t('aerialRave', 'SANZEN SEKAI!', c('heavyCleave')),
      t('diveSlam', 'RENGOKU ONI GIRI!', c('groundSlam')),
    ],
    finisher: fin('ASURA: ICHIBUGIN!', c('heavyCleave'), c('critHit')),
    ulti: ult('KYUTORYU ASURA',
      u(0.02, 'shadowFlames', { at: 'hero' }), u(0.3, 'heavyCleave', { dx: -20 }), u(0.5, 'impactFrame'),
      u(0.53, 'spinSlash'), u(0.66, 'critHit', { shake: 4 })),
  },
  flame_brawler: {
    school: 'pirate',
    source: { work, character: 'Portgas D. Ace' },
    techniques: [
      t('rushJab', 'HIKEN: FIRE FIST!', c('fireball', { at: 'hero', travel: true })),
      t('thrust', 'HIGAN: FIRE GUN!', c('arcaneMissiles', { at: 'hero' })),
      t('roundKick', 'HIBASHIRA: FIRE PILLAR!', c('flamePillar', { fit: 0.5 })),
      t('quakeStomp', 'JUJIKA: FIRE CROSS!', c('fireRing', { at: 'floor' })),
      t('aerialRave', 'HOTARUBI: FIREFLIES!', c('fireworkBurst', { fit: 0.6 })),
      t('heelDrop', 'KAGERO: HEAT HAZE!', c('flamethrower', { at: 'hero' })),
    ],
    finisher: fin('DAI ENKAI: ENTEI!', c('fireball', { at: 'hero', travel: true }), c('meteor', { fit: 0.8 })),
    ulti: ult('DAI ENKAI: ENTEI',
      u(0.02, 'spiritFlame', { at: 'hero' }), u(0.25, 'fireball', { at: 'hero', dy: -50, fit: 1.2 }), u(0.5, 'impactFrame'),
      u(0.53, 'meteor', { shake: 5 }), u(0.68, 'flamePillar')),
  },
  dumpling_chef: {
    school: 'pirate',
    source: { work, character: 'Vinsmoke Sanji' },
    techniques: [
      t('slashFlat', 'COLLIER!', c('bluntHit')),
      t('thrust', 'POITRINE!', c('meleeThrust')),
      t('spinSlash', 'PARTY TABLE KICK COURSE!', c('spinSlash')),
      t('uppercut', 'ANTI-MANNER KICK COURSE!', c('meleeUppercut')),
      t('aerialRave', 'SKY WALK!', c('poof')),
      t('heelDrop', 'DIABLE JAMBE: FLANCHET STRIKE!', c('flamePillar', { fit: 0.6 })),
    ],
    finisher: fin('DIABLE JAMBE: HELL MEMORIES!', c('fireRing'), c('smallExplosion', { fit: 0.8 })),
    ulti: ult('IFRIT JAMBE',
      u(0.02, 'fireRing', { at: 'hero' }), u(0.3, 'flamethrower', { at: 'hero' }), u(0.5, 'impactFrame'),
      u(0.53, 'meteor', { dy: -10 }), u(0.65, 'fireTornado', { shake: 3 })),
  },
};
