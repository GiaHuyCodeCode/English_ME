import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { WARRIOR_KITS, WARRIOR_ROSTER } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { drawWarriorChibi, getHeroRigPoints } from '../lib/hero-chibi.ts';
import { PAL } from '../lib/pixelfx/core/color.js';

const EXPECTED_ARCHETYPES = [
  'katana_nichirin',
  'great_cleaver',
  'twin_blades',
  'triple_katana',
  'whip_ribbon',
  'polearm_spear',
  'reaper_scythe',
  'war_axe_hammer',
  'heavy_shield',
  'chainsaw_drill',
  'firearm_grenade',
  'automail_alchemy',
  'fist_aura_gear',
  'flame_kick_gear',
  'hand_seal_orb',
  'throwing_arsenal',
  'grimoire_script_pen',
  'tech_gadget_blueprint',
  'summon_orbit_companion',
  'rapier_needle_jian',
];

const CRITTERS_12 = new Set([
  'bat',
  'bird',
  'butterfly',
  'eyeball',
  'fishSchool',
  'flyingSkull',
  'frog',
  'ghost',
  'jellyfish',
  'slime',
  'snake',
  'wisp',
]);

const TRANSITIONS_AND_STATUS = new Set([
  ...CRITTERS_12,
  'blinds',
  'burnAway',
  'crtOff',
  'diamondWipe',
  'glitchWipe',
  'iris',
  'pixelDissolve',
  'shatterWipe',
  'slashWipe',
  'starIris',
  'bleeding',
  'burning',
  'charmed',
  'confused',
  'cursed',
  'frozen',
  'haste',
  'petrified',
  'poisoned',
  'rage',
  'sleep',
  'slowed',
  'stunned',
]);

const FIXED_ARCHETYPE_TARGETS = {
  alchemist_flame: 'automail_alchemy',
  dumpling_chef: 'flame_kick_gear',
  solar_flux: 'war_axe_hammer',
  shield_hero: 'heavy_shield',
  time_sage: 'throwing_arsenal',
  levelling_farmer: 'hand_seal_orb',
  mecha_pilot: 'chainsaw_drill',
  nano_murim: 'whip_ribbon',
  phoenix_saint: 'summon_orbit_companion',
  dragon_emperor: 'heavy_shield',
  iron_monk: 'summon_orbit_companion',
  spirit_medium: 'polearm_spear',
  story_reader: 'grimoire_script_pen',
  greatest_builder: 'firearm_grenade',
  esper_child: 'hand_seal_orb',
  abyss_king: 'hand_seal_orb',
  noble_vampire: 'summon_orbit_companion',
};

const RENAMED_9_SLOTS = [
  'levelling_farmer',
  'greatest_builder',
  'esper_child',
  'story_reader',
  'dumpling_chef',
  'iron_monk',
  'dungeon_farmer',
  'phoenix_saint',
  'nano_murim',
];

const FORBIDDEN_LEGACY_KEYWORDS = [
  'Harvest',
  'Lloyd',
  'Thiên Trang',
  'TRANG SÁCH',
  'MUÔI',
  'BÁNH BAO',
  'CÔN',
  'CUỐC ĐẤT',
  'Thánh Nữ',
];

const BARE_HAND_KICK_SEAL_GROUP = [
  'caped_puncher',
  'dumpling_chef',
  'infinity_sorcerer',
  'levelling_farmer',
  'esper_child',
  'sun_saiyan',
];

const FORM_EVOLUTION_HEROES = [
  'water_breather',
  'three_sword',
  'dumpling_chef',
  'infinity_sorcerer',
  'shield_hero',
  'mecha_pilot',
  'solo_monarch',
  'slime_king',
];

const PILOT_16_FLAGSHIPS = [
  'infinity_sorcerer',
  'rubber_captain',
  'three_sword',
  'dumpling_chef',
  'water_breather',
  'thunder_ronin',
  'insect_breath',
  'spiral_ninja',
  'sun_saiyan',
  'soul_swordsman',
  'dream_swordsman',
  'solar_flux',
  'slime_king',
  'alchemist_flame',
  'stone_scientist',
  'solo_monarch',
];

const PAL_IDS = new Set(Object.keys(PAL));

