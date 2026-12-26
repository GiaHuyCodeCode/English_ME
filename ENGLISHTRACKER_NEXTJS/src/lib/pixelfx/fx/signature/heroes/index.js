// The moves of the first 100 heroes: a personal mark, a personal strike and the ultimates of the higher stars.
// Every drawing starts from the one thing that hero is known for, so a covered fighter is still recognisable by the move.
import breathing from "./breathing.js";
import ninja from "./ninja.js";
import ki from "./ki.js";
import arcane from "./arcane.js";
import forge from "./forge.js";
import night from "./night.js";
import spire from "./spire.js";
import opening from "./first-star.js";
import jump from "./lead-jump.js";
import blades from "./lead-blades.js";
import brawl from "./lead-brawl.js";
import { dancesOf } from "./nhom2b.js";
import { hero, firstStar, pictures } from "./_kit.js";
import { alchemyPictures } from "./std-d3-alchemy.js";
import { hunterPictures } from "./std-d3-hunter.js";
import { breathingPictures } from "./std-d3-breathing.js";
import { d4aPictures } from "./std-d4-a.js";
import { d4bPictures } from "./std-d4-b.js";
import { d4cPictures } from "./std-d4-c.js";
import { towerPictures } from "./std-d5-a.js";
import { cosmoPictures } from "./std-d5-b.js";
import { scriptPictures } from "./std-d5-c.js";
import { redrawBatch6 } from "./std-b6.js";
import { redrawBatch7 } from "./std-b7.js";
import * as heroines from "../heroines/index.js";
import { SANJI, SHINO, SIMON, GOJO, SAITAMA, SAI, DIO, SUKUNA, MIKU, dumplingStar2, dumplingStar3, dumplingStar4 } from "./f1.js";
import { B1, crimsonMoonStar1, solarFluxStar1, steelVanguardStar1 } from "./b1-dances.js";

const of = (family) => Object.fromEntries(Object.entries(family).map(([id, def]) => [id, hero(id, def)]));
const all = { ...of(breathing), ...of(ninja), ...of(ki), ...of(arcane), ...of(forge), ...of(night), ...of(spire) };
const first = Object.fromEntries(Object.entries(opening).map(([id, def]) => [id, firstStar(id, { ...breathing, ...ninja, ...ki, ...arcane, ...forge, ...night, ...spire }[id], def)]));
// The twelve lead heroes draw their signature techniques as pictures; the rest of their blows keep the stroke.
for (const [id, list] of Object.entries({ ...jump, ...blades, ...brawl, ...dancesOf })) pictures(all[id].strike, list);
for (const [id, list] of Object.entries({ ...jump, ...blades, ...brawl })) pictures(all[id].strike, list);
for (const [id, list] of Object.entries({ ...alchemyPictures, ...hunterPictures, ...breathingPictures, ...d4aPictures, ...d4bPictures, ...d4cPictures })) pictures(all[id].strike, list);
for (const [id, list] of Object.entries({ ...alchemyPictures, ...hunterPictures, ...breathingPictures })) pictures(all[id].strike, list);
for (const [id, list] of Object.entries({ ...towerPictures, ...cosmoPictures, ...scriptPictures })) pictures(all[id].strike, list);
// Cid's first payoff keeps the name "iAmAtomic" in the catalog; here it is filed as his own first star.
export { shadowAtomicStar1, towerRakStar1 } from "./std-b6.js";
export { crimsonMoonStar1, solarFluxStar1, steelVanguardStar1 };

