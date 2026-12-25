import assert from 'node:assert/strict';
import test from 'node:test';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { HERO_IDENTITY, heroKitAt } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import * as heroPictures from '../lib/pixelfx/fx/signature/heroes/index.js';
import * as heroinePictures from '../lib/pixelfx/fx/signature/heroines/index.js';
import { heroUltiAt } from '../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts';
import { createFrame, clearFrame, createFx } from '../lib/pixelfx/core/index.js';

const PILOT = {
  three_sword: ['oniGiri', 'poundCannon', 'asuraDemon'],
  sun_breath: ['hinokamiDance', 'sunHaloDragon', 'thirteenthForm'],
  infinity_sorcerer: ['hollowPurple', 'lapseBlue', 'unlimitedVoid'],
  caped_puncher: ['seriousPunch'],
  dumpling_chef: ['diableJambe'],
  flame_brawler: ['fireFist'],
  steel_vanguard: ['dragonSlayer'],
  lunar_samurai: ['moonBlades'],
  solar_flux: ['cruelSun'],
  emerald_saber: ['windScars'],
  thunder_ronin: ['thunderclapFlash'],
  sky_scout: ['odmSpin'],
  spiral_ninja: ['flyingRaijin'],
  time_sage: ['theWorld'],
  card_magician: ['bungeeGum'],
  godspeed_kid: ['godspeed'],
  levelling_farmer: ['jajanken'],
  steel_alchemist: ['transmutation'],
  moon_sailor: ['moonTiara'],
  frost_flame: ['halfColdHalfHot'],
  hero_academy: ['detroitSmash'],
  blast_hero: ['howitzerImpact'],
  slime_king: ['predator'],
  time_leaper: ['returnByDeath'],
  shadow_atomic: ['atomic'],
  sprout_guardian: ['deepForest'],
  mount_hua: ['plumBlossom'],
  plum_swordsman: ['plumBlossom'],
  hunters_chain: ['chainJudgment'],
  alchemist_flame: ['snapFlame'],
  iron_monk: ['guanyin'],
  sun_saiyan: ['kamehameha'],
  ki_master: ['finalFlash'],
  pegasus_knight: ['pegasusMeteor'],
  dragon_emperor: ['rozanDragon'],
  phoenix_saint: ['phoenixWings'],
  rubber_captain: ['gomuGatling'],
  soul_swordsman: ['getsuga'],
  dream_swordsman: ['mirrorShatter'],
  electric_cat: ['shunko'],
  saw_berserker: ['zarakiCleave'],
  void_reaper: ['soulResonance'],
  nine_tails: ['rasengan'],
  storm_avenger: ['kirin'],
  scarlet_sharingan: ['kamui'],
  beast_tamer: ['gatsuga'],
  ink_painter: ['inkBeasts'],
  insect_shifter: ['kikaichu'],
  water_breather: ['deadCalm'],
  flame_pillar: ['flameTiger'],
  crimson_moon: ['soundScore'],
  mist_breath: ['mistMoon'],
  insect_breath: ['butterflySting'],
  love_breath: ['loveWhip'],
  gravity_hero: ['meteorRain'],
  hero_hunter: ['flowingWaterFist'],
  esper_child: ['psychicCrush'],
  chain_hunter: ['quinqueScythe'],
  spy_thorn: ['thornNeedles'],
  chainsaw_heart: ['chainsawRev'],
  bomb_devil: ['bombKiss'],
  abyss_king: ['dismantle'],
  shadow_summoner: ['divineDogs'],
  spirit_medium: ['windTunnel'],
  blue_exorcist: ['blueFlames'],
  azure_blade: ['starburstStream'],
  aurora_valkyrie: ['flashingPenetrator'],
  titan_heir: ['titanHardening'],
  shield_hero: ['shieldPrison'],
  dungeon_farmer: ['argonaut'],
  fire_fairy: ['fireDragonRoar'],
  black_clover: ['antiMagicSlash'],
  wind_yuno: ['spiritDive'],
  devil_hunter: ['dimensionSlash'],
  story_reader: ['storyReaderStar1'],
  reincarnated_mage: ['triElement'],
  murim_reborn: ['northernFrost'],
  nano_demon: ['nanoCircuit'],
  mecha_pilot: ['gigaDrill'],
  alchemy_princess: ['alkahestLotus'],
  stone_scientist: ['stoneRevival'],
  estate_engineer: ['blueprintBuild'],
  greatest_builder: ['capsulePoof'],
  nano_murim: ['netrunnerHack'],
  boxer_ghost: ['dempseyRoll'],
  murim_log: ['hokutoHundred'],
  barbarian_survivor: ['berserkerAxe'],
  idol_mage: ['concertWave'],
  unordinary_ace: ['kineticQuake'],
  solo_monarch: ['shadowArmy'],
  solo_iron: ['igrisBlood'],
  noble_vampire: ['batFrenzy'],
  tower_bam: ['slayerWave'],
  tower_khun: ['iceLanceRain'],
  tower_rak: ['thunderSpear'],
  tower_climber: ['gaeBolg'],
  spear_hero: ['meteorSpear'],
  control_devil: ['controlChains'],
  starlight_idol: ['starlightIdol'],
  auto_memory_doll: ['memoryLetter'],
  cosplay_queen: ['cosplayPrism'],
  clock_spirit: ['quantumClock'],
  crimson_archer: ['moonlightArrow'],
  imperial_apothecary: ['elixirBloom'],
  electro_archon: ['musouSlash'],
  hydro_actress: ['operaDeluge'],
  jade_lightning: ['stellarThunder'],
  eternal_elf: ['zoltraakRay'],
  frost_demon_maid: ['oniFlail'],
  king_of_knights: ['excaliburBeam'],
  bamboo_demon: ['explodingBlood'],
  darling_pilot: ['streliziaLance'],
  crimson_explosion: ['megaExplosion'],
  frost_spirit: ['icicleCathedral'],
  ice_general: ['mahapadmaFreeze'],
  snow_dancer: ['hakkaTogame'],
  oni_princess: ['thunderBagua'],
  giant_maiden: ['gideonQuake'],
  slug_hokage: ['byakugoImpact'],
  stone_empress: ['meroBeam'],
  obsidian_guardian: ['ginnungagapWall'],
  quantum_bunny: ['quantumParadox'],
  time_rebel: ['chronoShield'],
  goddess_hope: ['roseArrow'],
  storm_navigator: ['zeusTempest'],
  water_goddess: ['sacredDeluge'],
  water_king_mage: ['cumulonimbusCast'],
  yorha_blade: ['virtuousSlash'],
  cyborg_eighteen: ['destructoDisc'],
  phantom_sniper: ['hecateSnipe'],
  bloom_scholar: ['cienFleur'],
  blossom_medic: ['cherryClash'],
  flower_breather: ['peonySlash'],
  purple_mage: ['soulTrackVolley'],
  card_captor: ['clowStarCircle'],
  star_dress_mage: ['uranoMetria'],
  crimson_magus: ['jewelZelretch'],
  psychic_gyaru: ['moeTriBeam'],
  dancer_hunter: ['swordWaltz'],
  byakugan_princess: ['twinLionFists'],
  red_diva: ['totMusica'],
  titania_knight: ['heavensWheel'],
  lycoris_ace: ['lycorisFlash'],
  railgun_ace: ['coinRailgun'],
  scarf_sentinel: ['crimsonScarfSpin'],
  zenin_blade: ['splitSoulCut'],
  blood_fiend: ['bloodCarnage'],
};