function parseCssColor(raw) {
  if (typeof raw !== 'string') return [0, 0, 0, 0];
  const s = raw.trim();
  if (s.startsWith('#')) {
    const h = s.slice(1);
    if (h.length === 3) {
      return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16), 255];
    }
    if (h.length >= 6) {
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255];
    }
  }
  const m = s.match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const [r = 0, g = 0, b = 0, a = 1] = m[1].split(',').map((v) => Number(v.trim()));
    return [r & 255, g & 255, b & 255, Math.round(Math.max(0, Math.min(1, a)) * 255)];
  }
  return [255, 255, 255, 255];
}

function createTrackingCanvas64x48() {
  const buf = new Uint8ClampedArray(64 * 48 * 4);
  const rects = [];
  const stateStack = [];
  let _shadowBlur = 0;
  let maxShadowBlur = 0;
  let rotateCalls = 0;
  let badTransforms = 0;
  let smoothingWasEnabled = false;

  const ctx = {
    imageSmoothingEnabled: true,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    fillStyle: '#000000',
    strokeStyle: '#000000',
    get shadowBlur() {
      return _shadowBlur;
    },
    set shadowBlur(v) {
      _shadowBlur = Number(v) || 0;
      if (_shadowBlur > maxShadowBlur) maxShadowBlur = _shadowBlur;
    },
    save() {
      stateStack.push({ globalAlpha: this.globalAlpha, fillStyle: this.fillStyle, gco: this.globalCompositeOperation });
    },
    restore() {
      const prev = stateStack.pop();
      if (prev) {
        this.globalAlpha = prev.globalAlpha;
        this.fillStyle = prev.fillStyle;
        this.globalCompositeOperation = prev.gco;
      }
    },
    clearRect(x, y, w, h) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(w) && Number.isFinite(h), 'clearRect finite');
      buf.fill(0);
    },
    translate(x, y) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) badTransforms++;
    },
    scale(x, y) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) badTransforms++;
    },
    rotate() {
      rotateCalls++;
    },
    fillRect(x, y, w, h) {
      if (this.imageSmoothingEnabled) smoothingWasEnabled = true;
      rects.push({ c: String(this.fillStyle), x, y, w, h, alpha: this.globalAlpha });
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)) return;
      const [r, g, b, ca] = parseCssColor(this.fillStyle);
      const a = Math.round(ca * Math.max(0, Math.min(1, this.globalAlpha)));
      if (a <= 0 || w <= 0 || h <= 0) return;
      const x0 = Math.max(0, Math.round(x));
      const y0 = Math.max(0, Math.round(y));
      const x1 = Math.min(64, Math.round(x + w));
      const y1 = Math.min(48, Math.round(y + h));
      for (let py = y0; py < y1; py++) {
        for (let px = x0; px < x1; px++) {
          const i = (py * 64 + px) * 4;
          buf[i] = r;
          buf[i + 1] = g;
          buf[i + 2] = b;
          buf[i + 3] = a;
        }
      }
    },
    putImageData(img, dx = 0, dy = 0) {
      for (let py = 0; py < img.height; py++) {
        const ty = dy + py;
        if (ty < 0 || ty >= 48) continue;
        for (let px = 0; px < img.width; px++) {
          const tx = dx + px;
          if (tx < 0 || tx >= 64) continue;
          const si = (py * img.width + px) * 4;
          if (img.data[si + 3] === 0) continue;
          const di = (ty * 64 + tx) * 4;
          buf[di] = img.data[si];
          buf[di + 1] = img.data[si + 1];
          buf[di + 2] = img.data[si + 2];
          buf[di + 3] = img.data[si + 3];
        }
      }
    },
  };

  return {
    ctx,
    buf,
    rects,
    stats: () => ({ maxShadowBlur, rotateCalls, badTransforms, smoothingWasEnabled }),
    snapshot: () => Buffer.from(buf).toString('base64'),
  };
}

function pixelAt(buf, x, y) {
  if (x < 0 || x >= 64 || y < 0 || y >= 48) return [0, 0, 0, 0];
  const i = (y * 64 + x) * 4;
  return [buf[i], buf[i + 1], buf[i + 2], buf[i + 3]];
}

