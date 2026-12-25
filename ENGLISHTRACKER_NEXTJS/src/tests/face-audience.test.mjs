import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { assembleHero3D } from '../lib/hero-3d/registry.ts';
import { applyHero3DMoveAndPose } from '../lib/hero-3d/moves-3d.ts';
import { lowestPoint } from '../lib/hero-3d/body-motion-3d.ts';
import { faceAudience } from '../lib/hero-3d/face-audience-3d.ts';
import { CHEER_SEC, DANCE_COUNT, DANCE_NAMES, LEVEL_UP_SWAP_SEC, cheerJoints, clipJoints, naturalJoints, shameJoints } from '../lib/hero-3d/dances-3d.ts';
import { PHRASE_BEATS, choreographyFor, choreoJoints } from '../lib/hero-3d/choreography.ts';
import { CHEER_SHOW_MS, cheerMomentAt } from '../lib/hero-3d/hero-cheer-3d.ts';

const BPM = 96;
const LOOP = (8 * 60) / BPM;
const DEG = 180 / Math.PI;
const FRAME = 1 / 60;
const styles = Array.from({ length: DANCE_COUNT }, (_, i) => i);
/** The moves that turn right round, back to the audience and on. */
const SPINS = ['Street jazz 5', 'Street jazz 6', 'House 1'];

// The renderer's camera (registry.ts).
const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 30);
camera.position.set(0, 1.25, 4.65);
camera.lookAt(0, 1.12, 0);
camera.updateMatrixWorld();

const ownerOf = (rig, mesh) => {
  for (let o = mesh; o; o = o.parent) {
    if (o === rig.armL || o === rig.armR) return 'arm';
    if (o === rig.head) return 'head';
  }
  return 'body';
};
function dressed(id, tier) {
  const rig = assembleHero3D(id, tier);
  const meshes = [];
  const walk = (o) => {
    if (!o.visible || o === rig.weaponSocketL || o === rig.weaponSocketR) return;
    if (o.isMesh) meshes.push([o, ownerOf(rig, o)]);
    o.children.forEach(walk);
  };
  walk(rig.root);
  return { id, rig, meshes };
}
// A wide flat hat, the tallest hat, long hair with a big collar, a coat with a cape and spiky hair, armour, bare arms.
const heroes = [['thunder_ronin', 3], ['reincarnated_mage', 3], ['moon_sailor', 4], ['azure_blade', 4], ['steel_vanguard', 3], ['rubber_captain', 4]].map((h) => dressed(...h));
const [ronin] = heroes;

const v = new THREE.Vector3(), n = new THREE.Vector3(), eye = new THREE.Vector3();
const pose = (rig, ctx) => { applyHero3DMoveAndPose(rig, { pose: 'idle', ...ctx }); rig.root.updateMatrixWorld(true); };
/** Degrees the face is turned from the camera and the chest from the front, and where the chin is before the chest. */
function look(rig, ctx) {
  pose(rig, ctx);
  n.set(0, 0, 1).transformDirection(rig.head.matrixWorld);
  rig.head.localToWorld(v.set(0, 0, 0.38));
  const off = n.angleTo(eye.copy(camera.position).sub(v)) * DEG;
  const ahead = n.toArray();
  n.set(0, 0, 1).transformDirection(rig.chest.matrixWorld);
  const chest = Math.abs(Math.atan2(n.x, n.z)) * DEG;
  const chin = rig.chest.worldToLocal(rig.head.localToWorld(v.set(0, -0.38, 0.38))).z;
  const top = rig.head.localToWorld(v.set(0, 0.38, 0)).project(camera).y;
  return { off, ahead, chest, chin, top };
}
/** Eyes, nose, corners of the mouth, jaw: which of them something stands before, seen from the camera. */
const FACE = [[-0.19, 0.03], [0.19, 0.03], [0, -0.02], [-0.13, -0.21], [0.13, -0.21], [-0.3, -0.33], [0, -0.34], [0.3, -0.33]];
const ray = new THREE.Raycaster();
function hidden({ rig, meshes }) {
  const by = { arm: 0, head: 0, body: 0 };
  for (const [x, y] of FACE) {
    rig.head.localToWorld(v.set(x, y, 0.45));
    ray.set(camera.position, n.copy(v).sub(camera.position).normalize());
    ray.far = v.distanceTo(camera.position) - 0.02;
    let near = Infinity, who = null;
    for (const [mesh, owner] of meshes) { const hit = ray.intersectObject(mesh, false)[0]; if (hit && hit.distance < near) { near = hit.distance; who = owner; } }
    if (who) by[who]++;
  }
  return by;
}