export const waterBreatherMark = all.water_breather.mark; export const waterBreatherStrike = all.water_breather.strike; export const waterBreatherStar2 = all.water_breather.ultis[2]; export const waterBreatherStar3 = all.water_breather.ultis[3]; export const waterBreatherStar4 = all.water_breather.ultis[4];
export const flamePillarMark = all.flame_pillar.mark; export const flamePillarStrike = all.flame_pillar.strike; export const flamePillarStar2 = all.flame_pillar.ultis[2]; export const flamePillarStar3 = all.flame_pillar.ultis[3]; export const flamePillarStar4 = all.flame_pillar.ultis[4];
export const thunderRoninMark = all.thunder_ronin.mark; export const thunderRoninStrike = all.thunder_ronin.strike; export const thunderRoninStar2 = all.thunder_ronin.ultis[2]; export const thunderRoninStar3 = all.thunder_ronin.ultis[3]; export const thunderRoninStar4 = all.thunder_ronin.ultis[4];
export const emeraldSaberMark = all.emerald_saber.mark; export const emeraldSaberStrike = all.emerald_saber.strike; export const emeraldSaberStar2 = all.emerald_saber.ultis[2]; export const emeraldSaberStar3 = all.emerald_saber.ultis[3]; export const emeraldSaberStar4 = all.emerald_saber.ultis[4];
export const crimsonMoonMark = all.crimson_moon.mark; export const crimsonMoonStrike = all.crimson_moon.strike; export const crimsonMoonStar2 = all.crimson_moon.ultis[2]; export const crimsonMoonStar3 = all.crimson_moon.ultis[3]; export const crimsonMoonStar4 = all.crimson_moon.ultis[4];
export const lunarSamuraiMark = all.lunar_samurai.mark; export const lunarSamuraiStrike = all.lunar_samurai.strike; export const lunarSamuraiStar2 = all.lunar_samurai.ultis[2]; export const lunarSamuraiStar3 = all.lunar_samurai.ultis[3]; export const lunarSamuraiStar4 = all.lunar_samurai.ultis[4];
export const sunBreathMark = all.sun_breath.mark; export const sunBreathStrike = all.sun_breath.strike; export const sunBreathStar2 = all.sun_breath.ultis[2]; export const sunBreathStar3 = all.sun_breath.ultis[3]; export const sunBreathStar4 = all.sun_breath.ultis[4];
export const mistBreathMark = all.mist_breath.mark; export const mistBreathStrike = all.mist_breath.strike; export const mistBreathStar2 = all.mist_breath.ultis[2]; export const mistBreathStar3 = all.mist_breath.ultis[3]; export const mistBreathStar4 = all.mist_breath.ultis[4];
export const insectBreathMark = all.insect_breath.mark; export const insectBreathStrike = all.insect_breath.strike; export const insectBreathStar2 = all.insect_breath.ultis[2]; export const insectBreathStar3 = all.insect_breath.ultis[3]; export const insectBreathStar4 = all.insect_breath.ultis[4];
export const loveBreathMark = all.love_breath.mark; export const loveBreathStrike = all.love_breath.strike; export const loveBreathStar2 = all.love_breath.ultis[2]; export const loveBreathStar3 = all.love_breath.ultis[3]; export const loveBreathStar4 = all.love_breath.ultis[4];
export const spiralNinjaMark = all.spiral_ninja.mark; export const spiralNinjaStrike = all.spiral_ninja.strike; export const spiralNinjaStar2 = all.spiral_ninja.ultis[2]; export const spiralNinjaStar3 = all.spiral_ninja.ultis[3]; export const spiralNinjaStar4 = all.spiral_ninja.ultis[4];
export const nineTailsMark = all.nine_tails.mark; export const nineTailsStrike = all.nine_tails.strike; export const nineTailsStar2 = all.nine_tails.ultis[2]; export const nineTailsStar3 = all.nine_tails.ultis[3]; export const nineTailsStar4 = all.nine_tails.ultis[4];
export const stormAvengerMark = all.storm_avenger.mark; export const stormAvengerStrike = all.storm_avenger.strike; export const stormAvengerStar2 = all.storm_avenger.ultis[2]; export const stormAvengerStar3 = all.storm_avenger.ultis[3]; export const stormAvengerStar4 = all.storm_avenger.ultis[4];
export const scarletSharinganMark = all.scarlet_sharingan.mark; export const scarletSharinganStrike = all.scarlet_sharingan.strike; export const scarletSharinganStar2 = all.scarlet_sharingan.ultis[2]; export const scarletSharinganStar3 = all.scarlet_sharingan.ultis[3]; export const scarletSharinganStar4 = all.scarlet_sharingan.ultis[4];
export const beastTamerMark = all.beast_tamer.mark; export const beastTamerStrike = all.beast_tamer.strike; export const beastTamerStar3 = all.beast_tamer.ultis[3]; export const beastTamerStar4 = all.beast_tamer.ultis[4];
export const inkPainterMark = all.ink_painter.mark; export const inkPainterStrike = all.ink_painter.strike; export const inkPainterStar2 = all.ink_painter.ultis[2]; export const inkPainterStar3 = all.ink_painter.ultis[3]; export const inkPainterStar4 = all.ink_painter.ultis[4];
export const insectShifterMark = all.insect_shifter.mark; export const insectShifterStrike = all.insect_shifter.strike; export const insectShifterStar2 = all.insect_shifter.ultis[2]; export const insectShifterStar3 = all.insect_shifter.ultis[3]; export const insectShifterStar4 = all.insect_shifter.ultis[4];
export const sproutGuardianMark = all.sprout_guardian.mark; export const sproutGuardianStrike = all.sprout_guardian.strike; export const sproutGuardianStar2 = all.sprout_guardian.ultis[2]; export const sproutGuardianStar3 = all.sprout_guardian.ultis[3]; export const sproutGuardianStar4 = all.sprout_guardian.ultis[4];
export const soulSwordsmanMark = all.soul_swordsman.mark; export const soulSwordsmanStrike = all.soul_swordsman.strike; export const soulSwordsmanStar2 = all.soul_swordsman.ultis[2]; export const soulSwordsmanStar3 = all.soul_swordsman.ultis[3]; export const soulSwordsmanStar4 = all.soul_swordsman.ultis[4];
export const dreamSwordsmanMark = all.dream_swordsman.mark; export const dreamSwordsmanStrike = all.dream_swordsman.strike; export const dreamSwordsmanStar2 = all.dream_swordsman.ultis[2]; export const dreamSwordsmanStar3 = all.dream_swordsman.ultis[3]; export const dreamSwordsmanStar4 = all.dream_swordsman.ultis[4];
export const electricCatMark = all.electric_cat.mark; export const electricCatStrike = all.electric_cat.strike; export const electricCatStar2 = all.electric_cat.ultis[2]; export const electricCatStar3 = all.electric_cat.ultis[3]; export const electricCatStar4 = all.electric_cat.ultis[4];
export const sawBerserkerMark = all.saw_berserker.mark; export const sawBerserkerStrike = all.saw_berserker.strike; export const sawBerserkerStar2 = all.saw_berserker.ultis[2]; export const sawBerserkerStar3 = all.saw_berserker.ultis[3]; export const sawBerserkerStar4 = all.saw_berserker.ultis[4];
export const sunSaiyanMark = all.sun_saiyan.mark; export const sunSaiyanStrike = all.sun_saiyan.strike; export const sunSaiyanStar2 = all.sun_saiyan.ultis[2]; export const sunSaiyanStar3 = all.sun_saiyan.ultis[3]; export const sunSaiyanStar4 = all.sun_saiyan.ultis[4];
export const kiMasterMark = all.ki_master.mark; export const kiMasterStrike = all.ki_master.strike; export const kiMasterStar2 = all.ki_master.ultis[2]; export const kiMasterStar3 = all.ki_master.ultis[3]; export const kiMasterStar4 = all.ki_master.ultis[4];
export const pegasusKnightMark = all.pegasus_knight.mark; export const pegasusKnightStrike = all.pegasus_knight.strike; export const pegasusKnightStar2 = all.pegasus_knight.ultis[2]; export const pegasusKnightStar3 = all.pegasus_knight.ultis[3]; export const pegasusKnightStar4 = all.pegasus_knight.ultis[4];
export const dragonEmperorMark = all.dragon_emperor.mark; export const dragonEmperorStrike = all.dragon_emperor.strike; export const dragonEmperorStar2 = all.dragon_emperor.ultis[2]; export const dragonEmperorStar3 = all.dragon_emperor.ultis[3]; export const dragonEmperorStar4 = all.dragon_emperor.ultis[4];
export const phoenixSaintMark = all.phoenix_saint.mark; export const phoenixSaintStrike = all.phoenix_saint.strike; export const phoenixSaintStar3 = all.phoenix_saint.ultis[3]; export const phoenixSaintStar4 = all.phoenix_saint.ultis[4];
export const moonSailorMark = all.moon_sailor.mark; export const moonSailorStrike = all.moon_sailor.strike; export const moonSailorStar2 = all.moon_sailor.ultis[2]; export const moonSailorStar3 = all.moon_sailor.ultis[3]; export const moonSailorStar4 = all.moon_sailor.ultis[4];
export const rubberCaptainMark = all.rubber_captain.mark; export const rubberCaptainStrike = all.rubber_captain.strike; export const rubberCaptainStar2 = all.rubber_captain.ultis[2]; export const rubberCaptainStar3 = all.rubber_captain.ultis[3]; export const rubberCaptainStar4 = all.rubber_captain.ultis[4];
export const threeSwordMark = all.three_sword.mark; export const threeSwordStrike = all.three_sword.strike; export const threeSwordStar2 = all.three_sword.ultis[2]; export const threeSwordStar3 = all.three_sword.ultis[3]; export const threeSwordStar4 = all.three_sword.ultis[4];
export const flameBrawlerMark = all.flame_brawler.mark; export const flameBrawlerStrike = all.flame_brawler.strike; export const flameBrawlerStar2 = all.flame_brawler.ultis[2]; export const flameBrawlerStar3 = all.flame_brawler.ultis[3]; export const flameBrawlerStar4 = all.flame_brawler.ultis[4];
export const dumplingChefMark = all.dumpling_chef.mark; export const dumplingChefStrike = all.dumpling_chef.strike; export const dumplingChefStar2 = dumplingStar2; export const dumplingChefStar3 = dumplingStar3; export const dumplingChefStar4 = dumplingStar4;
export const idolMageMark = all.idol_mage.mark; export const idolMageStrike = all.idol_mage.strike; export const idolMageStar2 = all.idol_mage.ultis[2]; export const idolMageStar3 = all.idol_mage.ultis[3]; export const idolMageStar4 = all.idol_mage.ultis[4];
export const infinitySorcererMark = all.infinity_sorcerer.mark; export const infinitySorcererStrike = all.infinity_sorcerer.strike; export const infinitySorcererStar4 = all.infinity_sorcerer.ultis[4];
export const abyssKingMark = all.abyss_king.mark; export const abyssKingStrike = all.abyss_king.strike; export const abyssKingStar2 = all.abyss_king.ultis[2]; export const abyssKingStar3 = all.abyss_king.ultis[3]; export const abyssKingStar4 = all.abyss_king.ultis[4];
export const shadowSummonerMark = all.shadow_summoner.mark; export const shadowSummonerStrike = all.shadow_summoner.strike; export const shadowSummonerStar2 = all.shadow_summoner.ultis[2]; export const shadowSummonerStar3 = all.shadow_summoner.ultis[3]; export const shadowSummonerStar4 = all.shadow_summoner.ultis[4];
export const voidReaperMark = all.void_reaper.mark; export const voidReaperStrike = all.void_reaper.strike; export const voidReaperStar2 = all.void_reaper.ultis[2]; export const voidReaperStar3 = all.void_reaper.ultis[3]; export const voidReaperStar4 = all.void_reaper.ultis[4];
export const spiritMediumMark = all.spirit_medium.mark; export const spiritMediumStrike = all.spirit_medium.strike; export const spiritMediumStar2 = all.spirit_medium.ultis[2]; export const spiritMediumStar3 = all.spirit_medium.ultis[3]; export const spiritMediumStar4 = all.spirit_medium.ultis[4];
export const blueExorcistMark = all.blue_exorcist.mark; export const blueExorcistStrike = all.blue_exorcist.strike; export const blueExorcistStar2 = all.blue_exorcist.ultis[2]; export const blueExorcistStar3 = all.blue_exorcist.ultis[3]; export const blueExorcistStar4 = all.blue_exorcist.ultis[4];
export const fireFairyMark = all.fire_fairy.mark; export const fireFairyStrike = all.fire_fairy.strike; export const fireFairyStar2 = all.fire_fairy.ultis[2]; export const fireFairyStar3 = all.fire_fairy.ultis[3]; export const fireFairyStar4 = all.fire_fairy.ultis[4];
export const blackCloverMark = all.black_clover.mark; export const blackCloverStrike = all.black_clover.strike; export const blackCloverStar2 = all.black_clover.ultis[2]; export const blackCloverStar3 = all.black_clover.ultis[3]; export const blackCloverStar4 = all.black_clover.ultis[4];
export const windYunoMark = all.wind_yuno.mark; export const windYunoStrike = all.wind_yuno.strike; export const windYunoStar2 = all.wind_yuno.ultis[2]; export const windYunoStar3 = all.wind_yuno.ultis[3]; export const windYunoStar4 = all.wind_yuno.ultis[4];
export const devilHunterMark = all.devil_hunter.mark; export const devilHunterStrike = all.devil_hunter.strike; export const devilHunterStar2 = all.devil_hunter.ultis[2]; export const devilHunterStar3 = all.devil_hunter.ultis[3]; export const devilHunterStar4 = all.devil_hunter.ultis[4];
export const storyReaderMark = all.story_reader.mark; export const storyReaderStrike = all.story_reader.strike; export const storyReaderStar1 = all.story_reader.ultis[1]; export const storyReaderStar3 = all.story_reader.ultis[3]; export const storyReaderStar4 = all.story_reader.ultis[4];
export const reincarnatedMageMark = all.reincarnated_mage.mark; export const reincarnatedMageStrike = all.reincarnated_mage.strike; export const reincarnatedMageStar2 = all.reincarnated_mage.ultis[2]; export const reincarnatedMageStar3 = all.reincarnated_mage.ultis[3]; export const reincarnatedMageStar4 = all.reincarnated_mage.ultis[4];
export const returnerMagicMark = all.returner_magic.mark; export const returnerMagicStrike = all.returner_magic.strike; export const returnerMagicStar2 = all.returner_magic.ultis[2]; export const returnerMagicStar3 = all.returner_magic.ultis[3]; export const returnerMagicStar4 = all.returner_magic.ultis[4];
export const slimeKingMark = all.slime_king.mark; export const slimeKingStrike = all.slime_king.strike; export const slimeKingStar2 = all.slime_king.ultis[2]; export const slimeKingStar3 = all.slime_king.ultis[3]; export const slimeKingStar4 = all.slime_king.ultis[4];
export const solarFluxMark = all.solar_flux.mark; export const solarFluxStrike = all.solar_flux.strike; export const solarFluxStar2 = all.solar_flux.ultis[2]; export const solarFluxStar3 = all.solar_flux.ultis[3]; export const solarFluxStar4 = all.solar_flux.ultis[4];
export const steelAlchemistMark = all.steel_alchemist.mark; export const steelAlchemistStrike = all.steel_alchemist.strike; export const steelAlchemistStar4 = all.steel_alchemist.ultis[4];
export const alchemistFlameMark = all.alchemist_flame.mark; export const alchemistFlameStrike = all.alchemist_flame.strike; export const alchemistFlameStar2 = all.alchemist_flame.ultis[2]; export const alchemistFlameStar3 = all.alchemist_flame.ultis[3]; export const alchemistFlameStar4 = all.alchemist_flame.ultis[4];
export const alchemyPrincessMark = all.alchemy_princess.mark; export const alchemyPrincessStrike = all.alchemy_princess.strike; export const alchemyPrincessStar2 = all.alchemy_princess.ultis[2]; export const alchemyPrincessStar3 = all.alchemy_princess.ultis[3]; export const alchemyPrincessStar4 = all.alchemy_princess.ultis[4];
export const stoneScientistMark = all.stone_scientist.mark; export const stoneScientistStrike = all.stone_scientist.strike; export const stoneScientistStar2 = all.stone_scientist.ultis[2]; export const stoneScientistStar3 = all.stone_scientist.ultis[3]; export const stoneScientistStar4 = all.stone_scientist.ultis[4];
export const estateEngineerMark = all.estate_engineer.mark; export const estateEngineerStrike = all.estate_engineer.strike; export const estateEngineerStar2 = all.estate_engineer.ultis[2]; export const estateEngineerStar3 = all.estate_engineer.ultis[3]; export const estateEngineerStar4 = all.estate_engineer.ultis[4];
export const mechaPilotMark = all.mecha_pilot.mark; export const mechaPilotStrike = all.mecha_pilot.strike; export const mechaPilotStar2 = all.mecha_pilot.ultis[2]; export const mechaPilotStar3 = all.mecha_pilot.ultis[3]; export const mechaPilotStar4 = all.mecha_pilot.ultis[4];
export const greatestBuilderMark = all.greatest_builder.mark; export const greatestBuilderStrike = all.greatest_builder.strike; export const greatestBuilderStar2 = all.greatest_builder.ultis[2]; export const greatestBuilderStar3 = all.greatest_builder.ultis[3]; export const greatestBuilderStar4 = all.greatest_builder.ultis[4];
export const nanoMurimMark = all.nano_murim.mark; export const nanoMurimStrike = all.nano_murim.strike; export const nanoMurimStar2 = all.nano_murim.ultis[2]; export const nanoMurimStar3 = all.nano_murim.ultis[3]; export const nanoMurimStar4 = all.nano_murim.ultis[4];
export const heroAcademyMark = all.hero_academy.mark; export const heroAcademyStrike = all.hero_academy.strike; export const heroAcademyStar2 = all.hero_academy.ultis[2]; export const heroAcademyStar3 = all.hero_academy.ultis[3]; export const heroAcademyStar4 = all.hero_academy.ultis[4];
export const blastHeroMark = all.blast_hero.mark; export const blastHeroStrike = all.blast_hero.strike; export const blastHeroStar2 = all.blast_hero.ultis[2]; export const blastHeroStar3 = all.blast_hero.ultis[3]; export const blastHeroStar4 = all.blast_hero.ultis[4];
export const gravityHeroMark = all.gravity_hero.mark; export const gravityHeroStrike = all.gravity_hero.strike; export const gravityHeroStar2 = all.gravity_hero.ultis[2]; export const gravityHeroStar3 = all.gravity_hero.ultis[3]; export const gravityHeroStar4 = all.gravity_hero.ultis[4];
export const frostFlameMark = all.frost_flame.mark; export const frostFlameStrike = all.frost_flame.strike; export const frostFlameStar3 = all.frost_flame.ultis[3]; export const frostFlameStar4 = all.frost_flame.ultis[4];
export const capedPuncherMark = all.caped_puncher.mark; export const capedPuncherStrike = all.caped_puncher.strike; export const capedPuncherStar2 = all.caped_puncher.ultis[2]; export const capedPuncherStar3 = all.caped_puncher.ultis[3]; export const capedPuncherStar4 = all.caped_puncher.ultis[4];
export const heroHunterMark = all.hero_hunter.mark; export const heroHunterStrike = all.hero_hunter.strike; export const heroHunterStar2 = all.hero_hunter.ultis[2]; export const heroHunterStar3 = all.hero_hunter.ultis[3]; export const heroHunterStar4 = all.hero_hunter.ultis[4];
export const esperChildMark = all.esper_child.mark; export const esperChildStrike = all.esper_child.strike; export const esperChildStar2 = all.esper_child.ultis[2]; export const esperChildStar3 = all.esper_child.ultis[3]; export const esperChildStar4 = all.esper_child.ultis[4];
export const boxerGhostMark = all.boxer_ghost.mark; export const boxerGhostStrike = all.boxer_ghost.strike; export const boxerGhostStar2 = all.boxer_ghost.ultis[2]; export const boxerGhostStar3 = all.boxer_ghost.ultis[3]; export const boxerGhostStar4 = all.boxer_ghost.ultis[4];
export const murimLogMark = all.murim_log.mark; export const murimLogStrike = all.murim_log.strike; export const murimLogStar2 = all.murim_log.ultis[2]; export const murimLogStar3 = all.murim_log.ultis[3]; export const murimLogStar4 = all.murim_log.ultis[4];
export const ironMonkMark = all.iron_monk.mark; export const ironMonkStrike = all.iron_monk.strike; export const ironMonkStar2 = all.iron_monk.ultis[2]; export const ironMonkStar3 = all.iron_monk.ultis[3]; export const ironMonkStar4 = all.iron_monk.ultis[4];
export const barbarianSurvivorMark = all.barbarian_survivor.mark; export const barbarianSurvivorStrike = all.barbarian_survivor.strike; export const barbarianSurvivorStar2 = all.barbarian_survivor.ultis[2]; export const barbarianSurvivorStar3 = all.barbarian_survivor.ultis[3]; export const barbarianSurvivorStar4 = all.barbarian_survivor.ultis[4];
export const godspeedKidMark = all.godspeed_kid.mark; export const godspeedKidStrike = all.godspeed_kid.strike; export const godspeedKidStar2 = all.godspeed_kid.ultis[2];
export const huntersChainMark = all.hunters_chain.mark; export const huntersChainStrike = all.hunters_chain.strike; export const huntersChainStar2 = all.hunters_chain.ultis[2]; export const huntersChainStar3 = all.hunters_chain.ultis[3]; export const huntersChainStar4 = all.hunters_chain.ultis[4];
export const cardMagicianMark = all.card_magician.mark; export const cardMagicianStrike = all.card_magician.strike; export const cardMagicianStar2 = all.card_magician.ultis[2]; export const cardMagicianStar3 = all.card_magician.ultis[3]; export const cardMagicianStar4 = all.card_magician.ultis[4];
export const levellingFarmerMark = all.levelling_farmer.mark; export const levellingFarmerStrike = all.levelling_farmer.strike; export const levellingFarmerStar2 = all.levelling_farmer.ultis[2]; export const levellingFarmerStar3 = all.levelling_farmer.ultis[3]; export const levellingFarmerStar4 = all.levelling_farmer.ultis[4];
export const chainHunterMark = all.chain_hunter.mark; export const chainHunterStrike = all.chain_hunter.strike; export const chainHunterStar2 = all.chain_hunter.ultis[2]; export const chainHunterStar4 = all.chain_hunter.ultis[4];
export const spyThornMark = all.spy_thorn.mark; export const spyThornStrike = all.spy_thorn.strike; export const spyThornStar2 = all.spy_thorn.ultis[2]; export const spyThornStar3 = all.spy_thorn.ultis[3]; export const spyThornStar4 = all.spy_thorn.ultis[4];
export const chainsawHeartMark = all.chainsaw_heart.mark; export const chainsawHeartStrike = all.chainsaw_heart.strike; export const chainsawHeartStar2 = all.chainsaw_heart.ultis[2]; export const chainsawHeartStar3 = all.chainsaw_heart.ultis[3]; export const chainsawHeartStar4 = all.chainsaw_heart.ultis[4];
export const bombDevilMark = all.bomb_devil.mark; export const bombDevilStrike = all.bomb_devil.strike; export const bombDevilStar2 = all.bomb_devil.ultis[2]; export const bombDevilStar3 = all.bomb_devil.ultis[3]; export const bombDevilStar4 = all.bomb_devil.ultis[4];
export const soloMonarchMark = all.solo_monarch.mark; export const soloMonarchStrike = all.solo_monarch.strike; export const soloMonarchStar2 = all.solo_monarch.ultis[2]; export const soloMonarchStar3 = all.solo_monarch.ultis[3]; export const soloMonarchStar4 = all.solo_monarch.ultis[4];
export const soloIronMark = all.solo_iron.mark; export const soloIronStrike = all.solo_iron.strike; export const soloIronStar2 = all.solo_iron.ultis[2]; export const soloIronStar3 = all.solo_iron.ultis[3]; export const soloIronStar4 = all.solo_iron.ultis[4];
export const shadowAtomicMark = all.shadow_atomic.mark; export const shadowAtomicStrike = all.shadow_atomic.strike; export const shadowAtomicStar2 = all.shadow_atomic.ultis[2]; export const shadowAtomicStar3 = all.shadow_atomic.ultis[3]; export const shadowAtomicStar4 = all.shadow_atomic.ultis[4];
export const nobleVampireMark = all.noble_vampire.mark; export const nobleVampireStrike = all.noble_vampire.strike; export const nobleVampireStar2 = all.noble_vampire.ultis[2]; export const nobleVampireStar3 = all.noble_vampire.ultis[3]; export const nobleVampireStar4 = all.noble_vampire.ultis[4];
export const timeSageMark = all.time_sage.mark; export const timeSageStrike = all.time_sage.strike; export const timeSageStar2 = all.time_sage.ultis[2]; export const timeSageStar3 = all.time_sage.ultis[3]; export const timeSageStar4 = all.time_sage.ultis[4];
export const timeLeaperMark = all.time_leaper.mark; export const timeLeaperStrike = all.time_leaper.strike; export const timeLeaperStar2 = all.time_leaper.ultis[2]; export const timeLeaperStar3 = all.time_leaper.ultis[3]; export const timeLeaperStar4 = all.time_leaper.ultis[4];
export const towerBamMark = all.tower_bam.mark; export const towerBamStrike = all.tower_bam.strike; export const towerBamStar2 = all.tower_bam.ultis[2]; export const towerBamStar3 = all.tower_bam.ultis[3]; export const towerBamStar4 = all.tower_bam.ultis[4];
export const towerKhunMark = all.tower_khun.mark; export const towerKhunStrike = all.tower_khun.strike; export const towerKhunStar2 = all.tower_khun.ultis[2]; export const towerKhunStar3 = all.tower_khun.ultis[3]; export const towerKhunStar4 = all.tower_khun.ultis[4];
export const towerRakMark = all.tower_rak.mark; export const towerRakStrike = all.tower_rak.strike; export const towerRakStar2 = all.tower_rak.ultis[2]; export const towerRakStar3 = all.tower_rak.ultis[3]; export const towerRakStar4 = all.tower_rak.ultis[4];
export const towerClimberMark = all.tower_climber.mark; export const towerClimberStrike = all.tower_climber.strike; export const towerClimberStar2 = all.tower_climber.ultis[2]; export const towerClimberStar3 = all.tower_climber.ultis[3]; export const towerClimberStar4 = all.tower_climber.ultis[4];
export const spearHeroMark = all.spear_hero.mark; export const spearHeroStrike = all.spear_hero.strike; export const spearHeroStar2 = all.spear_hero.ultis[2]; export const spearHeroStar3 = all.spear_hero.ultis[3]; export const spearHeroStar4 = all.spear_hero.ultis[4];
export const mountHuaMark = all.mount_hua.mark; export const mountHuaStrike = all.mount_hua.strike; export const mountHuaStar2 = all.mount_hua.ultis[2]; export const mountHuaStar3 = all.mount_hua.ultis[3]; export const mountHuaStar4 = all.mount_hua.ultis[4];
export const plumSwordsmanMark = all.plum_swordsman.mark; export const plumSwordsmanStrike = all.plum_swordsman.strike; export const plumSwordsmanStar2 = all.plum_swordsman.ultis[2]; export const plumSwordsmanStar3 = all.plum_swordsman.ultis[3]; export const plumSwordsmanStar4 = all.plum_swordsman.ultis[4];
export const murimRebornMark = all.murim_reborn.mark; export const murimRebornStrike = all.murim_reborn.strike; export const murimRebornStar2 = all.murim_reborn.ultis[2]; export const murimRebornStar3 = all.murim_reborn.ultis[3]; export const murimRebornStar4 = all.murim_reborn.ultis[4];
export const nanoDemonMark = all.nano_demon.mark; export const nanoDemonStrike = all.nano_demon.strike; export const nanoDemonStar2 = all.nano_demon.ultis[2]; export const nanoDemonStar3 = all.nano_demon.ultis[3]; export const nanoDemonStar4 = all.nano_demon.ultis[4];
export const azureBladeMark = all.azure_blade.mark; export const azureBladeStrike = all.azure_blade.strike; export const azureBladeStar2 = all.azure_blade.ultis[2]; export const azureBladeStar3 = all.azure_blade.ultis[3]; export const azureBladeStar4 = all.azure_blade.ultis[4];
export const auroraValkyrieMark = all.aurora_valkyrie.mark; export const auroraValkyrieStrike = all.aurora_valkyrie.strike; export const auroraValkyrieStar2 = all.aurora_valkyrie.ultis[2]; export const auroraValkyrieStar3 = all.aurora_valkyrie.ultis[3]; export const auroraValkyrieStar4 = all.aurora_valkyrie.ultis[4];
export const steelVanguardMark = all.steel_vanguard.mark; export const steelVanguardStrike = all.steel_vanguard.strike; export const steelVanguardStar2 = all.steel_vanguard.ultis[2]; export const steelVanguardStar3 = all.steel_vanguard.ultis[3]; export const steelVanguardStar4 = all.steel_vanguard.ultis[4];
export const skyScoutMark = all.sky_scout.mark; export const skyScoutStrike = all.sky_scout.strike; export const skyScoutStar2 = all.sky_scout.ultis[2]; export const skyScoutStar3 = all.sky_scout.ultis[3]; export const skyScoutStar4 = all.sky_scout.ultis[4];
export const titanHeirMark = all.titan_heir.mark; export const titanHeirStrike = all.titan_heir.strike; export const titanHeirStar2 = all.titan_heir.ultis[2]; export const titanHeirStar4 = all.titan_heir.ultis[4];
export const shieldHeroMark = all.shield_hero.mark; export const shieldHeroStrike = all.shield_hero.strike; export const shieldHeroStar2 = all.shield_hero.ultis[2]; export const shieldHeroStar3 = all.shield_hero.ultis[3]; export const shieldHeroStar4 = all.shield_hero.ultis[4];
export const dungeonFarmerMark = all.dungeon_farmer.mark; export const dungeonFarmerStrike = all.dungeon_farmer.strike; export const dungeonFarmerStar2 = all.dungeon_farmer.ultis[2]; export const dungeonFarmerStar3 = all.dungeon_farmer.ultis[3]; export const dungeonFarmerStar4 = all.dungeon_farmer.ultis[4];
export const readerOmniscientMark = all.reader_omniscient.mark; export const readerOmniscientStrike = all.reader_omniscient.strike; export const readerOmniscientStar2 = all.reader_omniscient.ultis[2]; export const readerOmniscientStar3 = all.reader_omniscient.ultis[3]; export const readerOmniscientStar4 = all.reader_omniscient.ultis[4];
export const constellationWriterMark = all.constellation_writer.mark; export const constellationWriterStrike = all.constellation_writer.strike; export const constellationWriterStar2 = all.constellation_writer.ultis[2]; export const constellationWriterStar3 = all.constellation_writer.ultis[3]; export const constellationWriterStar4 = all.constellation_writer.ultis[4];
export const unordinaryAceMark = all.unordinary_ace.mark; export const unordinaryAceStrike = all.unordinary_ace.strike; export const unordinaryAceStar2 = all.unordinary_ace.ultis[2]; export const unordinaryAceStar3 = all.unordinary_ace.ultis[3]; export const unordinaryAceStar4 = all.unordinary_ace.ultis[4];