test('weapon-forge.ts exports 20 WEAPON_ARCHETYPES, 100 HERO_WEAPON_FORGE blueprints, 12 critters Form 4, and fixes 17 heroes', async () => {
  const forge = await import('../lib/weapon-forge.ts');
  assert.ok(forge.WEAPON_ARCHETYPES, 'WEAPON_ARCHETYPES must be exported');
  assert.ok(forge.HERO_WEAPON_FORGE, 'HERO_WEAPON_FORGE must be exported');

  const archetypeList = Array.isArray(forge.WEAPON_ARCHETYPES)
    ? [...forge.WEAPON_ARCHETYPES]
    : Object.keys(forge.WEAPON_ARCHETYPES);
  assert.deepEqual(
    [...new Set(archetypeList)].sort(),
    [...EXPECTED_ARCHETYPES].sort(),
    'WEAPON_ARCHETYPES must contain the exact 20 archetypes',
  );

  const rosterIds = WARRIOR_ROSTER.map((w) => w.id);
  assert.equal(rosterIds.length, 100, 'WARRIOR_ROSTER has 100 heroes');
  assert.deepEqual(
    Object.keys(forge.HERO_WEAPON_FORGE).sort(),
    [...rosterIds].sort(),
    'HERO_WEAPON_FORGE must cover 100/100 WARRIOR_ROSTER IDs without renaming or dropping keys',
  );

  const archetypeSet = new Set(EXPECTED_ARCHETYPES);
  for (const id of rosterIds) {
    const bp = forge.HERO_WEAPON_FORGE[id];
    assert.ok(bp && typeof bp === 'object', `${id} must have a WeaponBlueprint`);
    assert.ok(archetypeSet.has(bp.archetype), `${id} archetype "${bp.archetype}" must be one of 20 archetypes`);
    assert.ok(CRITTERS_12.has(bp.form4Companion), `${id} form4Companion "${bp.form4Companion}" must be 1 of 12 critters/*`);
  }

  for (const [heroId, expectedArchetype] of Object.entries(FIXED_ARCHETYPE_TARGETS)) {
    assert.equal(
      forge.HERO_WEAPON_FORGE[heroId]?.archetype,
      expectedArchetype,
      `${heroId} must be forged with archetype ${expectedArchetype}`,
    );
  }
});

test('A2: 100/100 WARRIOR_ROSTER use unique canonical English names matching HERO_IDENTITY and clean up 9 misaligned slots', () => {
  assert.equal(WARRIOR_ROSTER.length, 100);
  const seenNames = new Set();
  for (const w of WARRIOR_ROSTER) {
    const identity = HERO_IDENTITY[w.id];
    assert.ok(identity, `${w.id} missing in HERO_IDENTITY`);
    assert.equal(w.name, identity.source.character, `${w.id} WARRIOR_ROSTER.name must match HERO_IDENTITY.source.character`);
    assert.equal(seenNames.has(w.name), false, `duplicate canonical English name ${w.name}`);
    seenNames.add(w.name);
  }
  assert.equal(seenNames.size, 100);

  for (const slotId of RENAMED_9_SLOTS) {
    const rosterEntry = WARRIOR_ROSTER.find((w) => w.id === slotId);
    const kit = WARRIOR_KITS[slotId];
    assert.ok(rosterEntry, `${slotId} missing from WARRIOR_ROSTER`);
    assert.ok(kit, `${slotId} missing from WARRIOR_KITS`);
    const haystack = [
      rosterEntry.name,
      rosterEntry.title,
      kit.finisherFx,
      ...kit.techniques.map((t) => t.name),
    ].join(' | ');
    for (const kw of FORBIDDEN_LEGACY_KEYWORDS) {
      assert.equal(
        haystack.includes(kw),
        false,
        `${slotId} still contains misaligned legacy keyword "${kw}" in: ${haystack}`,
      );
    }
  }
});

