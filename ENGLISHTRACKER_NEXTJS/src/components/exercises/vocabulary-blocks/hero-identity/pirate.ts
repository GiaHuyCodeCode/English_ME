// Hải Tặc — One Piece. Rubber fists, three swords, fire fists and kicks.
import { c, fin, t, ult, type HeroIdentityData } from './types';

const work = 'One Piece';

export const PIRATE: Record<string, HeroIdentityData> = {
  rubber_captain: {
    school: 'pirate',
    source: { work, character: 'Monkey D. Luffy' },
    techniques: [
      t('slashUp', 'GOMU GOMU NO PISTOL!', c('gomuGatling', { at: 'hero' })),
      t('roundKick', 'GOMU GOMU NO WHIP!', c('whipCrack')),
      t('slashDown', 'GOMU GOMU NO GATLING!', c('bulletTracer', { at: 'hero', travel: true })),
      t('uppercut', 'GEAR SECOND: JET BAZOOKA!', c('haste', { at: 'hero', actorProxy: 'hero', fit: 0.5 }), c('poof', { palette: 'smoke' })),
      t('aerialRave', 'RED HAWK!', c('fireball', { at: 'hero', motion: 'arc' })),
      t('diveSlam', 'GOMU GOMU NO ELEPHANT GUN!', c('hammerSmash')),
    ],
    finisher: fin("CONQUEROR'S HAKI!", c('empBlast'), c('confetti', { layer: 'back', at: 'screen', fit: 0.7 })),
    ulti: ult('GEAR FIFTH: BAJRANG GUN'),
  },
  three_sword: {
    school: 'pirate',
    source: { work, character: 'Roronoa Zoro' },
    techniques: [
      t('slashFlat', 'ONI GIRI!', c('oniGiri')),
      t('thrust', 'HYAKUHACHI POUND HO!', c('poundCannon', { at: 'hero' })),
      t('spinSlash', 'TORA GARI!', c('spinSlash')),
      t('tripleTornado', 'TATSUMAKI!', c('tornado')),
      t('aerialRave', 'KING OF HELL: ENMA!', c('spiritFlame', { at: 'hero' }), c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood' })),
      t('diveSlam', 'RENGOKU ONI GIRI!', c('oniGiri'), c('heavyLanding', { palette: 'heal', fit: 0.5 })),
    ],
    finisher: fin('ASURA: ICHIBUGIN!', c('asuraDemon', { fit: 0.9 }), c('critHit')),
    ulti: ult('KYUTORYU ASURA'),
  },
  flame_brawler: {
    school: 'pirate',
    source: { work, character: 'Portgas D. Ace' },
    techniques: [
      t('rushJab', 'HIKEN: FIRE FIST!', c('fireFist', { at: 'hero', travel: true })),
      t('thrust', 'HIGAN: FIRE GUN!', c('flare', { at: 'hero', motion: 'travel' })),
      t('roundKick', 'HIBASHIRA: FIRE PILLAR!', c('flamePillar', { fit: 0.5 })),
      t('quakeStomp', 'JUJIKA: FIRE CROSS!', c('fireRing', { at: 'floor' })),
      t('aerialRave', 'HOTARUBI: FIREFLIES!', c('fireflies', { layer: 'back', at: 'screen', fit: 0.6 })),
      t('heelDrop', 'KAGERO: HEAT HAZE!', c('burning', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
    ],
    finisher: fin('DAI ENKAI: ENTEI!', c('burnAway', { at: 'screen', fit: 0.65 }), c('dissolveBurn', { at: 'boss', actorProxy: 'boss', fit: 0.7 })),
    ulti: ult('DAI ENKAI: ENTEI'),
  },
  dumpling_chef: {
    school: 'pirate',
    source: { work, character: 'Vinsmoke Sanji' },
    techniques: [
      t('slashFlat', 'COLLIER!', c('diableJambe')),
      t('thrust', 'POITRINE!', c('fireBreath')),
      t('spinSlash', 'PARTY TABLE KICK COURSE!', c('fireTornado')),
      t('uppercut', 'ANTI-MANNER KICK COURSE!', c('flamethrower')),
      t('aerialRave', 'SKY WALK!', c('haste', { at: 'hero', actorProxy: 'hero', fit: 0.5 }), c('poof', { palette: 'smoke' })),
      t('heelDrop', 'DIABLE JAMBE: FLANCHET STRIKE!', c('burning', { at: 'boss', actorProxy: 'boss', fit: 0.6 })),
    ],
    finisher: fin('DIABLE JAMBE: HELL MEMORIES!', c('fireRing'), c('burnAway', { at: 'screen', fit: 0.7 })),
    ulti: ult('IFRIT JAMBE'),
  },
};
