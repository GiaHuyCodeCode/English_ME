import assert from 'node:assert/strict';
import test from 'node:test';
import { applyHero3DMoveAndPose } from '../lib/hero-3d/moves-3d.ts';
import { lowestPoint } from '../lib/hero-3d/body-motion-3d.ts';
import { createSharedHero3DSkeleton } from '../lib/hero-3d/skeleton.ts';
import { cheerJoints, CHEER_SEC, LEVEL_UP_SWAP_SEC, DANCE_COUNT, DANCE_NAMES, danceStyleForSeat, KPOP_NAMES, mixJoints, naturalJoints } from '../lib/hero-3d/dances-3d.ts';

const BPM = 96;
const LOOP = (8 * 60) / BPM;
const TURNS = ['hips', 'spine', 'head', 'armL', 'armR', 'legL', 'legR'];
const HINGES = ['elbowL', 'elbowR', 'kneeL', 'kneeR'];
const flat = (j) => [j.rootYaw, j.hipsY, ...(j.shift ?? [0, 0]), ...HINGES.map((h) => j[h] ?? 0), ...TURNS.flatMap((k) => j[k] ?? [0, 0, 0])];
const dist = (a, b) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));
const styles = Array.from({ length: DANCE_COUNT }, (_, i) => i);

const rig = createSharedHero3DSkeleton({ skin: '#fff', eyeColor: '#000', sleeveColor: '#fff', pantsColor: '#fff', bootColor: '#fff', slashColor: '#fff' });
/** Where the body really ends up: hands, head, knees and boots in stage units. */
function points(joints) {
  applyHero3DMoveAndPose(rig, { pose: 'idle', dance: joints });
  rig.root.updateMatrixWorld(true);
  const at = (o, y) => { const e = o.matrixWorld.elements; return [e[4] * y + e[12], e[5] * y + e[13], e[6] * y + e[14]]; };
  return { handL: at(rig.elbowL, -0.24), handR: at(rig.elbowR, -0.24), head: at(rig.head, 0), footL: at(rig.kneeL, -0.34), footR: at(rig.kneeR, -0.34) };
}
const gap = (a, b) => Math.max(...Object.keys(a).map((k) => dist(a[k], b[k])));

test('there are plenty of dances, each with its own name, KPop styles included', () => {
  assert.ok(DANCE_COUNT >= 40);
  assert.equal(new Set(DANCE_NAMES).size, DANCE_COUNT);
  assert.ok(KPOP_NAMES.length >= 24);
});

test('every pair of dances moves the body differently', () => {
  const sigs = styles.map((s) => [0, 0.7, 1.3, 2.1, 3.2, 4.4].flatMap((t) => flat(naturalJoints(s, t, BPM))));
  for (const a of styles) for (let b = a + 1; b < DANCE_COUNT; b++) assert.ok(dist(sigs[a], sigs[b]) > 1.5, `${DANCE_NAMES[a]} and ${DANCE_NAMES[b]} are too alike`);
});

test('a dance repeats every eight beats and is deterministic, also before the song starts', () => {
  for (const s of styles) {
    for (const t of [0.37, -1.2]) assert.ok(dist(flat(naturalJoints(s, t, BPM)), flat(naturalJoints(s, t + LOOP, BPM))) < 1e-6, DANCE_NAMES[s]);
    assert.deepEqual(naturalJoints(s, 0.37, BPM), naturalJoints(s, 0.37, BPM));
  }
});

test('joint angles are finite and stay within half a turn; elbows and knees only fold the way they can', () => {
  for (const s of styles) for (let t = 0; t < LOOP; t += 0.05) {
    const j = naturalJoints(s, t, BPM);
    for (const v of flat(j)) assert.ok(Number.isFinite(v) && Math.abs(v) <= 3.2, `${DANCE_NAMES[s]} angle ${v}`);
    assert.ok(j.elbowL < 0.15 && j.elbowR < 0.15 && j.kneeL > -0.15 && j.kneeR > -0.15, `${DANCE_NAMES[s]} bends a joint backwards at ${t}`);
  }
});

test('the first six seats get six different dances and the style wraps after that', () => {
  assert.equal(new Set([0, 1, 2, 3, 4, 5].map(danceStyleForSeat)).size, 6);
  assert.equal(danceStyleForSeat(DANCE_COUNT), danceStyleForSeat(0));
  assert.ok(danceStyleForSeat(-1) >= 0);
});

