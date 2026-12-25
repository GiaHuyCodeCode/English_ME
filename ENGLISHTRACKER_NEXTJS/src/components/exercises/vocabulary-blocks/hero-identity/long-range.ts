// Which finishing techniques are fired across the arena. Only these send the hero back to its own side first; every other
// blow (cut, punch, lance, drill, summon...) is struck in front of the boss, whatever skill or ultimate director it runs under.
import type { PixelFxId } from '../pixel-fx-catalog';
import { heroKitAt } from './index';
import { heroUltiAt } from './ulti-evolution';

export const LONG_RANGE_FX: ReadonlySet<PixelFxId> = new Set<PixelFxId>([
  // Beams and energy waves.
  'kamehameha', 'finalFlash', 'kiBeam', 'arcaneBeam', 'zoltraakRay', 'soulTrackVolley', 'moeTriBeam', 'meroBeam', 'shinsuThornBeam',
  'slayerWave', 'concertWave', 'hollowPurple', 'lapseBlue', 'kiSphere',
  // Cast from where the hero stands: the domain opens around both fighters.
  'unlimitedVoid',
  // Breaths and jets.
  'fireBreath', 'fireDragonRoar', 'flamethrower', 'waterJet',
  // Arrows, bullets and thrown things.
  'fugaArrow', 'indraArrow', 'moonlightArrow', 'roseArrow', 'hecateSnipe', 'coinRailgun', 'laserBolt', 'rocket', 'homingMissile',
  'heartVolley', 'promiseArrow', 'dialBullet', 'fountainFan', 'waterballBarrage', 'solsticeRay', 'frozenHowl', 'parallelVolley', 'butterflyBolts',
  'constellationBow', 'bullseyeGale', 'windHerald', 'windSheath', 'triplePop', 'quietShot', 'twinRail', 'whiteWaveAvalanche',
  // Higher stars of the first 100 heroes that are aimed by hand from the hero's side.
  'sunSaiyanStar2', 'kiMasterStar2', 'kiMasterStar3', 'stoneScientistStar3', 'estateEngineerStar3', 'blastHeroStar2', 'blastHeroStar3', 'storyReaderStar2',
  'storyReaderStar3', 'reincarnatedMageStar2', 'fireFairyStar2', 'abyssKingStar3', 'levellingFarmerStar3', 'towerKhunStar2', 'spearHeroStar2',
  // First stars thrown from where the hero stands: the void, the wind spiral, the spirit bomb.
  'infinitySorcererStar1', 'nineTailsStar1', 'sunSaiyanStar1',
  // Heroines' redrawn shots: the wind thrust and everything Sinon fires.
  'kingOfKnightsStar1', 'phantomSniperStar3', 'phantomSniperFinish', 'phantomSniperFinish2', 'phantomSniperFinish3',
  'kiMasterStar1',
  'fireball', 'iceLance', 'boulder', 'grenade', 'energyDisc', 'rasenshuriken', 'destructoDisc',
]);

/** Beams by name whose cues only show the blast at the far end (Super Kamehameha, Final Flash, Hollow Purple). */
const BEAM_FINISHERS: ReadonlySet<string> = new Set(['sun_saiyan', 'ki_master', 'infinity_sorcerer']);

/** Whether the hero's finishing blow (or its ultimate's payoff at this form) leaves its hand and crosses the arena. */
export function firesFromAfar(warriorId: string | null | undefined, form: number, isUlti: boolean): boolean {
  if (!warriorId) return false;
  if (isUlti) {
    const payoff = heroUltiAt(warriorId, form)?.phases.filter((p) => !p.aftershock).at(-1);
    return payoff !== undefined && LONG_RANGE_FX.has(payoff.fx);
  }
  if (BEAM_FINISHERS.has(warriorId)) return true;
  // What falls from the sky or waits in the backdrop is not thrown by the hero.
  return Boolean(heroKitAt(warriorId, form)?.finisher.cues.some((c) => c.at !== 'sky' && c.layer !== 'back' && LONG_RANGE_FX.has(c.fx)));
}