test('every dance keeps the face to the audience for all of its eight beats, spins aside', () => {
  for (const s of styles) {
    let away = 0, count = 0;
    for (let t = 0; t < LOOP; t += 0.05) {
      const { off, chest, chin, top } = look(ronin.rig, { dance: naturalJoints(s, t, BPM) });
      count++;
      if (off > 45) away++;
      if (!SPINS.includes(DANCE_NAMES[s])) {
        assert.ok(off < 50, `${DANCE_NAMES[s]} looks ${off} away at ${t}`);
        assert.ok(chest < 95, `${DANCE_NAMES[s]} turns its back, ${chest}, at ${t}`);
        assert.ok(chin > 0.23, `${DANCE_NAMES[s]} sinks its chin to ${chin} at ${t}`);
      }
      assert.ok(top < 0.93, `${DANCE_NAMES[s]} jumps out of the picture at ${t}: ${top}`);
    }
    assert.ok(away / count < 0.24, `${DANCE_NAMES[s]} hides its face ${away}/${count}`);
  }
});

test('a spin still goes right round', () => {
  for (const name of SPINS) {
    let most = 0;
    for (let t = 0; t < LOOP; t += FRAME) most = Math.max(most, look(ronin.rig, { dance: naturalJoints(DANCE_NAMES.indexOf(name), t, BPM) }).chest);
    assert.ok(most > 165, `${name} only turns ${most}`);
  }
});

test('no hat brim, hand or collar stands before the face, whatever the hero wears', () => {
  for (const hero of heroes) {
    pose(hero.rig, {});
    assert.deepEqual(hidden(hero), { arm: 0, head: 0, body: 0 }, `${hero.id} standing`);
    const lost = [];
    let count = 0;
    for (const s of styles) for (let t = 0.05 * (s % 5); t < LOOP; t += 0.25) {
      if (look(hero.rig, { dance: naturalJoints(s, t, BPM) }).off > 45) continue; // on its way round in a spin
      const h = hidden(hero);
      count++;
      // One corner of the jaw behind a fist is allowed in passing; eyes, nose and mouth with it never.
      assert.ok(h.arm + h.head + h.body <= 2, `${hero.id} loses its face in ${DANCE_NAMES[s]} at ${t}: ${JSON.stringify(h)}`);
      if (h.arm + h.head + h.body) lost.push(`${DANCE_NAMES[s]} ${t}`);
    }
    assert.ok(lost.length / count < 0.02, `${hero.id}: ${lost.length}/${count}: ${lost.slice(0, 5)}`);
  }
});

test('the same dance, the same moment: only looks that were lost are changed', () => {
  // A pose already facing the audience is left as it was filmed.
  const calm = { rootYaw: 0.1, hipsY: 0.68, hips: [0, 0, 0], shift: [0, 0], spine: [0.1, 0, 0], head: [0, 0.05, 0], armL: [0.2, 0, -0.4], armR: [0.1, 0, 0.4], legL: [0, 0, 0], legR: [0, 0, 0], elbowL: -0.2, elbowR: -0.2, kneeL: 0, kneeR: 0 };
  const same = faceAudience(calm);
  for (const k of ['rootYaw', 'hipsY', 'elbowL', 'elbowR', 'kneeL', 'kneeR']) assert.ok(Math.abs(same[k] - calm[k]) < 1e-9, k);
  for (const k of ['spine', 'head', 'armL', 'armR', 'legL', 'legR', 'shift']) calm[k].forEach((x, i) => assert.ok(Math.abs(x - same[k][i]) < 1e-6, k));
  // Legs and pelvis are always the filmed ones, so every step lands on its beat.
  for (const s of styles) for (const t of [0.3, 1.9, 3.7]) {
    const raw = clipJoints(s, t, BPM), seen = naturalJoints(s, t, BPM);
    for (const k of ['hips', 'legL', 'legR', 'kneeL', 'kneeR', 'shift']) assert.deepEqual(seen[k], raw[k]);
  }
});

test('a mirrored dance is kept to the audience as its mirror image', () => {
  const flip = (a) => [a[0], -a[1], -a[2]];
  const mirror = (j) => ({ ...j, rootYaw: -j.rootYaw, hips: flip(j.hips), shift: [-j.shift[0], j.shift[1]], spine: flip(j.spine), head: flip(j.head), armL: flip(j.armR), armR: flip(j.armL), legL: flip(j.legR), legR: flip(j.legL), elbowL: j.elbowR, elbowR: j.elbowL, kneeL: j.kneeR, kneeR: j.kneeL });
  for (const s of styles) {
    const j = clipJoints(s, 1.3, BPM), a = mirror(faceAudience(j)), b = faceAudience(mirror(j));
    for (const k of ['spine', 'head', 'armL', 'armR']) a[k].forEach((x, i) => assert.ok(Math.abs(Math.sin((x - b[k][i]) / 2)) < 1e-6, `${DANCE_NAMES[s]} ${k}`));
  }
});