test('the shame pose looks down, shakes the head and puts hands on hips', async () => {
  const { shameJoints } = await import('../lib/hero-3d/dances-3d.ts');
  const yaws = [];
  for (let t = 0; t < 2; t += 0.05) {
    const j = shameJoints(t);
    assert.ok(j.spine[0] + j.head[0] >= 0.4, 'face turned to the floor');
    // The chin (bottom front edge of the head) seen from the chest, whose front is at 0.19 before any gear.
    applyHero3DMoveAndPose(rig, { pose: 'idle', dance: j });
    rig.root.updateMatrixWorld(true);
    const chin = rig.chest.worldToLocal(rig.head.localToWorld(rig.head.position.clone().set(0, -0.38, 0.38)));
    assert.ok(chin.z > 0.25, `chin sinks into the chest: ${chin.z}`);
    assert.ok(j.armL[1] > 0.4 && j.armR[1] < -0.4, 'hands on hips');
    assert.ok(j.hipsY < 0.68, 'slumped');
    for (const v of flat(j)) assert.ok(Number.isFinite(v) && Math.abs(v) <= 3.2);
    yaws.push(j.head[1]);
  }
  assert.ok(Math.max(...yaws) > 0.3 && Math.min(...yaws) < -0.3, 'head shakes both ways');
  assert.ok(dist(flat(shameJoints(0.3)), flat(naturalJoints(0, 0.3, BPM))) > 0.5, 'differs from the dance');
});

test('no dance jumps between two frames, the join of the loop included', () => {
  const dt = 1 / 60;
  for (const s of styles) {
    let prev = points(naturalJoints(s, 0, BPM));
    for (let t = dt; t < LOOP + 0.1; t += dt) {
      const cur = points(naturalJoints(s, t, BPM));
      assert.ok(gap(prev, cur) < 0.25, `${DANCE_NAMES[s]} jumps ${gap(prev, cur)} at ${t}`);
      prev = cur;
    }
  }
});

test('dancing hits the beat: the body brakes on the counts and rushes between them', () => {
  const beat = 60 / BPM;
  const speed = (s, t) => gap(points(naturalJoints(s, t - 0.01, BPM)), points(naturalJoints(s, t + 0.01, BPM)));
  for (const s of styles) {
    let on = 0, between = 0;
    for (let k = 0; k < 16; k++) { on += speed(s, k * beat / 2); between += speed(s, (k + 0.5) * beat / 2); }
    assert.ok(between > on * 1.6, `${DANCE_NAMES[s]}: ${between} between, ${on} on the count`);
  }
});

test('dancers stand on the floor: boots never sink and are only off it for a jump', () => {
  for (const s of styles) {
    let off = 0, n = 0;
    for (let t = 0; t < LOOP; t += 0.04) {
      applyHero3DMoveAndPose(rig, { pose: 'idle', dance: naturalJoints(s, t, BPM) });
      const low = lowestPoint(rig);
      assert.ok(low > 0.05, `${DANCE_NAMES[s]} sinks to ${low} at ${t}`);
      n++;
      if (low > 0.18) off++;
    }
    assert.ok(off / n < 0.35, `${DANCE_NAMES[s]} floats ${off}/${n}`);
  }
});

test('dancers stay on their spot', () => {
  for (const s of styles) for (let t = 0; t < LOOP; t += 0.05) {
    const [x, z] = naturalJoints(s, t, BPM).shift;
    assert.ok(Math.abs(x) <= 0.36 && Math.abs(z) <= 0.36);
  }
});

test('mixing two poses starts at one, ends at the other and takes a raised arm the short way', () => {
  const a = naturalJoints(3, 1, BPM), b = naturalJoints(20, 2, BPM);
  assert.deepEqual(mixJoints(a, b, 0), a);
  assert.deepEqual(mixJoints(a, b, 1), b);
  assert.ok(gap(points(a), points(mixJoints(a, b, 0.001))) < 0.01);
  assert.ok(gap(points(b), points(mixJoints(a, b, 0.999))) < 0.01);
});

test('a cheer leaves the dance and lands back in it without a jump', () => {
  for (const kind of ['levelUp', 'good']) {
    const end = CHEER_SEC[kind];
    let prev = points(naturalJoints(5, 0, BPM));
    for (let t = 1 / 60; t < end + 0.1; t += 1 / 60) {
      const cur = points(cheerJoints(naturalJoints(5, t, BPM), t, kind));
      assert.ok(gap(prev, cur) < 0.35, `jump ${gap(prev, cur)} at ${t}`);
      prev = cur;
    }
  }
});

test('a level-up changes the form while the hero has its back to the audience', () => {
  const { rootYaw } = cheerJoints(naturalJoints(5, 0, BPM), LEVEL_UP_SWAP_SEC, 'levelUp');
  assert.ok(Math.abs(Math.abs(rootYaw) - Math.PI) < 0.01, `faces ${rootYaw}`);
});
