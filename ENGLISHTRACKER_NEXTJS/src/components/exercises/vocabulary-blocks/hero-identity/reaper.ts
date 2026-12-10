// Tử Thần — Bleach, Soul Eater. Spirit pressure, released swords, black crescents and scythes.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const REAPER: Record<string, HeroIdentityData> = {
  soul_swordsman: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Kurosaki Ichigo' },
    techniques: [
      t('slashUp', 'SHUNPO!', c('doubleSlash')),
      t('rushJab', 'HOLLOW MASK!', c('hexSigil', { fit: 0.5 })),
      t('slashDown', 'GETSUGA TENSHO!', c('energyDisc', { at: 'hero', travel: true })),
      t('quakeStomp', 'BANKAI: TENSA ZANGETSU!', c('shadowFlames', { at: 'floor', fit: 0.6 })),
      t('aerialRave', 'GRAN REY CERO!', c('arcaneBeam', { at: 'hero' })),
      t('heelDrop', 'KUROI GETSUGA!', c('soulDrain')),
    ],
    finisher: fin('GETSUGA JUJISHO!', c('doubleSlash'), c('darkExplosion')),
    ulti: ult('FINAL GETSUGA TENSHO: MUGETSU'),
  },
  dream_swordsman: {
    school: 'domain',
    source: { work: 'Bleach', character: 'Aizen Sosuke' },
    techniques: [
      t('slashDown', 'KYOKA SUIGETSU!', c('swordSlash'), c('parry')),
      t('slashUp', 'HADO #63: RAIKOHO!', c('zapHit')),
      t('phantomDash', 'COMPLETE HYPNOSIS!', c('iceShatter')),
      t('launcher', 'HADO #88: HIRYU GEKIZOKU SHINTEN RAIHO!', c('lightningStrike')),
      t('aerialRave', 'HADO #90: KUROHITSUGI!', c('blackHole', { fit: 0.6 })),
      t('heelDrop', 'HOGYOKU!', c('voidOrb', { fit: 0.6 })),
    ],
    finisher: fin('KUROHITSUGI: FULL INCANTATION!', c('blackHole'), c('implosion')),
    ulti: ult('KYOKA SUIGETSU: COMPLETE HYPNOSIS'),
  },
  electric_cat: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Shihoin Yoruichi' },
    techniques: [
      t('rushJab', 'SHUNKO!', c('zapHit')),
      t('roundKick', 'FLASH CRY!', c('boulder'), c('zapHit')),
      t('spinSlash', 'RAIJIN SENKO!', c('chainLightning', { at: 'hero' })),
      t('launcher', 'RAIJU SENKOCHO!', c('ballLightning', { fit: 0.6 })),
      t('aerialRave', 'FLASH GODDESS!', c('clawSwipe')),
      t('heelDrop', 'SHUNPO HEEL DROP!', c('groundSlam')),
    ],
    finisher: fin('RAIJU: THUNDER BEAST!', c('lightningStrike'), c('critHit')),
    ulti: ult('SHUNKO: RAIJIN SENKOCHO'),
  },
  saw_berserker: {
    school: 'bankai',
    source: { work: 'Bleach', character: 'Zaraki Kenpachi' },
    techniques: [
      t('slashFlat', 'KENDO: KIRI!', c('heavyCleave')),
      t('roundKick', 'BRUTE KICK!', c('bluntHit')),
      t('drillSpin', 'JAGGED BLADE GRIND!', c('spinSlash')),
      t('launcher', 'BANKAI: NOZARASHI!', c('hammerSmash')),
      t('aerialRave', 'BELLS OF THE ELEVENTH!', c('leafStorm')),
      t('diveSlam', 'NOZARASHI SPLIT!', c('quake')),
    ],
    finisher: fin('NOZARASHI: ONE CUT!', c('heavyCleave'), c('groundSlam')),
    ulti: ult('BANKAI: NOZARASHI'),
  },
  void_reaper: {
    school: 'exorcist',
    source: { work: 'Soul Eater', character: 'Maka Albarn & Soul' },
    techniques: [
      t('spinSlash', 'WITCH HUNTER!', c('scytheReap')),
      t('slashUp', 'SOUL RESONANCE!', c('soulDrain', { fit: 0.6 })),
      t('drillSpin', 'GENIE HUNTER!', c('graspingHands')),
      t('launcher', 'KISHIN HUNTER!', c('shadowTendrils'), c('hexSigil', { fit: 0.5 })),
      t('aerialRave', 'MAKA CHOP!', c('voidOrb')),
      t('diveSlam', 'GRIGORI SOUL WINGS!', c('featherBurst', { fit: 0.6 })),
    ],
    finisher: fin('WITCH HUNTER: SOUL RESONANCE!', c('scytheReap'), c('darkExplosion')),
    ulti: ult('BLACK BLOOD: KISHIN HUNTER'),
  },
};
