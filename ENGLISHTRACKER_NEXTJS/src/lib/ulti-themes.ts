// Ultimate themes: each element escalates its backdrop / transition / payoff effects from ★2 to ★4 using existing PixelFX
// effect ids. A hero's ultimate at a star is the theme's cast of that star (in that form's palette), so ★2, ★3 and ★4 look
// different, not just read different. ★4 also takes a heavier director.
import type { FxCue } from '../components/exercises/vocabulary-blocks/hero-identity/types';
import type { UltiDirectorId } from '../components/exercises/vocabulary-blocks/hero-identity/stagings';

export type UltiTheme =
  | 'fire' | 'ice' | 'volt' | 'wind' | 'water' | 'earth' | 'light' | 'dark' | 'blood' | 'arcane' | 'cosmic' | 'nature'
  | 'time' | 'tech';

type Part = FxCue;
type Tier = readonly [director: UltiDirectorId, a: Part, b: Part, c: Part];

const back = (fx: FxCue['fx'], at: FxCue['at'] = 'screen'): Part => ({ fx, layer: 'back', at });
const on = (fx: FxCue['fx'], o: Omit<FxCue, 'fx'> = {}): Part => ({ fx, ...o });

export const ULTI_THEMES: Readonly<Record<UltiTheme, Readonly<Record<2 | 3 | 4, Tier>>>> = {
  fire: {
    2: ['D05_BEAM_OVERDRIVE', back('fireRing', 'hero'), on('burnAway', { at: 'screen' }), on('flamethrower', { at: 'hero' })],
    3: ['D02_DUAL_ELEMENT', back('fireRing', 'floor'), on('fireTornado'), on('flamePillar', { at: 'boss' })],
    4: ['D07_COLOSSAL_DROP', back('godRays'), on('meteor', { at: 'sky', motion: 'drop' }), on('burnAway', { at: 'screen' })],
  },
  ice: {
    2: ['D03_IAIDO_DELAYED', back('fog'), on('blinds', { at: 'screen' }), on('iceShatter')],
    3: ['D01_DOMAIN_OVERRIDE', back('rain'), on('shatterWipe', { at: 'screen' }), on('iceShatter')],
    4: ['D01_DOMAIN_OVERRIDE', back('aurora'), on('shatterWipe', { at: 'screen' }), on('iceShatter')],
  },
  volt: {
    2: ['D09_SPEED_BLITZ', back('chargeUp', 'hero'), on('slashWipe', { at: 'screen' }), on('thunderclap', { actorProxy: 'boss' })],
    3: ['D09_SPEED_BLITZ', back('storm'), on('chainLightning', { at: 'hero' }), on('lightningStrike')],
    4: ['D07_COLOSSAL_DROP', back('storm'), on('stormCloud', { at: 'sky', motion: 'drop' }), on('lightningStrike')],
  },
  wind: {
    2: ['D09_SPEED_BLITZ', back('wisp', 'hero'), on('starIris', { at: 'screen' }), on('tornado')],
    3: ['D02_DUAL_ELEMENT', back('fallingLeaves'), on('clawSwipe', { actorProxy: 'boss' }), on('tornado')],
    4: ['D07_COLOSSAL_DROP', back('clouds'), on('slashWipe', { at: 'screen' }), on('tornado')],
  },
  water: {
    2: ['D03_IAIDO_DELAYED', back('rain'), on('slashWipe', { at: 'screen' }), on('waveCrash')],
    3: ['D02_DUAL_ELEMENT', back('whirlpool', 'floor'), on('waterJet', { at: 'hero' }), on('waveCrash')],
    4: ['D07_COLOSSAL_DROP', back('fishSchool', 'mid'), on('waterfall', { at: 'boss' }), on('geyser', { at: 'floor' })],
  },
  earth: {
    2: ['D09_SPEED_BLITZ', back('smokeBomb', 'hero'), on('clawSwipe', { actorProxy: 'boss' }), on('groundSlam')],
    3: ['D08_FORTRESS_COUNTER', back('clouds'), on('quake', { at: 'floor' }), on('earthSpike', { at: 'floor' })],
    4: ['D07_COLOSSAL_DROP', back('clouds'), on('boulder', { at: 'sky', motion: 'drop' }), on('quake', { at: 'floor' })],
  },
  light: {
    2: ['D08_FORTRESS_COUNTER', back('halo', 'hero'), on('blessing', { at: 'hero' }), on('holyPillar')],
    3: ['D10_THEATRICAL_FINALE', back('godRays'), on('starIris', { at: 'screen' }), on('smite')],
    4: ['D01_DOMAIN_OVERRIDE', back('godRays'), on('diamondWipe', { at: 'screen' }), on('sunburst')],
  },
  dark: {
    2: ['D03_IAIDO_DELAYED', back('shadowFlames', 'hero'), on('slashWipe', { at: 'screen' }), on('darkExplosion')],
    3: ['D01_DOMAIN_OVERRIDE', back('hexSigil', 'floor'), on('curse', { at: 'boss', actorProxy: 'boss' }), on('voidOrb')],
    4: ['D01_DOMAIN_OVERRIDE', back('blackHole', 'mid'), on('eclipse', { at: 'screen' }), on('darkExplosion')],
  },
  blood: {
    2: ['D03_IAIDO_DELAYED', back('hexSigil', 'floor'), on('slashWipe', { at: 'screen' }), on('heavyCleave', { actorProxy: 'boss' })],
    3: ['D01_DOMAIN_OVERRIDE', back('eclipse'), on('slashWipe', { at: 'screen' }), on('scytheReap', { actorProxy: 'boss' })],
    4: ['D07_COLOSSAL_DROP', back('flyingSkull', 'mid'), on('heavyCleave', { at: 'sky', motion: 'drop', actorProxy: 'boss' }), on('quake', { at: 'floor' })],
  },
  arcane: {
    2: ['D08_FORTRESS_COUNTER', back('runeCircle', 'floor'), on('starIris', { at: 'screen' }), on('manaBurst')],
    3: ['D08_FORTRESS_COUNTER', back('magicCircle', 'floor'), on('scanner', { at: 'boss', actorProxy: 'boss' }), on('arcaneBeam', { at: 'hero' })],
    4: ['D05_BEAM_OVERDRIVE', back('magicCircle', 'floor'), on('diamondWipe', { at: 'screen' }), on('arcaneBeam', { at: 'hero', actorProxy: 'hero' })],
  },
  cosmic: {
    2: ['D09_SPEED_BLITZ', back('shootingStars'), on('diamondWipe', { at: 'screen' }), on('starFall')],
    3: ['D07_COLOSSAL_DROP', back('godRays'), on('plasmaBall', { at: 'sky', motion: 'drop' }), on('sunburst')],
    4: ['D05_BEAM_OVERDRIVE', back('chargeUp', 'hero'), on('diamondWipe', { at: 'screen' }), on('nuke')],
  },
  nature: {
    2: ['D04_CRITTER_SWARM', back('fallingLeaves'), on('clawSwipe', { actorProxy: 'boss' }), on('earthSpike')],
    3: ['D04_CRITTER_SWARM', back('cherryBlossoms'), on('healingBloom', { at: 'hero' }), on('earthSpike')],
    4: ['D10_THEATRICAL_FINALE', back('godRays'), on('cherryBlossoms', { at: 'screen' }), on('tornado')],
  },
  time: {
    2: ['D06_CHRONO_GLITCH', back('timeStop'), on('glitchWipe', { at: 'screen' }), on('heavyLanding', { actorProxy: 'boss' })],
    3: ['D06_CHRONO_GLITCH', back('curse', 'hero'), on('portal', { at: 'boss' }), on('thunderclap', { actorProxy: 'boss' })],
    4: ['D06_CHRONO_GLITCH', back('timeStop'), on('glitchWipe', { at: 'screen' }), on('resurrection', { at: 'hero', actorProxy: 'hero' })],
  },
  tech: {
    2: ['D08_FORTRESS_COUNTER', back('hologram'), on('crtOff', { at: 'screen' }), on('sparkArc', { at: 'boss' })],
    3: ['D08_FORTRESS_COUNTER', back('hologram'), on('scanner', { at: 'boss', actorProxy: 'boss' }), on('empBlast')],
    4: ['D05_BEAM_OVERDRIVE', back('hologram'), on('diamondWipe', { at: 'screen' }), on('nuke')],
  },
};
