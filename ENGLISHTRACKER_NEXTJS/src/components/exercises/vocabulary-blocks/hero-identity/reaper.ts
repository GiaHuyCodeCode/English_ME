// Tử Thần — Bleach, Soul Eater. Spirit pressure, released swords, black crescents and scythes.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const REAPER: Record<string, HeroIdentityData> = {
  soul_swordsman: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Kurosaki Ichigo' },
    techniques: [
      t('slashUp', 'SHUNPO!', c('getsuga', { at: 'hero', actorProxy: 'hero' })),
      t('rushJab', 'HOLLOW MASK!', c('hexSigil', { fit: 0.5 })),
      t('slashDown', 'GETSUGA TENSHO!', c('energyDisc', { at: 'hero', travel: true })),
      t('quakeStomp', 'BANKAI: TENSA ZANGETSU!', c('shadowFlames', { at: 'floor', fit: 0.6 })),
      t('aerialRave', 'GRAN REY CERO!', c('arcaneBeam', { at: 'hero' })),
      t('heelDrop', 'KUROI GETSUGA!', c('soulRise', { at: 'floor', actorProxy: 'boss' })),
    ],
    finisher: fin('GETSUGA JUJISHO!', c('slashWipe', { at: 'screen', fit: 0.7 }), c('darkExplosion')),
    ulti: ult('FINAL GETSUGA TENSHO: MUGETSU'),
  },
  dream_swordsman: {
    school: 'domain',
    source: { work: 'Bleach', character: 'Aizen Sosuke' },
    techniques: [
      t('slashDown', 'KYOKA SUIGETSU!', c('mirrorShatter', { layer: 'back', at: 'mid' }), c('parry')),
      t('slashUp', 'HADO #63: RAIKOHO!', c('zapHit')),
      t('phantomDash', 'COMPLETE HYPNOSIS!', c('confused', { at: 'boss', actorProxy: 'boss', fit: 0.6 })),
      t('launcher', 'HADO #88: HIRYU GEKIZOKU SHINTEN RAIHO!', c('lightningStrike')),
      t('aerialRave', 'HADO #90: KUROHITSUGI!', c('blackHole', { fit: 0.6 })),
      t('heelDrop', 'HOGYOKU!', c('voidOrb', { fit: 0.6 })),
    ],
    finisher: fin('KUROHITSUGI: FULL INCANTATION!', c('shatterWipe', { at: 'screen', fit: 0.7 }), c('shatterDeath', { at: 'boss', actorProxy: 'boss', fit: 0.7 })),
    ulti: ult('KYOKA SUIGETSU: COMPLETE HYPNOSIS'),
  },
  electric_cat: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Shihoin Yoruichi' },
    techniques: [
      t('rushJab', 'SHUNKO!', c('shunko', { at: 'hero', actorProxy: 'hero', palette: 'own', fit: 0.55 })),
      t('roundKick', 'FLASH CRY!', c('haste', { at: 'hero', actorProxy: 'hero', fit: 0.5 }), c('zapHit')),
      t('spinSlash', 'RAIJIN SENKO!', c('chainLightning', { at: 'hero' })),
      t('launcher', 'RAIJU SENKOCHO!', c('ballLightning', { fit: 0.6 })),
      t('aerialRave', 'FLASH GODDESS!', c('blinkOut', { at: 'hero', actorProxy: 'hero' }), c('clawSwipe')),
      t('heelDrop', 'SHUNPO HEEL DROP!', c('thunderclap', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
    ],
    finisher: fin('RAIJU: THUNDER BEAST!', c('lightningStrike'), c('plasmaExplosion')),
    ulti: ult('SHUNKO: RAIJIN SENKOCHO'),
  },
  saw_berserker: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Zaraki Kenpachi' },
    techniques: [
      t('slashFlat', 'KENDO: KIRI!', c('zarakiCleave')),
      t('roundKick', 'BRUTE KICK!', c('rage', { at: 'hero', actorProxy: 'hero', fit: 0.55 })),
      t('drillSpin', 'JAGGED BLADE GRIND!', c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.55 })),
      t('launcher', 'BANKAI: NOZARASHI!', c('flyingSkull', { layer: 'back', at: 'mid' }), c('hammerSmash')),
      t('aerialRave', 'BELLS OF THE ELEVENTH!', c('slashWipe', { at: 'screen', fit: 0.5 })),
      t('diveSlam', 'NOZARASHI SPLIT!', c('quake')),
    ],
    finisher: fin('NOZARASHI: ONE CUT!', c('flyingSkull', { layer: 'back', at: 'mid', fit: 0.7 }), c('heavyCleave')),
    ulti: ult('BANKAI: NOZARASHI'),
  },
  void_reaper: {
    school: 'exorcist',
    source: { work: 'Soul Eater', character: 'Maka Albarn & Soul' },
    techniques: [
      t('spinSlash', 'WITCH HUNTER!', c('soulResonance')),
      t('slashUp', 'SOUL RESONANCE!', c('soulRise', { at: 'hero', actorProxy: 'hero', fit: 0.6 })),
      t('drillSpin', 'GENIE HUNTER!', c('eclipse', { layer: 'back', at: 'screen', fit: 0.6 })),
      t('launcher', 'KISHIN HUNTER!', c('shadowTendrils'), c('hexSigil', { fit: 0.5 })),
      t('aerialRave', 'MAKA CHOP!', c('voidOrb')),
      t('diveSlam', 'GRIGORI SOUL WINGS!', c('featherBurst', { fit: 0.6 })),
    ],
    finisher: fin('WITCH HUNTER: SOUL RESONANCE!', c('slashWipe', { at: 'screen', fit: 0.65 }), c('holyPillar')),
    ulti: ult('BLACK BLOOD: KISHIN HUNTER'),
  },
};