// The heroes whose first star was redrawn: its ultimate and the blow that closes an ordinary combo.
export const insectBreathStar1 = first.insect_breath.star1; export const insectBreathFinish = first.insect_breath.finish;
export const spiralNinjaStar1 = first.spiral_ninja.star1; export const spiralNinjaFinish = first.spiral_ninja.finish;
export const beastTamerFinish = first.beast_tamer.finish;
export const flamePillarStar1 = first.flame_pillar.star1; export const flamePillarFinish = first.flame_pillar.finish;
export const insectShifterStar1 = first.insect_shifter.star1; export const insectShifterFinish = first.insect_shifter.finish;
export const pegasusKnightStar1 = first.pegasus_knight.star1; export const pegasusKnightFinish = first.pegasus_knight.finish;
export const spearHeroStar1 = first.spear_hero.star1;
export const towerKhunStar1 = first.tower_khun.star1; export const towerKhunFinish = first.tower_khun.finish;
export const reincarnatedMageStar1 = first.reincarnated_mage.star1; export const reincarnatedMageFinish = first.reincarnated_mage.finish;
export const moonSailorStar1 = first.moon_sailor.star1; export const moonSailorFinish = first.moon_sailor.finish;
export const readerOmniscientStar1 = first.reader_omniscient.star1; export const readerOmniscientFinish = first.reader_omniscient.finish;
export const returnerMagicStar1 = first.returner_magic.star1; export const returnerMagicFinish = first.returner_magic.finish;
export const dungeonFarmerStar1 = first.dungeon_farmer.star1; 
export const boxerGhostStar1 = first.boxer_ghost.star1;
export const murimLogStar1 = first.murim_log.star1; export const murimLogFinish = first.murim_log.finish;
export const unordinaryAceStar1 = first.unordinary_ace.star1;
export const gravityHeroStar1 = first.gravity_hero.star1; export const gravityHeroFinish = first.gravity_hero.finish;
export * from "./lead-jump.js";
export * from "./lead-blades.js";
export * from "./lead-brawl.js";

