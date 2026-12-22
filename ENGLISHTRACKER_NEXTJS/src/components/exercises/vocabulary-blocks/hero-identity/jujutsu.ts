// Chú Thuật & Trừ Tà — Jujutsu Kaisen, Inuyasha, Ao no Exorcist. Cursed energy, domains, seals.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const JUJUTSU: Record<string, HeroIdentityData> = {
  infinity_sorcerer: {
    school: 'domain',
    source: { work: 'Jujutsu Kaisen', character: 'Gojo Satoru' },
    techniques: [
      t('hollowOrb', 'HOLLOW PURPLE!', c('hollowPurple', { palette: 'own', at: 'hero' })),
      t('thrust', 'CURSED TECHNIQUE LAPSE: BLUE!', c('lapseBlue', { palette: 'own', at: 'boss' })),
      t('rushJab', 'INFINITY!', c('shieldBlock', { palette: 'cyber', at: 'hero', actorProxy: 'hero' })),
      t('uppercut', 'REVERSAL: RED!', c('plasmaExplosion', { palette: 'blood', fit: 0.6 })),
      t('aerialRave', 'BLACK FLASH!', c('zapHit', { palette: 'blood' }), c('critHit', { palette: 'shadow' })),
      t('heelDrop', 'SIX EYES!', c('eyeball', { palette: 'cyber', layer: 'back', at: 'hero' }), c('blinkOut', { palette: 'cyber', at: 'hero', actorProxy: 'hero' })),
    ],
    finisher: fin('HOLLOW TECHNIQUE: PURPLE!', c('hollowPurple', { palette: 'own', at: 'hero' })),
    ulti: ult('DOMAIN EXPANSION: UNLIMITED VOID'),
  },
  abyss_king: {
    school: 'domain',
    source: { work: 'Jujutsu Kaisen', character: 'Ryomen Sukuna' },
    techniques: [
      t('slashDown', 'DISMANTLE!', c('dismantle', { at: 'screen', fit: 0.5 }), c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.5 })),
      t('quakeStomp', 'MALEVOLENT SHRINE!', c('hexSigil', { at: 'floor', layer: 'back', fit: 0.6 }), c('flyingSkull', { layer: 'back', at: 'mid' })),
      t('spinSlash', 'CLEAVE!', c('cursed', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
      t('slashFlat', 'WORLD-CUTTING SLASH!', c('heavyCleave')),
      t('drillSpin', 'BLACK FLASH BARRAGE!', c('hitFlash', { at: 'boss', actorProxy: 'boss' }), c('critHit')),
      t('heelDrop', 'FUGA: OPEN!', c('flamePillar')),
    ],
    finisher: fin('FURNACE: OPEN!', c('slashWipe', { at: 'screen', fit: 0.65 }), c('fireTornado')),
    ulti: ult('DOMAIN EXPANSION: MALEVOLENT SHRINE'),
  },
  shadow_summoner: {
    school: 'clan',
    source: { work: 'Jujutsu Kaisen', character: 'Fushiguro Megumi' },
    techniques: [
      t('shadowRise', 'TEN SHADOWS: DIVINE DOGS!', c('divineDogs', { at: 'floor' })),
      t('slashFlat', 'NUE!', c('bird', { layer: 'back', at: 'mid' }), c('zapHit')),
      t('thrust', 'TOAD!', c('frog', { layer: 'back', at: 'floor' }), c('whipCrack')),
      t('phantomDash', 'SHADOW SWAMP!', c('shadowTendrils', { fit: 0.6 })),
      t('aerialRave', 'MAX ELEPHANT!', c('geyser', { fit: 0.6 })),
      t('heelDrop', 'GREAT SERPENT!', c('snake', { layer: 'back', at: 'floor' }), c('earthSpike')),
    ],
    finisher: fin('CHIMERA SHADOW GARDEN!', c('halo', { at: 'hero', actorProxy: 'hero', fit: 0.65 }), c('holyPillar')),
    ulti: ult('DIVINE GENERAL MAHORAGA'),
  },
  spirit_medium: {
    school: 'exorcist',
    source: { work: 'Inuyasha', character: 'Miroku' },
    techniques: [
      t('slashDown', 'SACRED SUTRA!', c('windTunnel', { fit: 0.6 })),
      t('thrust', 'SHAKUJO STRIKE!', c('curse', { at: 'boss', actorProxy: 'boss', fit: 0.55 }), c('smite')),
      t('spinSlash', 'SUTRA BARRIER!', c('runeCircle', { fit: 0.6 }), c('tornado', { fit: 0.5 })),
      t('uppercut', 'EXORCISM SEAL!', c('smite', { fit: 0.6 }), c('blackHole', { fit: 0.5 })),
      t('aerialRave', 'SPIRITUAL SUTRAS!', c('arcaneMissiles', { at: 'hero' }), c('windTunnel', { fit: 0.5 })),
      t('heelDrop', 'SACRED ARROW!', c('arrow', { at: 'hero', travel: true }), c('holyPillar')),
    ],
    finisher: fin('KAZAANA!', c('curse', { at: 'boss', actorProxy: 'boss', fit: 0.65 }), c('windTunnel', { fit: 0.75 })),
    ulti: ult('KAZAANA: WIND TUNNEL'),
  },
  blue_exorcist: {
    school: 'exorcist',
    source: { work: 'Ao no Exorcist', character: 'Okumura Rin' },
    techniques: [
      t('thrust', 'KURIKARA DRAW!', c('blueFlames', { layer: 'back', at: 'hero' }), c('spiritFlame', { fit: 0.5 })),
      t('rushJab', 'BLUE FLAME BURST!', c('flamethrower', { at: 'hero' })),
      t('slashUp', "SATAN'S FLAME SLASH!", c('burning', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
      t('launcher', 'BLUE FLAME PILLAR!', c('flamePillar')),
      t('aerialRave', 'EXORCISM BLADE DANCE!', c('spiritFlame')),
      t('heelDrop', 'KURIKARA: DOWNWARD FLAME!', c('fireRing')),
    ],
    finisher: fin('KURIKARA: CROSS OF FLAMES!', c('burnAway', { at: 'screen', fit: 0.65 }), c('flamePillar')),
    ulti: ult("BLUE NIGHT: SATAN'S FLAME"),
  },
};
