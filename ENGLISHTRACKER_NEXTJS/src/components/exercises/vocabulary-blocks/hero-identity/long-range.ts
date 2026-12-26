// Which finishing techniques are fired across the arena. Only these send the hero back to its own side first; every other
// blow (cut, punch, lance, drill, summon...) is struck in front of the boss, whatever skill or ultimate director it runs under.
import type { PixelFxId } from '../pixel-fx-catalog';
import type { FxCue } from './types';
import { heroKitAt } from './index';
import { heroUltiAt } from './ulti-evolution';

export const LONG_RANGE_FX: ReadonlySet<PixelFxId> = new Set<PixelFxId>([
  // Beams and energy waves.
  'kamehameha', 'finalFlash', 'kiBeam', 'arcaneBeam', 'zoltraakRay', 'purpleMagePayoff1', 'psychicGyaruPayoff3', 'meroBeam', 'shinsuThornBeam',
  'slayerWave', 'concertWave', 'hollowPurple', 'lapseBlue', 'kiSphere',
  // Cast from where the hero stands: the domain opens around both fighters.
  'unlimitedVoid',
  // Breaths and jets.
  'fireBreath', 'fireDragonRoar', 'flamethrower', 'waterJet',
  // Arrows, bullets and thrown things.
  'fugaArrow', 'indraArrow', 'moonlightArrow', 'roseArrow', 'phantomSniperPayoff1', 'coinRailgun', 'laserBolt', 'rocket', 'homingMissile',
  'heartVolley', 'promiseArrow', 'dialBullet', 'fountainFan', 'waterballBarrage', 'solsticeRay', 'frozenHowl', 'parallelVolley', 'butterflyBolts',
  'constellationBow', 'bullseyeGale', 'windHerald', 'windSheath', 'triplePop', 'quietShot', 'twinRail', 'whiteWaveAvalanche',
  // Higher stars of the first 100 heroes that are aimed by hand from the hero's side.
  'sunSaiyanStar2', 'kiMasterStar2', 'kiMasterStar3', 'stoneScientistStar3', 'estateEngineerStar3', 'blastHeroStar2', 'blastHeroStar3', 'storyReaderStar2',
  'storyReaderStar3', 'reincarnatedMageStar2', 'fireFairyStar2', 'abyssKingStar3', 'levellingFarmerStar3', 'towerKhunStar2', 'spearHeroStar2',
  // First stars thrown from where the hero stands: the void, the wind spiral, the spirit bomb.
  'infinitySorcererStar1', 'nineTailsStar1', 'sunSaiyanStar1',
  // Heroines' redrawn shots: the wind thrust and everything Sinon fires.
  'kingOfKnightsStar1', 'phantomSniperStar3', 'phantomSniperFinish', 'phantomSniperFinish2', 'phantomSniperFinish3',
  'kiMasterStar1', 'phoenixSaintStar1',
  // Higher stars of the heroines of batch 9 that are fired from where the hero stands.
  'cardCaptorFinish2', 'crimsonMagusFinish4', 'purpleMageFinish2', 'purpleMageFinish4', 'eternalElfFinish4', 'kingOfKnightsPayoff2',
  // Redrawn first ultimate that is a beam.
  'eternalElfStar1',
  // Redrawn first ultimates and finishers of heroes whose blow is sent from their own side.
  'alchemistFlameStar1', 'cardCaptorStar1', 'clockSpiritStar1', 'constellationWriterStar1', 'controlDevilStar1',
  'crimsonExplosionStar1', 'cyborgEighteenStar1', 'fireFairyStar1', 'flameBrawlerStar1', 'frostDemonMaidStar1',
  'goddessHopeStar1', 'greatestBuilderStar1', 'dungeonFarmerFinish', 'iceGeneralStar1', 'idolMageStar1', 'inkPainterStar1',
  'lycorisAceStar1', 'psychicGyaruStar1', 'railgunAceStar1', 'redDivaStar1', 'stoneEmpressStar1',
  'towerBamStar1', 'solarFluxStar1', 'waterGoddessStar1', 'waterKingMageStar1', 'goddessHopeFinish', 'purpleMageFinish',
  // More higher stars whose picture is a thing let go from the hero's side: a fist of fire, a torpedo, a bow, a rocket, a disc.
  'flameBrawlerStar2', 'fireFist', 'dungeonFarmerStar2', 'heroAcademyStar2', 'stormAvengerStar4', 'crimsonMagusStar1', 'bombDevilStar2', 'skyScoutStar3',
  'moonSailorStar2', 'moonSailorStar3', 'scarletSharinganStar4', 'returnerMagicStar2', 'nineTailsStar3', 'solarFluxStar3', 'constellationWriterStar3',
  'soloMonarchStar2', 'alchemyPrincessStar2', 'blackFlameInk', 'inkBeasts', 'iceCavalry', 'chronoShield', 'greenwoodVolley', 'lycorisFlash',
  'crimsonExplosionStar2', 'lycorisAceStar3', 'crimsonArcherStar1', 'crimsonArcherStar4', 'bambooDemonStar2',
  // Bulma fights with what comes out of her capsules, never with her hands.
  'capsulePoof', 'greatestBuilderStar2', 'greatestBuilderStar3', 'greatestBuilderStar4',
  // Spells cast from a distance: the caster keeps away from its own explosion, falling sun or storm.
  'sunSaiyanStar4', 'kiMasterStar4', 'megaExplosion', 'circleTower', 'shrinkingSun', 'judgementHexes', 'spiralPyre', 'cruelSun', 'entei',
  'snapFlame', 'snapInferno', 'alchemistFlameStar2', 'alchemistFlameStar3', 'alchemistFlameStar4',
  'reincarnatedMageStar1', 'reincarnatedMageStar3', 'reincarnatedMageStar4', 'returnerMagicStar1', 'returnerMagicStar3', 'returnerMagicStar4',
  'iceRainSmash', 'cumulonimbusCast', 'frostStar', 'hexWall', 'heavenlyCycle', 'fiveJewels', 'crimsonMagusPayoff3', 'etherPrism',
  'psychicCrush', 'esperChildStar1', 'blastHeroStar1', 'spiritHands', 'threefoldPull', 'esperChildStar2', 'esperChildStar3', 'esperChildStar4',
  'infinitySorcererStar2', 'infinitySorcererStar3', 'chainHunterStar3',
  'fireball', 'iceLance', 'boulder', 'grenade', 'energyDisc', 'rasenshuriken', 'destructoDisc',
  // B4: Rem swings the flail out on its chain and Yamato lets the white wolf go.
  'frostDemonMaidStar2', 'oniPrincessStar2',
  'timeRebelStar2', 'goddessHopeStar2', 'waterKingMageStar3', 'cyborgEighteenStar3',
]);