// Group 1B (main heroes and fan favourites): pictures for a first ultimate, a finisher and two techniques each.
import { dressA } from "./nhom1b-a.js";
export { heroAcademyStar1, heroAcademyFinish, titanHeirStar1, blackCloverStar1, blackCloverFinish, azureBladeStar1, azureBladeFinish } from "./nhom1b-a.js";
dressA(all);
import { dressB } from "./nhom1b-b.js";
export { levellingFarmerStar1, levellingFarmerFinish, abyssKingStar1, abyssKingFinish, scarletSharinganStar1, scarletSharinganFinish, godspeedKidStar1, godspeedKidFinish } from "./nhom1b-b.js";
dressB(all);
import { dressC } from "./nhom1b-c.js";
export { thunderRoninStar1, thunderRoninFinish, waterBreatherStar1, waterBreatherFinish, kiMasterStar1, kiMasterFinish } from "./nhom1b-c.js";
dressC(all);
export { auroraValkyrieStar1, auroraValkyrieFinish, idolMageStar1, idolMageFinish, loveBreathStar1, loveBreathFinish } from "./nhom2b.js";

// Group 3: a first ultimate, a finisher and two techniques each (Seiya and Kim Dokja: three more techniques).
import { dressA as dress3A } from "./nhom3-a.js";
export { steelAlchemistStar1, steelAlchemistFinish, timeSageStar1, timeSageFinish, fireFairyStar1, fireFairyFinish, stoneScientistStar1, stoneScientistFinish, slimeKingStar1, slimeKingFinish } from "./nhom3-a.js";
dress3A(all);
import { dressB as dress3B } from "./nhom3-b.js";
export { shieldHeroStar1, shieldHeroFinish, timeLeaperStar1, timeLeaperFinish, towerBamStar1, towerBamFinish, mountHuaStar1, mountHuaFinish } from "./nhom3-b.js";
dress3B(all);
export { alchemistFlameFinish, alchemistFlameStar1, nanoMurimStar1, alchemyPrincessFinish, alchemyPrincessStar1, mechaPilotFinish, estateEngineerFinish, estateEngineerStar1, greatestBuilderStar1 } from "./std-d3-alchemy.js";
export { chainHunterFinish, chainHunterStar1, huntersChainFinish, huntersChainStar1, cardMagicianFinish, cardMagicianStar1, bombDevilFinish, bombDevilStar1 } from "./std-d3-hunter.js";
export { emeraldSaberFinish, emeraldSaberStar1, crimsonMoonFinish, mistBreathFinish, mistBreathStar1, lunarSamuraiStar1 } from "./std-d3-breathing.js";
export { windYunoFinish, windYunoStar1, storyReaderFinish, devilHunterStar1, murimRebornFinish, murimRebornStar1, plumSwordsmanFinish, plumSwordsmanStar1 } from "./std-d4-a.js";
export { nanoDemonFinish, nanoDemonStar1, nobleVampireFinish, nobleVampireStar1, soloIronFinish, soloIronStar1, shadowAtomicFinish, blueExorcistFinish, blueExorcistStar1 } from "./std-d4-b.js";
export { spiritMediumFinish, spiritMediumStar1, shadowSummonerStar1, voidReaperStar1, dreamSwordsmanFinish, dreamSwordsmanStar1, electricCatStar1 } from "./std-d4-c.js";

