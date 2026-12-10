import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_IDENTITY, heroTempo, schoolOf, SCHOOL_MOVES } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { SCHOOLS } from '../components/exercises/vocabulary-blocks/hero-schools.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { WARRIOR_KITS, WARRIOR_ROSTER, EXCLUSIVE_MOVES } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { WARRIOR_WEAPON } from '../lib/warrior-weapons.ts';

const ids = WARRIOR_ROSTER.map((w) => w.id);

test('every hero of the roster has an identity drawn from a distinct anime/manga character', () => {
  assert.deepEqual(Object.keys(HERO_IDENTITY).sort(), [...ids].sort());
  const characters = Object.values(HERO_IDENTITY).map((h) => h.source.character);
  assert.equal(new Set(characters).size, 100, 'no source character is used twice');
  for (const [id, h] of Object.entries(HERO_IDENTITY)) {
    assert.ok(h.source.work && h.source.character, id);
    assert.ok(SCHOOLS[h.school], `${id} belongs to a known school`);
  }
});

test('the 24 schools each hold heroes and slow the fight by a set tempo', () => {
  assert.equal(Object.keys(SCHOOLS).length, 24);
  for (const [school, def] of Object.entries(SCHOOLS)) {
    assert.ok(Object.values(HERO_IDENTITY).some((h) => h.school === school), `${school} has heroes`);
    assert.ok(def.tempo >= 1.15 && def.tempo <= 1.45, `${school} tempo ${def.tempo}`);
    assert.ok(PFX[def.hitFx], `${school} hit effect exists`);
    if (def.slash) assert.ok(PFX[def.slash], `${school} slash exists`);
    if (def.entry) assert.ok(PFX[def.entry], `${school} entry exists`);
  }
  assert.equal(heroTempo('thunder_ronin'), SCHOOLS.breathing.tempo);
  assert.equal(heroTempo(undefined), 1);
  assert.equal(schoolOf('infinity_sorcerer'), 'domain');
});

test('kits come from the identity: original technique names, their own effects, a staged ultimate', () => {
  for (const id of ids) {
    const h = HERO_IDENTITY[id];
    assert.equal(h.techniques.length, 6, id);
    assert.deepEqual(WARRIOR_KITS[id].techniques.map((t) => [t.move, t.name]), h.techniques.map((t) => [t.move, t.name]), id);
    for (const t of h.techniques) {
      assert.ok(t.cues.length >= 1 && t.cues.length <= 3, `${id} ${t.move} has 1-3 effect cues`);
      for (const c of t.cues) assert.ok(PFX[c.fx], `${id} ${t.move}: ${c.fx} exists`);
    }
    assert.ok(h.finisher.name && h.finisher.cues.length >= 1, `${id} finisher`);
    for (const c of h.finisher.cues) assert.ok(PFX[c.fx], `${id} finisher: ${c.fx}`);
    const phases = h.ulti.phases;
    assert.ok(h.ulti.name, `${id} ulti name`);
    assert.ok(phases.length >= 3 && phases.length <= 5, `${id} ulti has 3-5 phases`);
    phases.forEach((p, i) => {
      assert.ok(PFX[p.fx], `${id} ulti: ${p.fx}`);
      assert.ok(p.start >= 0 && p.start < 1 && (i === 0 || p.start >= phases[i - 1].start), `${id} ulti phases in order`);
    });
    assert.ok(phases.some((p) => p.start >= 0.5), `${id} ulti pays off on the finisher (>= 0.5)`);
  }
  const ultiSigs = ids.map((id) => HERO_IDENTITY[id].ulti.phases.map((p) => p.fx).join('>'));
  assert.equal(new Set(ultiSigs).size, 100, 'no two ultimates play the same effect sequence');
});

test('school moves stay within the schools listed for them, and every one of them is used', () => {
  assert.deepEqual([...Object.keys(SCHOOL_MOVES)].sort(), [...EXCLUSIVE_MOVES].sort());
  for (const id of ids) {
    for (const t of HERO_IDENTITY[id].techniques) {
      const owners = SCHOOL_MOVES[t.move];
      if (owners) assert.ok(owners.includes(HERO_IDENTITY[id].school), `${id} uses ${t.move} of ${owners}`);
    }
  }
});

test('heroes whose source fights differently carry the matching weapon', () => {
  assert.equal(WARRIOR_WEAPON.saw_berserker, 'cleaver');
  assert.equal(WARRIOR_WEAPON.hero_hunter, 'fist');
  assert.equal(WARRIOR_WEAPON.dungeon_farmer, 'dagger');
});
