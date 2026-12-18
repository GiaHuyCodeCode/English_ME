import assert from 'node:assert/strict';
import test from 'node:test';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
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
  story_reader: ['seaDragon'],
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

test('each pilot hero names its signature moves with its own effects', () => {
  for (const [id, fxs] of Object.entries(PILOT)) {
    const used = new Set();
    const id0 = HERO_IDENTITY[id];
    for (const cue of [...id0.techniques.flatMap((t) => t.cues), ...id0.finisher.cues]) used.add(cue.fx);
    for (const name of fxs.slice(0, 2)) assert.ok(used.has(name), `${id} uses ${name}`);
  }
});