// Batch 5 of the standard heroes: redrawn finishers and first ultimates.
export { towerClimberFinish, towerClimberStar1, towerRakFinish, spearHeroFinish, boxerGhostFinish, barbarianSurvivorStar1 } from "./std-d5-a.js";
export { ironMonkFinish, flameBrawlerFinish, flameBrawlerStar1, dumplingChefStar1, dragonEmperorFinish, dragonEmperorStar1, phoenixSaintFinish } from "./std-d5-b.js";
export { heroHunterFinish, heroHunterStar1, frostFlameStar1, constellationWriterStar1, unordinaryAceFinish } from "./std-d5-c.js";

// The six heroes whose ordinary blows still had only the swung stroke: two techniques and a finisher each.
import { dressSix } from "./std-d6.js";
export { inkPainterFinish, solarFluxFinish, blastHeroFinish, esperChildFinish, steelVanguardFinish } from "./std-d6.js";
dressSix(all);

// Wave 2 (heroes 16-30): the redrawn blows.
import { b2Pictures } from "./std-b2.js";
for (const [id, list] of Object.entries(b2Pictures)) pictures(all[id].strike, list);
export { infinitySorcererStar2, infinitySorcererStar3, ironMonkStar1, steelAlchemistStar2, steelAlchemistStar3, godspeedKidStar3, godspeedKidStar4, chainHunterStar3, frostFlameStar2 } from "./std-b2.js";
import { kibaDances, hashiramaDances } from "./b3.js";
export { beastTamerStar1, beastTamerStar2, mechaPilotStar1, phoenixSaintStar1, phoenixSaintStar2, storyReaderStar2 } from "./b3.js";
pictures(beastTamerStrike, kibaDances);
pictures(sproutGuardianStrike, hashiramaDances);
// Wave 4 (heroes 46-60): the redrawn blows.
import { redraw, dungeonFarmerDances, sawBerserkerDances, dreamSwordsmanDances, heroHunterDances, titanHeirDances } from "./std-b4.js";
for (const [id, list] of Object.entries({ dungeon_farmer: dungeonFarmerDances, saw_berserker: sawBerserkerDances, dream_swordsman: dreamSwordsmanDances, hero_hunter: heroHunterDances, titan_heir: titanHeirDances })) redraw(all[id].strike, list, pictures);
export { dungeonFarmerFinish, sawBerserkerStar1, sawBerserkerFinish, titanHeirFinish, titanHeirStar3, rubberCaptainFinish } from "./std-b4.js";

