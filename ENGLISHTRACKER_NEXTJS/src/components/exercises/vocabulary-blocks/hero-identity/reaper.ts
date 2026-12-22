// Tử Thần — Bleach, Soul Eater. Spirit pressure, released swords, black crescents and scythes.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const REAPER: Record<string, HeroIdentityData> = {
  soul_swordsman: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Kurosaki Ichigo' },
    techniques: [
      t('slashUp', 'SHUNPO!', c('getsuga', { at: 'hero', actorProxy: 'hero', palette: 'shadow' })),
      t('rushJab', 'HOLLOW MASK!', c('hexSigil', { fit: 0.5, palette: 'blood' })),
      t('slashDown', 'GETSUGA TENSHO!', c('energyDisc', { at: 'hero', travel: true, palette: 'cyber' })),
      t('quakeStomp', 'BANKAI: TENSA ZANGETSU!', c('shadowFlames', { at: 'floor', fit: 0.6, palette: 'shadow' })),
      t('aerialRave', 'GRAN REY CERO!', c('arcaneBeam', { at: 'hero', palette: 'blood' })),
      t('heelDrop', 'KUROI GETSUGA!', c('soulRise', { at: 'floor', palette: 'shadow', actorProxy: 'boss' })),
    ],
    finisher: fin('GETSUGA JUJISHO!', c('slashWipe', { at: 'screen', palette: 'shadow', fit: 0.7 }), c('darkExplosion', { palette: 'blood' })),
    ulti: ult('FINAL GETSUGA TENSHO: MUGETSU'),
  },
  dream_swordsman: {
    school: 'domain',
    source: { work: 'Bleach', character: 'Aizen Sosuke' },
    techniques: [
      t('slashDown', 'KYOKA SUIGETSU!', c('mirrorShatter', { layer: 'back', at: 'mid', palette: 'arcane' }), c('parry', { palette: 'ice' })),
      t('slashUp', 'HADO #63: RAIKOHO!', c('zapHit', { palette: 'electric' })),
      t('phantomDash', 'COMPLETE HYPNOSIS!', c('confused', { at: 'boss', actorProxy: 'boss', palette: 'arcane', fit: 0.6 })),
      t('launcher', 'HADO #88: HIRYU GEKIZOKU SHINTEN RAIHO!', c('lightningStrike', { palette: 'arcane' })),
      t('aerialRave', 'HADO #90: KUROHITSUGI!', c('blackHole', { fit: 0.6, palette: 'shadow' })),
      t('heelDrop', 'HOGYOKU!', c('voidOrb', { fit: 0.6, palette: 'arcane' })),
    ],
    finisher: fin('KUROHITSUGI: FULL INCANTATION!', c('shatterWipe', { at: 'screen', palette: 'ice', fit: 0.7 }), c('shatterDeath', { at: 'boss', actorProxy: 'boss', palette: 'arcane', fit: 0.7 })),
    ulti: ult('KYOKA SUIGETSU: COMPLETE HYPNOSIS'),
  },
  electric_cat: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Shihoin Yoruichi' },
    techniques: [
      t('rushJab', 'SHUNKO!', c('shunko', { at: 'hero', actorProxy: 'hero', palette: 'own', fit: 0.55 })),
      t('roundKick', 'FLASH CRY!', c('haste', { at: 'hero', actorProxy: 'hero', palette: 'arcane', fit: 0.5 }), c('zapHit', { palette: 'ember' })),
      t('spinSlash', 'RAIJIN SENKO!', c('chainLightning', { at: 'hero', palette: 'arcane' })),
      t('launcher', 'RAIJU SENKOCHO!', c('ballLightning', { fit: 0.6, palette: 'ember' })),
      t('aerialRave', 'FLASH GODDESS!', c('blinkOut', { at: 'hero', actorProxy: 'hero', palette: 'arcane' }), c('clawSwipe', { palette: 'ember' })),
      t('heelDrop', 'SHUNPO HEEL DROP!', c('thunderclap', { at: 'boss', actorProxy: 'boss', palette: 'arcane', fit: 0.55 })),
    ],
    finisher: fin('RAIJU: THUNDER BEAST!', c('lightningStrike', { palette: 'arcane' }), c('plasmaExplosion', { palette: 'ember' })),
    ulti: ult('SHUNKO: RAIJIN SENKOCHO'),
  },
  saw_berserker: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Zaraki Kenpachi' },
    techniques: [
      t('slashFlat', 'KENDO: KIRI!', c('zarakiCleave', { palette: 'gold' })),
      t('roundKick', 'BRUTE KICK!', c('rage', { at: 'hero', actorProxy: 'hero', palette: 'blood', fit: 0.55 })),
      t('drillSpin', 'JAGGED BLADE GRIND!', c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.55 })),
      t('launcher', 'BANKAI: NOZARASHI!', c('flyingSkull', { layer: 'back', at: 'mid', palette: 'gold' }), c('hammerSmash', { palette: 'blood' })),
      t('aerialRave', 'BELLS OF THE ELEVENTH!', c('slashWipe', { at: 'screen', palette: 'blood', fit: 0.5 })),
      t('diveSlam', 'NOZARASHI SPLIT!', c('quake', { palette: 'blood' })),
    ],
    finisher: fin('NOZARASHI: ONE CUT!', c('flyingSkull', { layer: 'back', at: 'mid', palette: 'gold', fit: 0.7 }), c('heavyCleave', { palette: 'blood' })),
    ulti: ult('BANKAI: NOZARASHI'),
  },
  void_reaper: {
    school: 'exorcist',
    source: { work: 'Soul Eater', character: 'Maka Albarn & Soul' },
    techniques: [
      t('spinSlash', 'WITCH HUNTER!', c('soulResonance', { palette: 'blood' })),
      t('slashUp', 'SOUL RESONANCE!', c('soulRise', { at: 'hero', actorProxy: 'hero', palette: 'bone', fit: 0.6 })),
      t('drillSpin', 'GENIE HUNTER!', c('eclipse', { layer: 'back', at: 'screen', palette: 'blood', fit: 0.6 })),
      t('launcher', 'KISHIN HUNTER!', c('shadowTendrils', { palette: 'blood' }), c('hexSigil', { fit: 0.5, palette: 'bone' })),
      t('aerialRave', 'MAKA CHOP!', c('voidOrb', { palette: 'blood' })),
      t('diveSlam', 'GRIGORI SOUL WINGS!', c('featherBurst', { fit: 0.6, palette: 'bone' })),
    ],
    finisher: fin('WITCH HUNTER: SOUL RESONANCE!', c('slashWipe', { at: 'screen', palette: 'blood', fit: 0.65 }), c('holyPillar', { palette: 'bone' })),
    ulti: ult('BLACK BLOOD: KISHIN HUNTER'),
  },
};