test('the pilot signature moves paint pixels across their whole life', () => {
  for (const fxs of Object.values(PILOT)) for (const name of fxs) {
    const mod = PFX[name];
    assert.ok(mod, `${name} is in the catalog`);
    const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin, frame = createFrame(w, h);
    const fx = createFx(mod, { x: ox, y: oy, seed: 3 });
    let lit = 0;
    for (let t = 0; t < mod.meta.duration; t += 1 / 30) {
      fx.update(1 / 30); clearFrame(frame); fx.draw(frame);
      lit = Math.max(lit, frame.color.reduce((n, c) => n + (c ? 1 : 0), 0));
    }
    assert.ok(lit > 60, `${name} drew ${lit} pixels`);
  }
});

/** Star payoffs that have no newer picture to take their place: each is drawn for that hero and stays as its ultimate's blow. */
const KEPT_PAYOFF = {
  crimson_moon: { 1: 'soundScore' },
  phoenix_saint: { 1: 'phoenixWings' },
  saw_berserker: { 1: 'zarakiCleave' },
  infinity_sorcerer: { 2: 'lapseBlue', 3: 'hollowPurple' },
  solar_flux: { 1: 'cruelSun' },
  mecha_pilot: { 1: 'gigaDrill' },
  blast_hero: { 1: 'howitzerImpact' },
  esper_child: { 1: 'psychicCrush' },
  iron_monk: { 1: 'guanyin' },
  shadow_atomic: { 1: 'iAmAtomic' },
  tower_rak: { 1: 'thunderSpear' },
  steel_vanguard: { 1: 'dragonSlayer' },
  frost_demon_maid: { 2: 'oniFlail' },
  frost_spirit: { 4: 'icicleCathedral' },
  ice_general: { 4: 'mahapadmaFreeze' },
  snow_dancer: { 4: 'hakkaTogame' },
  oni_princess: { 1: 'thunderBagua', 2: 'getsuga' },
  giant_maiden: { 2: 'gideonQuake' },
  slug_hokage: { 2: 'byakugoImpact' },
  obsidian_guardian: { 4: 'ginnungagapWall' },
  quantum_bunny: { 2: 'quantumParadox' },
  time_rebel: { 2: 'chronoShield' },
  clock_spirit: { 2: 'quantumClock' },
  goddess_hope: { 2: 'roseArrow' },
  hydro_actress: { 3: 'operaDeluge' },
  storm_navigator: { 3: 'zeusTempest' },
  water_goddess: { 4: 'sacredDeluge' },
  water_king_mage: { 3: 'cumulonimbusCast' },
  auto_memory_doll: { 4: 'memoryLetter' },
  cyborg_eighteen: { 3: 'destructoDisc' },
  phantom_sniper: { 1: 'hecateSnipe' },
  imperial_apothecary: { 4: 'elixirBloom' },
  bloom_scholar: { 1: 'cienFleur' },
  blossom_medic: { 1: 'cherryClash' },
  flower_breather: { 2: 'peonySlash' },
  cosplay_queen: { 3: 'cosplayPrism' },
  purple_mage: { 1: 'soulTrackVolley' },
  card_captor: { 4: 'clowStarCircle' },
  star_dress_mage: { 4: 'uranoMetria' },
  crimson_magus: { 3: 'jewelZelretch' },
  psychic_gyaru: { 3: 'moeTriBeam' },
  king_of_knights: { 2: 'excaliburBeam' },
  dancer_hunter: { 2: 'swordWaltz' },
  byakugan_princess: { 3: 'twinLionFists' },
  red_diva: { 4: 'totMusica' },
  crimson_explosion: { 2: 'megaExplosion' },
  titania_knight: { 3: 'heavensWheel' },
  lycoris_ace: { 3: 'lycorisFlash' },
  electro_archon: { 2: 'musouSlash' },
  jade_lightning: { 2: 'stellarThunder' },
  crimson_archer: { 1: 'windScars', 4: 'moonlightArrow' },
  scarf_sentinel: { 2: 'crimsonScarfSpin', 3: 'thunderSpear' },
  zenin_blade: { 3: 'splitSoulCut' },
  bamboo_demon: { 2: 'explodingBlood' },
  blood_fiend: { 4: 'bloodCarnage' },
  control_devil: { 3: 'controlChains' },
};

