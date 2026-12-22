import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { createSharedHero3DSkeleton, bindLimbGear } from "../lib/hero-3d/skeleton.ts";

const colors = { skin: "#fca", eyeColor: "#000", sleeveColor: "#111", pantsColor: "#222", bootColor: "#333", slashColor: "#fff" };
const worldY = (o) => o.getWorldPosition(new THREE.Vector3()).y;

test("gear below a joint follows the joint without moving, gear above stays", () => {
  const rig = createSharedHero3DSkeleton(colors);
  const cuff = new THREE.Group(); cuff.position.set(0, -0.38, 0);
  const pad = new THREE.Group(); pad.position.set(0, 0.06, 0);
  const guard = new THREE.Group(); guard.position.set(0, -0.3, 0);
  rig.armR.add(cuff, pad); rig.legL.add(guard);
  rig.root.updateMatrixWorld(true);
  const before = [worldY(cuff), worldY(pad), worldY(guard)];
  bindLimbGear(rig);
  rig.root.updateMatrixWorld(true);
  assert.equal(cuff.parent, rig.elbowR);
  assert.equal(pad.parent, rig.armR);
  assert.equal(guard.parent, rig.kneeL);
  [cuff, pad, guard].forEach((o, i) => assert.ok(Math.abs(worldY(o) - before[i]) < 1e-9));
  assert.equal(rig.weaponSocketR.parent, rig.elbowR);
});
