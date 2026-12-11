// Chú Thuật & Trừ Tà — Jujutsu Kaisen, Inuyasha, Ao no Exorcist. Cursed energy, domains, seals.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const JUJUTSU: Record<string, HeroIdentityData> = {
  infinity_sorcerer: {
    school: 'domain',
    source: { work: 'Jujutsu Kaisen', character: 'Gojo Satoru' },
    techniques: [
      t('hollowOrb', 'HOLLOW PURPLE!', c('voidOrb')),
      t('thrust', 'CURSED TECHNIQUE LAPSE: BLUE!', c('implosion')),
      t('rushJab', 'INFINITY!', c('forceField', { fit: 0.6 })),
      t('uppercut', 'REVERSAL: RED!', c('plasmaExplosion', { fit: 0.6 })),
      t('aerialRave', 'BLACK FLASH!', c('zapHit'), c('critHit')),
      t('heelDrop', 'MAXIMUM OUTPUT!', c('parry')),
    ],
    finisher: fin('HOLLOW TECHNIQUE: PURPLE!', c('voidOrb'), c('arcaneBeam', { at: 'hero' })),
    ulti: ult('DOMAIN EXPANSION: UNLIMITED VOID'),
  },
  abyss_king: {
    school: 'domain',
    source: { work: 'Jujutsu Kaisen', character: 'Ryomen Sukuna' },
    techniques: [
      t('slashDown', 'DISMANTLE!', c('fireBreath')),
      t('quakeStomp', 'MALEVOLENT SHRINE!', c('hexSigil', { at: 'floor', fit: 0.6 })),
      t('spinSlash', 'CLEAVE!', c('spiritFlame')),
      t('slashFlat', 'WORLD-CUTTING SLASH!', c('heavyCleave')),
      t('drillSpin', 'BLACK FLASH BARRAGE!', c('critHit')),
      t('heelDrop', 'FUGA: OPEN!', c('flamePillar')),
    ],
    finisher: fin('FURNACE: OPEN!', c('fireball', { at: 'hero', travel: true }), c('flamePillar')),
    ulti: ult('DOMAIN EXPANSION: MALEVOLENT SHRINE'),
  },
  shadow_summoner: {
    school: 'clan',
    source: { work: 'Jujutsu Kaisen', character: 'Fushiguro Megumi' },
    techniques: [
      t('shadowRise', 'TEN SHADOWS: DIVINE DOGS!', c('graspingHands')),
      t('slashFlat', 'NUE!', c('zapHit')),
      t('thrust', 'TOAD!', c('whipCrack')),
      t('phantomDash', 'SHADOW SWAMP!', c('shadowTendrils', { fit: 0.6 })),
      t('aerialRave', 'MAX ELEPHANT!', c('geyser', { palette: 'own', fit: 0.6 })),
      t('heelDrop', 'GREAT SERPENT!', c('earthSpike')),
    ],
    finisher: fin('CHIMERA SHADOW GARDEN!', c('shadowTendrils'), c('darkExplosion')),
    ulti: ult('DIVINE GENERAL MAHORAGA'),
  },
  spirit_medium: {
    school: 'exorcist',
    source: { work: 'Inuyasha', character: 'Miroku' },
    techniques: [
      t('slashDown', 'SACRED SUTRA!', c('hexSigil', { fit: 0.6 })),
      t('thrust', 'SHAKUJO STRIKE!', c('meleeThrust')),
      t('spinSlash', 'SUTRA BARRIER!', c('runeCircle', { fit: 0.6 })),
      t('uppercut', 'EXORCISM SEAL!', c('smite', { fit: 0.6 })),
      t('aerialRave', 'SPIRITUAL SUTRAS!', c('arcaneMissiles', { at: 'hero' })),
      t('heelDrop', 'SACRED ARROW!', c('arrow', { at: 'hero', travel: true })),
    ],
    finisher: fin('KAZAANA!', c('implosion'), c('tornado')),
    ulti: ult('KAZAANA: WIND TUNNEL'),
  },
  blue_exorcist: {
    school: 'exorcist',
    source: { work: 'Ao no Exorcist', character: 'Okumura Rin' },
    techniques: [
      t('thrust', 'KURIKARA DRAW!', c('fireBreath'), c('spiritFlame', { fit: 0.5 })),
      t('rushJab', 'BLUE FLAME BURST!', c('flamethrower', { at: 'hero' })),
      t('slashUp', "SATAN'S FLAME SLASH!", c('flamethrower')),
      t('launcher', 'BLUE FLAME PILLAR!', c('flamePillar')),
      t('aerialRave', 'EXORCISM BLADE DANCE!', c('spiritFlame')),
      t('heelDrop', 'KURIKARA: DOWNWARD FLAME!', c('fireRing')),
    ],
    finisher: fin('KURIKARA: CROSS OF FLAMES!', c('doubleSlash'), c('flamePillar')),
    ulti: ult("BLUE NIGHT: SATAN'S FLAME"),
  },
};
