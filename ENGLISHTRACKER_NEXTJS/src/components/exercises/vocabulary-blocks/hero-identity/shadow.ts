// Bóng Đêm & Thời Không — Solo Leveling, Eminence in Shadow, Noblesse, JoJo, Re:Zero. Shadows and stopped time.
import { c, fin, t, ult, type HeroIdentityData } from './types';

export const SHADOW: Record<string, HeroIdentityData> = {
  solo_monarch: {
    school: 'shadow',
    source: { work: 'Solo Leveling', character: 'Sung Jinwoo' },
    techniques: [
      t('slashFlat', 'DAGGER RUSH!', c('shadowArmy', { palette: 'shadow' })),
      t('phantomDash', 'SHADOW EXCHANGE!', c('blinkOut', { at: 'hero', actorProxy: 'hero', palette: 'arcane' })),
      t('slashDown', "KAMISH'S WRATH!", c('doubleSlash', { palette: 'arcane' })),
      t('quakeStomp', 'RULER\'S AUTHORITY!', c('implosion', { palette: 'shadow' }), c('earthSpike', { fit: 0.5, palette: 'shadow' })),
      t('aerialRave', 'MUTILATION!', c('flyingSkull', { layer: 'back', at: 'boss', palette: 'shadow' })),
      t('diveSlam', 'DOMAIN OF THE MONARCH!', c('soulRise', { at: 'floor', actorProxy: 'boss', palette: 'arcane' })),
    ],
    finisher: fin('SHADOW SOLDIERS: ATTACK!', c('ghost', { layer: 'back', at: 'floor', palette: 'shadow', fit: 0.75 }), c('darkExplosion', { palette: 'arcane' })),
    ulti: ult('ARISE'),
  },
  solo_iron: {
    school: 'shadow',
    source: { work: 'Solo Leveling', character: 'Igris' },
    techniques: [
      t('slashDown', 'KNIGHT COMMANDER CUT!', c('igrisBlood', { palette: 'blood' })),
      t('thrust', 'BLOOD-RED LUNGE!', c('shieldBlock', { at: 'hero', actorProxy: 'hero', palette: 'blood' })),
      t('spinSlash', 'CRIMSON WHIRL!', c('sparkArc', { palette: 'arcane' }), c('shadowFlames', { fit: 0.4, palette: 'blood' })),
      t('launcher', 'IRON RISE!', c('blinkOut', { at: 'hero', actorProxy: 'hero', palette: 'shadow' })),
      t('aerialRave', 'SHADOW KNIGHT FLURRY!', c('shadowTendrils', { palette: 'shadow' })),
      t('heelDrop', 'COMMANDER\'S VERDICT!', c('lightningStrike', { palette: 'arcane' })),
    ],
    finisher: fin('LOYAL BLADE OF THE MONARCH!', c('slashWipe', { at: 'screen', palette: 'blood', fit: 0.65 }), c('lightningStrike', { palette: 'arcane' })),
    ulti: ult('RED KNIGHT: IGRIS THE BLOODRED'),
  },
  shadow_atomic: {
    school: 'shadow',
    source: { work: 'The Eminence in Shadow', character: 'Cid Kagenou' },
    techniques: [
      t('phantomDash', 'I AM... SHADOW!', c('atomic', { at: 'hero', actorProxy: 'hero', palette: 'arcane' })),
      t('slashUp', 'SLIME SWORD!', c('slime', { layer: 'back', at: 'hero', palette: 'shadow' })),
      t('thrust', 'SLIME BODYSUIT!', c('glitch', { at: 'hero', actorProxy: 'hero', palette: 'arcane', fit: 0.55 })),
      t('launcher', 'SHADOW GARDEN!', c('magicCircle', { layer: 'back', at: 'floor', palette: 'arcane', fit: 0.6 })),
      t('aerialRave', 'LOOK AT ME!', c('energyCore', { at: 'hero', palette: 'cyber' })),
      t('heelDrop', 'EMINENCE DROP!', c('disintegrate', { at: 'boss', actorProxy: 'boss', palette: 'arcane', fit: 0.6 })),
    ],
    finisher: fin('I AM ATOMIC!', c('pixelDissolve', { at: 'screen', palette: 'arcane', fit: 0.65 }), c('nuke', { fit: 0.75, palette: 'arcane' })),
    ulti: ult('I AM ATOMIC'),
  },
  noble_vampire: {
    school: 'shadow',
    source: { work: 'Noblesse', character: 'Cadis Etrama Di Raizel' },
    techniques: [
      t('phantomDash', 'BLOOD FIELD!', c('batFrenzy', { layer: 'back', at: 'mid', palette: 'blood' }), c('lifeSteal', { at: 'boss', actorProxy: 'boss', fit: 0.55, palette: 'blood' })),
      t('rushJab', 'NOBLESSE GAZE!', c('hexSigil', { fit: 0.5, palette: 'blood' })),
      t('thrust', 'BLOOD SPEAR!', c('bleeding', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.55 })),
      t('uppercut', 'SOUL WEAPON!', c('soulDrain', { palette: 'blood' })),
      t('aerialRave', 'NOBLE COMMAND!', c('eclipse', { layer: 'back', at: 'screen', fit: 0.6, palette: 'blood' })),
      t('diveSlam', 'BLOOD RAIN!', c('rain', { layer: 'back', at: 'screen', palette: 'blood', fit: 0.6 })),
    ],
    finisher: fin('KNEEL!', c('eclipse', { layer: 'back', at: 'screen', palette: 'blood', fit: 0.65 }), c('lifeSteal', { at: 'boss', actorProxy: 'boss', palette: 'blood', fit: 0.7 })),
    ulti: ult('BLOOD FIELD: NOBLESSE'),
  },
  time_sage: {
    school: 'domain',
    source: { work: "JoJo's Bizarre Adventure", character: 'DIO' },
    techniques: [
      t('chronoSlash', 'ZA WARUDO!', c('theWorld', { palette: 'gold' }), c('glitchWipe', { at: 'screen', palette: 'matrix', fit: 0.5 })),
      t('rushJab', 'MUDA MUDA MUDA!', c('fistRush', { at: 'hero', palette: 'gold', fit: 0.5 }), c('bulletImpact', { palette: 'gold' })),
      t('thrust', 'KNIFE VOLLEY!', c('thornNeedles', { palette: 'gold', fit: 0.5 })),
      t('uppercut', 'WRYYYY!', c('meleeUppercut', { palette: 'matrix' }), c('timeStop', { at: 'screen', palette: 'matrix', fit: 0.5 })),
      t('slashUp', 'VAPORIZATION FREEZE!', c('freeze', { at: 'boss', actorProxy: 'boss', palette: 'ice', fit: 0.55 }), c('iceShatter', { palette: 'ice' })),
      t('heelDrop', 'ROAD ROLLER DA!', c('timeStopRoller', { palette: 'gold', fit: 0.65 }), c('bigExplosion', { fit: 0.55, palette: 'gold' })),
    ],
    finisher: fin('TOKI WO TOMARE!', c('timeStop', { palette: 'matrix' }), c('theWorld', { palette: 'gold', fit: 0.75 })),
    ulti: ult('THE WORLD: ROAD ROLLER'),
  },
  time_leaper: {
    school: 'domain',
    source: { work: 'Re:Zero', character: 'Natsuki Subaru' },
    techniques: [
      t('rushJab', 'SHAMAK!', c('returnByDeath', { fit: 0.6, palette: 'shadow' })),
      t('slashDown', 'RETURN BY DEATH!', c('curse', { at: 'hero', actorProxy: 'hero', palette: 'shadow', fit: 0.55 })),
      t('thrust', 'INVISIBLE PROVIDENCE!', c('graspingHands', { palette: 'shadow' })),
      t('uppercut', 'CORLEONIS!', c('resurrection', { at: 'hero', actorProxy: 'hero', palette: 'arcane', fit: 0.6 })),
      t('aerialRave', 'WHIP STRIKE!', c('whipCrack', { palette: 'shadow' })),
      t('diveSlam', 'REWIND!', c('pixelDissolve', { at: 'screen', palette: 'shadow', fit: 0.55 })),
    ],
    finisher: fin('INVISIBLE PROVIDENCE: CRUSH!', c('resurrection', { at: 'hero', actorProxy: 'hero', palette: 'arcane', fit: 0.65 }), c('graspingHands', { palette: 'shadow' })),
    ulti: ult('RETURN BY DEATH'),
  },
};