test('Zero Empty Hands: bare-handed/kick/seal heroes render visible Forge gear around hand/foot in Form 1 idle & attack', async () => {
  const forge = await import('../lib/weapon-forge.ts');
  for (const id of BARE_HAND_KICK_SEAL_GROUP) {
    const bp = forge.HERO_WEAPON_FORGE[id];
    assert.ok(bp, `${id} missing from HERO_WEAPON_FORGE`);
    assert.ok(
      ['fist_aura_gear', 'flame_kick_gear', 'hand_seal_orb'].includes(bp.archetype),
      `${id} must map to a bare-hand/kick/seal archetype, got ${bp.archetype}`,
    );

    const idleCanvas = createTrackingCanvas64x48();
    drawWarriorChibi(idleCanvas.ctx, { warriorId: id, form: 1, pose: 'idle', frame: 0 });
    const idleRig = getHeroRigPoints({ warriorId: id, form: 1, pose: 'idle', frame: 0 });

    const attackMove = bp.archetype === 'flame_kick_gear' ? 'roundKick' : 'thrust';
    const atkCanvas = createTrackingCanvas64x48();
    drawWarriorChibi(atkCanvas.ctx, { warriorId: id, form: 1, pose: 'attack', move: attackMove, moveT: 0.6, frame: 0 });
    const atkRig = getHeroRigPoints({ warriorId: id, form: 1, pose: 'attack', move: attackMove, moveT: 0.6, frame: 0 });

    for (const [label, canvas] of [['idle', idleCanvas], ['attack', atkCanvas]]) {
      const s = canvas.stats();
      assert.equal(s.maxShadowBlur, 0, `${id} ${label}: shadowBlur must remain 0`);
      assert.equal(s.rotateCalls, 0, `${id} ${label}: rotate must not be called`);
      assert.equal(s.smoothingWasEnabled, false, `${id} ${label}: imageSmoothingEnabled must be false`);
      for (const r of canvas.rects) {
        assert.ok(
          Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.w) && Number.isFinite(r.h),
          `${id} ${label}: non-finite fillRect ${JSON.stringify(r)}`,
        );
      }
    }

    if (bp.archetype === 'flame_kick_gear') {
      // Foot flame/aura pixels around feet in idle (x: 15..34, y: 38..46) and kicking foot in attack (x: 26..44, y: 24..46)
      const idleFootFlame = idleCanvas.rects.filter(
        (r) => r.y >= 38 && r.x >= 14 && r.x <= 36 && ['#f97316', '#fbbf24', '#fde047', '#ef4444', '#fb7185'].includes(r.c.toLowerCase()),
      );
      const atkFootFlame = atkCanvas.rects.filter(
        (r) => r.x >= 24 && r.x <= 46 && r.y >= 22 && r.y <= 46 && ['#f97316', '#fbbf24', '#fde047', '#ef4444', '#fb7185'].includes(r.c.toLowerCase()),
      );
      assert.ok(idleFootFlame.length > 0, `${id} Form 1 idle must draw flame-kick gear around foot`);
      assert.ok(atkFootFlame.length > 0, `${id} Form 1 attack must draw flame-kick gear around kicking foot`);
    } else {
      // Hand gear/orb/aura pixels extending past the bare 3x3 glove + 1px outline around rig.hand
      const hasHandGear = (buf, [hx, hy]) => {
        for (let y = Math.round(hy) - 8; y <= Math.round(hy) + 8; y++) {
          for (let x = Math.round(hx) + 3; x <= Math.round(hx) + 11; x++) {
            const [, , , a] = pixelAt(buf, x, y);
            if (a > 0) return true;
          }
        }
        return false;
      };
      assert.ok(hasHandGear(idleCanvas.buf, idleRig.hand), `${id} Form 1 idle must draw visible hand gear/aura/orb around hand`);
      assert.ok(hasHandGear(atkCanvas.buf, atkRig.hand), `${id} Form 1 attack must draw visible hand gear/aura/orb around hand`);
    }
  }
});

test('Form 1->4 Evolution: 8 representative heroes produce 4 distinct forms and Form 4 renders critter companion beyond Form 3', async () => {
  const forge = await import('../lib/weapon-forge.ts');
  const chibiSrc = readFileSync(new URL('../lib/hero-chibi.ts', import.meta.url), 'utf8');
  const forgeSrc = readFileSync(new URL('../lib/weapon-forge.ts', import.meta.url), 'utf8');
  assert.ok(
    chibiSrc.includes('form4Companion') || forgeSrc.includes('form4Companion'),
    'Form 4 renderer must actively wire form4Companion',
  );

  for (const id of FORM_EVOLUTION_HEROES) {
    const bp = forge.HERO_WEAPON_FORGE[id];
    assert.ok(bp && CRITTERS_12.has(bp.form4Companion), `${id} must declare a valid critters/* form4Companion`);

    const canvases = [1, 2, 3, 4].map((form) => {
      const cv = createTrackingCanvas64x48();
      drawWarriorChibi(cv.ctx, { warriorId: id, form, pose: 'idle', frame: 0 });
      return cv;
    });

    const shots = canvases.map((c) => c.snapshot());
    assert.equal(
      new Set(shots).size,
      4,
      `${id} pixel snapshots for Form 1, 2, 3, 4 must all be pairwise distinct`,
    );

    // Form 4 must render critter companion / Form 4 forge pixels outside legacy crown/wings/glowEyes
    const b3 = canvases[2].buf;
    const b4 = canvases[3].buf;
    let companionDiffPixels = 0;
    for (let y = 0; y < 48; y++) {
      for (let x = 0; x < 64; x++) {
        const i = (y * 64 + x) * 4;
        if (b3[i] !== b4[i] || b3[i + 1] !== b4[i + 1] || b3[i + 2] !== b4[i + 2] || b3[i + 3] !== b4[i + 3]) {
          if (x >= 30 || y <= 5 || (x <= 13 && y <= 14)) {
            companionDiffPixels++;
          }
        }
      }
    }
    assert.ok(
      companionDiffPixels >= 4,
      `${id} Form 4 must render critter companion/evolution pixels distinct from Form 3 (got ${companionDiffPixels})`,
    );
  }
});