const turnOf = (a, b) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * DEG;
test('the head never snaps: dances, changes of move and celebrations', () => {
  const smooth = (name, at, from, to, most) => {
    let prev = null;
    for (let t = from; t < to; t += FRAME) {
      const { ahead } = look(ronin.rig, { dance: at(t) });
      if (prev) assert.ok(turnOf(prev, ahead) < most, `${name} snaps ${turnOf(prev, ahead)} at ${t}`);
      prev = ahead;
    }
  };
  for (const s of styles) smooth(DANCE_NAMES[s], (t) => naturalJoints(s, t, BPM), 0, LOOP + 0.1, SPINS.includes(DANCE_NAMES[s]) ? 45 : 20);
  // Spotting: in a jump turn the face leaves the audience last and is back first.
  for (const kind of ['levelUp', 'good']) smooth(kind, (t) => cheerJoints(naturalJoints(3, t, BPM), t, kind), 0, CHEER_SEC[kind] + 0.1, 45);
  smooth('shame', shameJoints, 0, 1, 20);
});

test('changing moves never hides the face either', () => {
  const c = choreographyFor(5, 200, BPM), phrase = (PHRASE_BEATS * 60) / BPM;
  const [, , , coat] = heroes;
  let lost = 0, count = 0;
  for (let p = 1; p < c.phrases.length; p++) for (const into of [0.04, 0.1, 0.18, 0.26]) {
    if (look(coat.rig, { dance: choreoJoints(c, p * phrase + into, BPM) }).off > 45) continue;
    const h = hidden(coat);
    count++;
    if (h.arm + h.head + h.body) lost++;
  }
  assert.ok(lost / count < 0.05, `${lost}/${count}`);
});

test('a hero in shame bows and shakes its head with its whole face still seen under any hat', () => {
  for (const hero of heroes) for (let t = 0; t < 0.5; t += 0.03) {
    assert.ok(look(hero.rig, { dance: shameJoints(t) }).off < 36);
    assert.deepEqual(hidden(hero), { arm: 0, head: 0, body: 0 }, `${hero.id} at ${t}`);
  }
});

test('a celebration crouches, jumps with the legs up, lands soft and faces the audience', () => {
  for (const kind of ['levelUp', 'good']) for (const s of [3, 9, 30]) {
    const length = CHEER_SEC[kind], base = (t) => naturalJoints(s, t, BPM);
    const seen = [];
    for (let k = 0; k < 1; k += 0.01) {
      const j = cheerJoints(base(k * length), k * length, kind);
      const l = look(ronin.rig, { dance: j });
      seen.push({ k, ...l, low: lowestPoint(ronin.rig), hips: j.hipsY, knees: Math.min(-j.legL[0], j.kneeL), split: j.legR[2] - j.legL[2] });
    }
    const between = (a, b) => seen.filter((x) => x.k >= a && x.k <= b);
    const least = (xs, f) => Math.min(...xs.map(f)), most = (xs, f) => Math.max(...xs.map(f));
    for (const x of seen) {
      assert.ok(x.low > 0.05, `${kind} sinks to ${x.low} at ${x.k}`);
      assert.ok(x.top < 0.82, `${kind} leaves the picture at ${x.k}: ${x.top}`);
    }
    assert.ok(least(between(0.08, 0.16), (x) => x.hips) < 0.58, `${kind} crouches first`);
    assert.ok(most(between(0.2, 0.55), (x) => x.low) > 0.2, `${kind} leaves the floor`);
    assert.ok(most(between(0.25, 0.5), (x) => x.knees) > 1.2, `${kind} pulls a knee up`);
    assert.ok(least(between(0.58, 0.72), (x) => x.hips) < 0.6, `${kind} gives on landing`);
    if (kind === 'levelUp') {
      assert.ok(most(between(0.66, 0.85), (x) => x.split) > 1.8 && most(between(0.66, 0.85), (x) => x.low) > 0.2, 'a star in the air');
      assert.ok(between(0.1, 0.95).filter((x) => x.off > 45).length < 25, 'the back is only shown in passing');
      assert.ok(between(0.55, 0.88).every((x) => x.off < 30));
    } else assert.ok(between(0.12, 0.72).every((x) => x.off < 30), 'a fist pump faces the audience');
  }
  assert.ok(look(ronin.rig, { dance: cheerJoints(naturalJoints(3, 1, BPM), LEVEL_UP_SWAP_SEC, 'levelUp') }).off > 150, 'the new form is put on unseen');
});

test('a win is shown with the face in sight: every weapon style and every laugh', () => {
  const [, , , coat] = heroes;
  for (const style of ['blade', 'brawler', 'mage', 'agile', 'heavy', 'polearm']) for (const laugh of ['hearty', 'belly', 'smirk', 'villain', 'soft']) {
    let away = 0, count = 0;
    for (let ms = 0; ms < CHEER_SHOW_MS; ms += 100) {
      const frame = cheerMomentAt(ms, CHEER_SHOW_MS);
      const { off } = look(coat.rig, { cheer: { style, laugh, shaft: style === 'polearm', frame } });
      count++;
      if (off > 40) { away++; continue; }
      const h = hidden(coat);
      assert.ok(h.arm + h.head + h.body <= 1, `${style} ${laugh} ${frame.act} ${frame.slot}: ${JSON.stringify(h)}`);
    }
    // Only the spearman turns right round, once.
    assert.ok(away / count < (style === 'polearm' ? 0.08 : 0.001), `${style} ${laugh} looks away ${away}/${count}`);
  }
});
