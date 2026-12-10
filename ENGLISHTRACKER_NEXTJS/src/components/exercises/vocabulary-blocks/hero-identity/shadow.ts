// Bóng Đêm & Thời Không — Solo Leveling, Eminence in Shadow, Noblesse, JoJo, Re:Zero. Shadows and stopped time.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const SHADOW: Record<string, HeroIdentityData> = {
  solo_monarch: {
    school: 'shadow',
    source: { work: 'Solo Leveling', character: 'Sung Jinwoo' },
    techniques: [
      t('slashFlat', 'DAGGER RUSH!', c('daggerFlurry')),
      t('phantomDash', 'SHADOW EXCHANGE!', c('shadowTendrils', { fit: 0.5 })),
      t('slashDown', "KAMISH'S WRATH!", c('doubleSlash')),
      t('quakeStomp', 'RULER\'S AUTHORITY!', c('implosion'), c('earthSpike', { fit: 0.5 })),
      t('aerialRave', 'MUTILATION!', c('spinSlash')),
      t('diveSlam', 'DOMAIN OF THE MONARCH!', c('darkExplosion')),
    ],
    finisher: fin('SHADOW SOLDIERS: ATTACK!', c('graspingHands'), c('darkExplosion')),
    ulti: ult('ARISE'),
  },
  solo_iron: {
    school: 'shadow',
    source: { work: 'Solo Leveling', character: 'Igris' },
    techniques: [
      t('slashDown', 'KNIGHT COMMANDER CUT!', c('heavyCleave')),
      t('thrust', 'BLOOD-RED LUNGE!', c('meleeThrust')),
      t('spinSlash', 'CRIMSON WHIRL!', c('voidOrb'), c('shadowFlames', { fit: 0.4 })),
      t('launcher', 'IRON RISE!', c('graspingHands')),
      t('aerialRave', 'SHADOW KNIGHT FLURRY!', c('shadowTendrils')),
      t('heelDrop', 'COMMANDER\'S VERDICT!', c('heavyLanding')),
    ],
    finisher: fin('LOYAL BLADE OF THE MONARCH!', c('heavyCleave'), c('shadowFlames')),
    ulti: ult('RED KNIGHT: IGRIS THE BLOODRED'),
  },
  shadow_atomic: {
    school: 'shadow',
    source: { work: 'The Eminence in Shadow', character: 'Cid Kagenou' },
    techniques: [
      t('phantomDash', 'I AM... SHADOW!', c('doubleSlash')),
      t('slashUp', 'SLIME SWORD!', c('whipCrack')),
      t('thrust', 'SLIME BODYSUIT!', c('darkExplosion')),
      t('launcher', 'SHADOW GARDEN!', c('shadowTendrils')),
      t('aerialRave', 'LOOK AT ME!', c('spinSlash')),
      t('heelDrop', 'EMINENCE DROP!', c('groundSlam')),
    ],
    finisher: fin('I AM ATOMIC!', c('energyCore'), c('nuke', { fit: 0.8 })),
    ulti: ult('I AM ATOMIC'),
  },
  noble_vampire: {
    school: 'shadow',
    source: { work: 'Noblesse', character: 'Cadis Etrama Di Raizel' },
    techniques: [
      t('phantomDash', 'BLOOD FIELD!', c('soulDrain', { fit: 0.6 })),
      t('rushJab', 'NOBLESSE GAZE!', c('hexSigil', { fit: 0.5 })),
      t('thrust', 'BLOOD SPEAR!', c('iceLance', { at: 'hero', travel: true, palette: 'own' })),
      t('uppercut', 'SOUL WEAPON!', c('soulDrain')),
      t('aerialRave', 'NOBLE COMMAND!', c('voidOrb', { fit: 0.6 })),
      t('diveSlam', 'BLOOD RAIN!', c('darkExplosion')),
    ],
    finisher: fin('KNEEL!', c('soulDrain'), c('implosion')),
    ulti: ult('BLOOD FIELD: NOBLESSE'),
  },
  time_sage: {
    school: 'domain',
    source: { work: "JoJo's Bizarre Adventure", character: 'DIO' },
    techniques: [
      t('chronoSlash', 'ZA WARUDO!', c('timeStop'), c('daggerFlurry')),
      t('rushJab', 'MUDA MUDA MUDA!', c('bulletImpact')),
      t('thrust', 'KNIFE VOLLEY!', c('arcaneMissiles', { at: 'hero' })),
      t('uppercut', 'WRYYYY!', c('meleeUppercut')),
      t('slashUp', 'VAPORIZATION FREEZE!', c('iceCrystal', { fit: 0.5 })),
      t('heelDrop', 'ROAD ROLLER DA!', c('hammerSmash')),
    ],
    finisher: fin('TOKI WO TOMARE!', c('timeStop'), c('critHit')),
    ulti: ult('THE WORLD: ROAD ROLLER'),
  },
  time_leaper: {
    school: 'domain',
    source: { work: 'Re:Zero', character: 'Natsuki Subaru' },
    techniques: [
      t('rushJab', 'SHAMAK!', c('smokeBomb', { fit: 0.6 })),
      t('slashDown', 'RETURN BY DEATH!', c('necroSkulls', { fit: 0.5 })),
      t('thrust', 'INVISIBLE PROVIDENCE!', c('graspingHands')),
      t('uppercut', 'CORLEONIS!', c('voidOrb')),
      t('aerialRave', 'WHIP STRIKE!', c('whipCrack')),
      t('diveSlam', 'REWIND!', c('portal')),
    ],
    finisher: fin('INVISIBLE PROVIDENCE: CRUSH!', c('graspingHands'), c('implosion')),
    ulti: ult('RETURN BY DEATH'),
  },
};
