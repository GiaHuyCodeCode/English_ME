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