/** Runs across the floor from the hero as an ultimate; in an ordinary finisher it only goes with a blow struck up close. */
const LONG_RANGE_ULTI: ReadonlySet<PixelFxId> = new Set<PixelFxId>(['iceSpikes']);

/** Finishers that are a beam by name (Super Kamehameha, Final Flash, Hollow Purple): always fired from the hero's side. */
const BEAM_FINISHERS: ReadonlySet<string> = new Set(['sun_saiyan', 'ki_master', 'infinity_sorcerer']);

/** Whether the hero's finishing blow (or its ultimate's payoff at this form) leaves its hand and crosses the arena. */
export function firesFromAfar(warriorId: string | null | undefined, form: number, isUlti: boolean): boolean {
  if (!warriorId) return false;
  if (isUlti) {
    const payoff = heroUltiAt(warriorId, form)?.phases.filter((p) => !p.aftershock).at(-1);
    return payoff !== undefined && (LONG_RANGE_FX.has(payoff.fx) || LONG_RANGE_ULTI.has(payoff.fx));
  }
  if (BEAM_FINISHERS.has(warriorId)) return true;
  // What falls from the sky or waits in the backdrop is not thrown by the hero.
  return Boolean(heroKitAt(warriorId, form)?.finisher.cues.some((c) => c.travel || (c.at !== 'sky' && c.layer !== 'back' && LONG_RANGE_FX.has(c.fx))));
}