const camel = (id) => id.replace(/_(\w)/g, (_, ch) => ch.toUpperCase());
const DRAWN = new Set([...Object.values(heroPictures), ...Object.values(heroinePictures)]);

test('every cue of every hero, at every star, is a picture of that hero', () => {
  const owner = new Map();
  const own = (id, cue, where) => {
    const mod = PFX[cue.fx];
    assert.ok(DRAWN.has(mod), `${where}: ${cue.fx} is not one of the hero pictures`);
    assert.ok((owner.get(cue.fx) ?? owner.set(cue.fx, id).get(cue.fx)) === id, `${where}: ${cue.fx} belongs to ${owner.get(cue.fx)}`);
    // A strike is never the bare swung stroke: it names one of the hero's pictures.
    if (cue.fx.startsWith(camel(id)) && /(Strike|Dance)$/.test(cue.fx)) assert.ok(mod.meta.dances.includes(cue.opts?.dance), `${where}: ${cue.fx} ${cue.opts?.dance}`);
  };
  for (const id of Object.keys(HERO_IDENTITY)) for (const star of [1, 2, 3, 4]) {
    const kit = heroKitAt(id, star);
    for (const blow of [...kit.techniques, kit.finisher]) for (const cue of blow.cues) own(id, cue, `${id} ★${star} ${blow.name}`);
    const phases = heroUltiAt(id, star).phases;
    const payoff = phases.filter((p) => !p.aftershock).at(-1);
    for (const cue of phases) if (!(cue === payoff && cue.fx === KEPT_PAYOFF[id]?.[star])) own(id, cue, `${id} ★${star} ultimate`);
  }
});
