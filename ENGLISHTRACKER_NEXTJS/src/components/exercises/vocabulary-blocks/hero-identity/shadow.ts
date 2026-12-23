// Bóng Đêm & Thời Không — Solo Leveling, Eminence in Shadow, Noblesse, JoJo, Re:Zero. Shadows and stopped time.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const SHADOW: Record<string, HeroIdentityData> = {
  solo_monarch: {
    school: 'shadow',
    source: { work: 'Solo Leveling', character: 'Sung Jinwoo' },
    techniques: [
      t('slashFlat', 'DAGGER RUSH!', c('shadowArmy')),
      t('phantomDash', 'SHADOW EXCHANGE!', c('blinkOut', { at: 'hero', actorProxy: 'hero' })),
      t('slashDown', "KAMISH'S WRATH!", c('doubleSlash')),
      t('quakeStomp', 'RULER\'S AUTHORITY!', c('implosion'), c('earthSpike', { fit: 0.5 })),
      t('aerialRave', 'MUTILATION!', c('flyingSkull', { layer: 'back', at: 'boss' })),
      t('diveSlam', 'DOMAIN OF THE MONARCH!', c('soulRise', { at: 'floor', actorProxy: 'boss' })),
    ],
    finisher: fin('SHADOW SOLDIERS: ATTACK!', c('ghost', { layer: 'back', at: 'floor', fit: 0.75 }), c('darkExplosion')),
    ulti: ult('ARISE'),
  },
  solo_iron: {
    school: 'shadow',
    source: { work: 'Solo Leveling', character: 'Igris' },
    techniques: [
      t('slashDown', 'KNIGHT COMMANDER CUT!', c('igrisBlood')),
      t('thrust', 'BLOOD-RED LUNGE!', c('shieldBlock', { at: 'hero', actorProxy: 'hero' })),
      t('spinSlash', 'CRIMSON WHIRL!', c('sparkArc'), c('shadowFlames', { fit: 0.4 })),
      t('launcher', 'IRON RISE!', c('blinkOut', { at: 'hero', actorProxy: 'hero' })),
      t('aerialRave', 'SHADOW KNIGHT FLURRY!', c('shadowTendrils')),
      t('heelDrop', 'COMMANDER\'S VERDICT!', c('lightningStrike')),
    ],
    finisher: fin('LOYAL BLADE OF THE MONARCH!', c('slashWipe', { at: 'screen', fit: 0.65 }), c('lightningStrike')),
    ulti: ult('RED KNIGHT: IGRIS THE BLOODRED'),
  },
  shadow_atomic: {
    school: 'shadow',
    source: { work: 'The Eminence in Shadow', character: 'Cid Kagenou' },
    techniques: [
      t('phantomDash', 'I AM... SHADOW!', c('atomic', { at: 'hero', actorProxy: 'hero' })),
      t('slashUp', 'SLIME SWORD!', c('slime', { layer: 'back', at: 'hero' })),
      t('thrust', 'SLIME BODYSUIT!', c('glitch', { at: 'hero', actorProxy: 'hero', fit: 0.55 })),
      t('launcher', 'SHADOW GARDEN!', c('magicCircle', { layer: 'back', at: 'floor', fit: 0.6 })),
      t('aerialRave', 'LOOK AT ME!', c('energyCore', { at: 'hero' })),
      t('heelDrop', 'EMINENCE DROP!', c('disintegrate', { at: 'boss', actorProxy: 'boss', fit: 0.6 })),
    ],
    finisher: fin('I AM ATOMIC!', c('pixelDissolve', { at: 'screen', fit: 0.65 }), c('nuke', { fit: 0.75 })),
    ulti: ult('I AM ATOMIC'),
  },
  noble_vampire: {
    school: 'shadow',
    source: { work: 'Noblesse', character: 'Cadis Etrama Di Raizel' },
    techniques: [
      t('phantomDash', 'BLOOD FIELD!', c('batFrenzy', { layer: 'back', at: 'mid' }), c('lifeSteal', { at: 'boss', actorProxy: 'boss', fit: 0.55 })),
      t('rushJab', 'NOBLESSE GAZE!', c('hexSigil', { fit: 0.5 })),
      t('thrust', 'BLOOD SPEAR!', c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.55 })),
      t('uppercut', 'SOUL WEAPON!', c('soulDrain')),
      t('aerialRave', 'NOBLE COMMAND!', c('eclipse', { layer: 'back', at: 'screen', fit: 0.6 })),
      t('diveSlam', 'BLOOD RAIN!', c('rain', { layer: 'back', at: 'screen', fit: 0.6 })),
    ],
    finisher: fin('KNEEL!', c('eclipse', { layer: 'back', at: 'screen', fit: 0.65 }), c('lifeSteal', { at: 'boss', actorProxy: 'boss', fit: 0.7 })),
    ulti: ult('BLOOD FIELD: NOBLESSE'),
  },
  time_sage: {
    school: 'domain',
    source: { work: "JoJo's Bizarre Adventure", character: 'DIO' },
    techniques: [
      t('chronoSlash', 'ZA WARUDO!', c('theWorld'), c('glitchWipe', { at: 'screen', fit: 0.5 })),
      t('rushJab', 'MUDA MUDA MUDA!', c('fistRush', { fit: 0.5 }), c('bulletImpact')),
      t('thrust', 'KNIFE VOLLEY!', c('thornNeedles', { fit: 0.5 })),
      t('uppercut', 'WRYYYY!', c('meleeUppercut'), c('timeStop', { at: 'screen', fit: 0.5 })),
      t('slashUp', 'VAPORIZATION FREEZE!', c('freeze', { at: 'boss', actorProxy: 'boss', fit: 0.55 }), c('iceShatter')),
      t('heelDrop', 'ROAD ROLLER DA!', c('timeStopRoller', { fit: 0.65 }), c('bigExplosion', { fit: 0.55 })),
    ],
    finisher: fin('TOKI WO TOMARE!', c('timeStop'), c('theWorld', { fit: 0.75 })),
    ulti: ult('THE WORLD: ROAD ROLLER'),
  },
  time_leaper: {
    school: 'domain',
    source: { work: 'Re:Zero', character: 'Natsuki Subaru' },
    techniques: [
      t('rushJab', 'SHAMAK!', c('returnByDeath', { fit: 0.6 })),
      t('slashDown', 'RETURN BY DEATH!', c('curse', { at: 'hero', actorProxy: 'hero', fit: 0.55 })),
      t('thrust', 'INVISIBLE PROVIDENCE!', c('graspingHands')),
      t('uppercut', 'CORLEONIS!', c('resurrection', { at: 'hero', actorProxy: 'hero', fit: 0.6 })),
      t('aerialRave', 'WHIP STRIKE!', c('whipCrack')),
      t('diveSlam', 'REWIND!', c('pixelDissolve', { at: 'screen', fit: 0.55 })),
    ],
    finisher: fin('INVISIBLE PROVIDENCE: CRUSH!', c('resurrection', { at: 'hero', actorProxy: 'hero', fit: 0.65 }), c('graspingHands')),
    ulti: ult('RETURN BY DEATH'),
  },
};
