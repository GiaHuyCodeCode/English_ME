// Hải Tặc — One Piece. Rubber fists, three swords, fire fists and kicks.
import { c, fin, t, ult, type HeroIdentityData } from './types';

const work = 'One Piece';

export const PIRATE: Record<string, HeroIdentityData> = {
  rubber_captain: {
    school: 'pirate',
    source: { work, character: 'Monkey D. Luffy' },
    techniques: [
      t('slashUp', 'GOMU GOMU NO PISTOL!', c('gomuGatling', { at: 'hero', palette: 'blood' })),
      t('roundKick', 'GOMU GOMU NO WHIP!', c('whipCrack', { palette: 'blood' })),
      t('slashDown', 'GOMU GOMU NO GATLING!', c('bulletTracer', { at: 'hero', travel: true, palette: 'ember' })),
      t('uppercut', 'GEAR SECOND: JET BAZOOKA!', c('haste', { at: 'hero', actorProxy: 'hero', palette: 'blood', fit: 0.5 }), c('poof', { palette: 'smoke' })),
      t('aerialRave', 'RED HAWK!', c('fireball', { at: 'hero', motion: 'arc', palette: 'fire' })),
      t('diveSlam', 'GOMU GOMU NO ELEPHANT GUN!', c('hammerSmash', { palette: 'blood' })),
    ],
    finisher: fin("CONQUEROR'S HAKI!", c('empBlast', { palette: 'blood' }), c('confetti', { palette: 'gold', layer: 'back', at: 'screen', fit: 0.7 })),
    ulti: ult('GEAR FIFTH: BAJRANG GUN'),
  },
  three_sword: {
    school: 'pirate',
    source: { work, character: 'Roronoa Zoro' },
    techniques: [
      t('slashFlat', 'ONI GIRI!', c('oniGiri', { palette: 'heal' })),
      t('thrust', 'HYAKUHACHI POUND HO!', c('poundCannon', { at: 'hero', palette: 'heal' })),
      t('spinSlash', 'TORA GARI!', c('spinSlash', { palette: 'leaf' })),
      t('tripleTornado', 'TATSUMAKI!', c('tornado', { palette: 'heal' })),
      t('aerialRave', 'KING OF HELL: ENMA!', c('spiritFlame', { palette: 'shadow', at: 'hero' }), c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood' })),
      t('diveSlam', 'RENGOKU ONI GIRI!', c('oniGiri', { palette: 'leaf' }), c('heavyLanding', { palette: 'heal', fit: 0.5 })),
    ],
    finisher: fin('ASURA: ICHIBUGIN!', c('asuraDemon', { palette: 'heal', fit: 0.9 }), c('critHit', { palette: 'blood' })),
    ulti: ult('KYUTORYU ASURA'),
  },
  flame_brawler: {
    school: 'pirate',
    source: { work, character: 'Portgas D. Ace' },
    techniques: [
      t('rushJab', 'HIKEN: FIRE FIST!', c('fireFist', { at: 'hero', travel: true, palette: 'fire' })),
      t('thrust', 'HIGAN: FIRE GUN!', c('flare', { at: 'hero', motion: 'travel', palette: 'lava' })),
      t('roundKick', 'HIBASHIRA: FIRE PILLAR!', c('flamePillar', { fit: 0.5, palette: 'fire' })),
      t('quakeStomp', 'JUJIKA: FIRE CROSS!', c('fireRing', { at: 'floor', palette: 'lava' })),
      t('aerialRave', 'HOTARUBI: FIREFLIES!', c('fireflies', { layer: 'back', at: 'screen', palette: 'fire', fit: 0.6 })),
      t('heelDrop', 'KAGERO: HEAT HAZE!', c('burning', { at: 'boss', actorProxy: 'boss', palette: 'fire', fit: 0.55 })),
    ],
    finisher: fin('DAI ENKAI: ENTEI!', c('burnAway', { at: 'screen', palette: 'lava', fit: 0.65 }), c('dissolveBurn', { at: 'boss', actorProxy: 'boss', palette: 'fire', fit: 0.7 })),
    ulti: ult('DAI ENKAI: ENTEI'),
  },
  dumpling_chef: {
    school: 'pirate',
    source: { work, character: 'Vinsmoke Sanji' },
    techniques: [
      t('slashFlat', 'COLLIER!', c('diableJambe', { palette: 'fire' })),
      t('thrust', 'POITRINE!', c('fireBreath', { palette: 'fire' })),
      t('spinSlash', 'PARTY TABLE KICK COURSE!', c('fireTornado', { palette: 'fire' })),
      t('uppercut', 'ANTI-MANNER KICK COURSE!', c('flamethrower', { palette: 'ember' })),
      t('aerialRave', 'SKY WALK!', c('haste', { at: 'hero', actorProxy: 'hero', palette: 'cyber', fit: 0.5 }), c('poof', { palette: 'smoke' })),
      t('heelDrop', 'DIABLE JAMBE: FLANCHET STRIKE!', c('burning', { at: 'boss', actorProxy: 'boss', palette: 'fire', fit: 0.6 })),
    ],
    finisher: fin('DIABLE JAMBE: HELL MEMORIES!', c('fireRing', { palette: 'fire' }), c('burnAway', { palette: 'electric', at: 'screen', fit: 0.7 })),
    ulti: ult('IFRIT JAMBE'),
  },
};