// Batch 1: last, so no later wrapper takes these pictures for one of its own.
for (const [id, list] of Object.entries(B1)) pictures(all[id].strike, list);
// Batch 5 (heroes 61-75): a picture for every technique, after all earlier lists.
import { B5 } from "./std-b5.js";
for (const [id, list] of Object.entries(B5)) pictures(all[id].strike, list);
export { blastHeroStar1, esperChildStar1 } from "./std-b5.js";

// Batch 6 (heroes 76-90): laid over the blows and stars that did not yet name their hero, after every earlier dressing.
redrawBatch6(all, first);

// Batch 7 (heroes 91-105).
redrawBatch7(all, heroines);
export { frostDemonMaidStar2, frostSpiritStar4, iceGeneralStar4, snowDancerStar4, oniPrincessStar1, oniPrincessStar2 } from "./std-b7.js";

// Batch 10 (heroes 136-150).
import { redrawBatch10 } from "./b10.js";
redrawBatch10(heroines);
export { byakuganPrincessStar3, redDivaStar4, crimsonExplosionStar2, titaniaKnightStar3, lycorisAceStar3, electroArchonStar2, jadeLightningStar2, crimsonArcherStar1, crimsonArcherStar4, scarfSentinelStar2, scarfSentinelStar3, zeninBladeStar3, bambooDemonStar2, bloodFiendStar4, controlDevilStar3 } from "./b10.js";

// B4 (heroes 46-105): pictures for blows that still shared one.
import { redrawF2 } from "./f2.js";
redrawF2(all, first);
export { snowDancerStar1 } from "./f2.js";

// Laid last, over whatever an earlier dress gave these strikes.
for (const [id, list] of Object.entries({ dumpling_chef: SANJI, insect_shifter: SHINO, mecha_pilot: SIMON, infinity_sorcerer: GOJO, caped_puncher: SAITAMA, ink_painter: SAI, time_sage: DIO, abyss_king: SUKUNA, idol_mage: MIKU })) pictures(all[id].strike, list);