test('No Mixels & Performance: rendering all 100 heroes at Form 1 & Form 4 on 64x48 canvas takes < 120 ms with 0 mixels', () => {
  const cv = createTrackingCanvas64x48();
  // Warm JIT with a single throwaway render
  drawWarriorChibi(cv.ctx, { warriorId: WARRIOR_ROSTER[0].id, form: 1, pose: 'idle', frame: 0 });
  cv.rects.length = 0;

  const t0 = performance.now();
  for (const w of WARRIOR_ROSTER) {
    drawWarriorChibi(cv.ctx, { warriorId: w.id, form: 1, pose: 'idle', frame: 0 });
    drawWarriorChibi(cv.ctx, { warriorId: w.id, form: 4, pose: 'idle', frame: 0 });
  }
  const elapsedMs = performance.now() - t0;

  assert.ok(elapsedMs < 120, `100-card Form 1 + Form 4 lobby render took ${elapsedMs.toFixed(2)}ms, expected < 120ms`);

  const stats = cv.stats();
  assert.equal(stats.maxShadowBlur, 0, '0 shadowBlur across all 100 heroes');
  assert.equal(stats.rotateCalls, 0, '0 rotate() calls across all 100 heroes');
  assert.equal(stats.badTransforms, 0, '0 non-finite translate/scale calls');
  assert.equal(stats.smoothingWasEnabled, false, 'imageSmoothingEnabled stays false');

  for (const r of cv.rects) {
    assert.ok(
      Number.isInteger(r.x) && Number.isInteger(r.y) && Number.isInteger(r.w) && Number.isInteger(r.h) && r.w > 0 && r.h > 0,
      `mixel/non-integer fillRect detected: ${JSON.stringify(r)}`,
    );
  }
});

test('Pilot 16 Flagships use PAL.* ramps, transitions/critters/status effects, and Gojo/Tanjiro/Todoroki have >= 2 PAL.* ramps', () => {
  for (const id of PILOT_16_FLAGSHIPS) {
    const hero = HERO_IDENTITY[id];
    assert.ok(hero, `${id} missing from HERO_IDENTITY`);
    const allCues = [
      ...hero.techniques.flatMap((t) => t.cues),
      ...hero.finisher.cues,
      ...hero.ulti.phases,
    ];

    const palUsed = allCues.filter((cue) => cue.palette && PAL_IDS.has(cue.palette));
    assert.ok(palUsed.length >= 1, `${id} flagship must use at least 1 PAL.* palette in HERO_IDENTITY`);

    const hasWaveAFx = allCues.some((cue) => TRANSITIONS_AND_STATUS.has(cue.fx));
    assert.ok(
      hasWaveAFx,
      `${id} flagship must include at least 1 transitions/*, critters/*, or status/* effect in techniques/finisher/ulti`,
    );
  }

  for (const [label, id] of [['Gojo', 'infinity_sorcerer'], ['Tanjiro', 'sun_breath'], ['Todoroki', 'frost_flame']]) {
    const hero = HERO_IDENTITY[id];
    const allCues = [
      ...hero.techniques.flatMap((t) => t.cues),
      ...hero.finisher.cues,
      ...hero.ulti.phases,
    ];
    const distinctPals = new Set(allCues.map((cue) => cue.palette).filter((p) => p && PAL_IDS.has(p)));
    assert.ok(
      distinctPals.size >= 2,
      `${label} (${id}) must use >= 2 distinct PAL.* ramps, got ${distinctPals.size}: [${[...distinctPals].join(', ')}]`,
    );
  }
});
