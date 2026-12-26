// Where a ranged effect that is drawn at a fixed length leaves the hand, the bow or the barrel. Such an effect is one
// picture around its target (hand on the left, hit in the middle): with the hero back on its own side, twice as far away,
// it used to start halfway across the arena. The layer pins its muzzle to the hero and its hit to the boss and lets the
// shaft between them grow (Painter.stretch).
import type { PixelFxId } from './pixel-fx-catalog';

export interface FxMuzzle {
  /** What leaves the hero starts here, art px from the effect's origin: this column is put on the hero's hand. */
  from: number;
  /** The hand, bow or barrel ends here: up to this column the picture keeps its size. */
  grip: number;
  /** Where it hits, when that is not the strike point of pixel-fx-contact. */
  to?: number;
  /** How far before that point the hit's own picture begins, when it is wider than usual. */
  room?: number;
}

const m = (from: number, grip: number, to?: number, room?: number): FxMuzzle => ({ from, grip, to, room });

export const PFX_MUZZLE: Readonly<Partial<Record<PixelFxId, FxMuzzle>>> = {
  // Beams and jets.
  cardCaptorFinish2: m(-80, -56),
  crimsonMagusFinish4: m(-84, -48),
  crimsonMagusPayoff3: m(-90, -44),
  purpleMageFinish2: m(-92, -60),
  purpleMageFinish4: m(-80, -60),
  eternalElfFinish4: m(-70, -50),
  kingOfKnightsPayoff2: m(-84, -60),
  sunSaiyanStar2: m(-80, -60),
  kiMasterStar2: m(-80, -62),
  kiMasterStar3: m(-84, -62),
  fireFairyStar2: m(-80, -68),
  storyReaderStar3: m(-74, -50),
  estateEngineerStar3: m(-66, -48),
  blastHeroStar2: m(-78, -62),
  stoneScientistStar3: m(-80, -34),
  flameBrawlerStar2: m(-100, -88),
  dungeonFarmerStar2: m(-98, -88),
  dungeonFarmerFinish: m(-108, -74),
  heroAcademyStar2: m(-84, -60, 0),
  zoltraakRay: m(-76, -60, 56),
  purpleMagePayoff1: m(-90, -60),
  psychicGyaruPayoff3: m(-90, -58),
  meroBeam: m(-76, -62, 40),
  arcaneBeam: m(0, 14),
  waterJet: m(0, 14),
  fireBreath: m(0, 14),
  shinsuThornBeam: m(0, 14, 180),
  infinitySorcererStar2: m(-90, -66),
  infinitySorcererStar3: m(-90, -62),
  chainHunterStar3: m(-82, -66),
  // Arrows, bullets and shells.
  abyssKingStar3: m(-84, -50),
  stormAvengerStar4: m(-60, -34),
  moonlightArrow: m(-66, -50, 56),
  roseArrow: m(-58, -40, 52),
  indraArrow: m(-62, -38),
  phantomSniperPayoff1: m(-96, -30),
  coinRailgun: m(-70, -55, 50),
  phantomSniperStar3: m(-74, -58),
  phantomSniperFinish: m(-46, -30),
  phantomSniperFinish2: m(-80, -62),
  blastHeroStar3: m(-80, -60),
  crimsonMagusStar1: m(-60, -34),
  capsulePoof: m(-34, 24, 56),
  // Thrown, or flying on their own.
  reincarnatedMageStar2: m(-84, -62),
  storyReaderStar2: m(-100, -92),
  spearHeroStar2: m(-90, -80),
  towerKhunStar2: m(-100, -88),
  levellingFarmerStar3: m(-86, -64),
  bombDevilStar2: m(-104, -92),
  skyScoutStar3: m(-104, -92),
  moonSailorStar2: m(-90, -76),
  moonSailorStar3: m(-100, -90),
  scarletSharinganStar4: m(-104, -94),
  greatestBuilderStar3: m(-104, -90),
  returnerMagicStar2: m(-98, -86),
  nineTailsStar3: m(-100, -90),
  solarFluxStar3: m(-86, -68),
  constellationWriterStar3: m(-100, -90),
  soloMonarchStar2: m(-88, -80),
  alchemyPrincessStar2: m(-90, -58, 0, 54),
  rasenshuriken: m(-62, -46),
  destructoDisc: m(-78, -60, 35),
  timeRebelStar2: m(-106, -52),
  goddessHopeStar2: m(-92, -56),
  waterKingMageStar3: m(-110, -56),
  cyborgEighteenStar3: m(-92, -48),
  boulder: m(0, 14),
  kingOfKnightsStar1: m(-90, -52),
  eternalElfStar1: m(-65, -50),
  cardCaptorStar1: m(-130, -116, undefined, 34),
  controlDevilStar1: m(-93, -79, undefined, 34),
  cyborgEighteenStar1: m(-128, -114, undefined, 34),
  fireFairyStar1: m(-130, -116, undefined, 34),
  flameBrawlerStar1: m(-63, -49, undefined, 34),
  frostDemonMaidStar1: m(-84, -70, undefined, 34),
  goddessHopeStar1: m(-113, -99, undefined, 34),
  inkPainterStar1: m(-66, -52, undefined, 34),
  phoenixSaintStar1: m(-90, -72, undefined, 34),
  lycorisAceStar1: m(-78, -64, undefined, 34),
  // The redrawn beam finishers: the hero's own picture, sent from its hand.
  sunSaiyanFinish: m(-113, -99, undefined, 34),
  kiMasterFinish: m(-97, -83, undefined, 34),
  infinitySorcererFinish: m(-107, -93, undefined, 34),
  railgunAceStar1: m(-82, -68, undefined, 34),
  stoneEmpressStar1: m(-111, -97, undefined, 34),
  waterGoddessStar1: m(-112, -98, undefined, 34),
  waterKingMageStar1: m(-76, -62, undefined, 34),
  goddessHopeFinish: m(-64, -50, undefined, 34),
};
