import * as THREE from 'three';
import { toonMat } from '../materials';

export type Hair3DStyle =
  | 'spiky'
  | 'messy'
  | 'topknot'
  | 'long'
  | 'ponytail'
  | 'mane'
  | 'short'
  | 'wild'
  | 'braid'
  | 'twinTails'
  | 'split'
  | 'ringlets'
  | 'slicked'
  | 'eyeCover'
  | 'bald';

export function buildHair3D(
  style: Hair3DStyle,
  color: string,
  highlightColor: string,
  options?: { underHat?: boolean }
): THREE.Group {
  const g = new THREE.Group();
  if (style === 'bald') return g;
  const mat = toonMat(color);
  const hiMat = toonMat(highlightColor);

  // Split two-tone hair (e.g., Todoroki Shoto: color on left, highlight on right) with bangs
  if (style === 'split') {
    const leftShell = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.78, 0.8), mat);
    leftShell.position.set(-0.23, 0.14, -0.05);
    const rightShell = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.78, 0.8), hiMat);
    rightShell.position.set(0.23, 0.14, -0.05);
    for (const [bx, isRight] of [[-0.22, false], [-0.07, false], [0.07, true], [0.22, true]] as const) {
      const bang = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), isRight ? hiMat : mat);
      bang.position.set(bx, 0.28, 0.4);
      bang.rotation.x = Math.PI;
      g.add(bang);
    }
    g.add(leftShell, rightShell);
    return g;
  }

  if (style === 'slicked') {
    // Swept-back spiky hair (Sukuna, Aizen ★2+, Hisoka, DIO, Gojo) leaving forehead & marks clearly visible
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.74, 0.56), mat);
    back.position.set(0, 0.1, -0.15);
    g.add(back);
    if (!options?.underHat) {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.72), mat);
      crown.position.set(0, 0.42, -0.05);
      g.add(crown);
      const spikes: [number, number, number, number, number, number][] = [
        [-0.28, 0.58, -0.06, 0.36, 0.38, -0.35],
        [-0.1, 0.66, -0.02, 0.44, 0.12, -0.38],
        [0.1, 0.66, -0.02, 0.44, -0.12, -0.38],
        [0.28, 0.58, -0.06, 0.36, -0.38, -0.35],
        [0, 0.58, -0.22, 0.46, 0, -0.6],
        [-0.36, 0.44, -0.18, 0.32, 0.58, -0.3],
        [0.36, 0.44, -0.18, 0.32, -0.58, -0.3],
      ];
      for (const [x, y, z, h, rz, rx] of spikes) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.15, h, 4), Math.abs(x) < 0.15 ? hiMat : mat);
        sp.position.set(x, y, z);
        sp.rotation.set(rx, 0, rz);
        g.add(sp);
      }
    }
    return g;
  }

  if (style === 'eyeCover') {
    // Asymmetric bangs sweeping over one eye (Sanji, Kakashi)
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.56), mat);
    back.position.set(0, 0.08, -0.14);
    g.add(back);
    if (!options?.underHat) {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.82), mat);
      crown.position.set(0, 0.42, 0);
      g.add(crown);
    }
    for (const [bx, bh, rz] of [[-0.28, 0.18, 0.14], [-0.14, 0.24, 0.06], [0.02, 0.22, -0.05]] as const) {
      const bang = new THREE.Mesh(new THREE.ConeGeometry(0.09, bh, 4), bx === -0.14 ? hiMat : mat);
      bang.position.set(bx, 0.28, 0.4);
      bang.rotation.set(Math.PI, 0, rz);
      g.add(bang);
    }
    // Long sweeping lock covering the left eye (viewer's right, x = +0.19)
    const sweep = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 0.08), hiMat);
    sweep.position.set(0.19, 0.06, 0.395);
    sweep.rotation.z = -0.14;
    g.add(sweep);
    return g;
  }

  if (style === 'ringlets') {
    const bob = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.56), mat);
    bob.position.set(0, 0.08, -0.14);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.82), mat);
    crown.position.set(0, 0.42, 0);
    g.add(bob, crown);
    for (const sx of [-0.44, 0.44]) {
      const lock = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), i === 1 ? hiMat : mat);
        curl.position.set(sx * 1.1, -0.06 - i * 0.17, 0.19);
        lock.add(curl);
      }
      g.add(lock);
    }
    return g;
  }

  // Back & side hair shell (keeps face & eyes uncovered)
  const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.56), mat);
  backHair.position.set(0, 0.08, -0.14);
  g.add(backHair);

  for (const sx of [-0.41, 0.41]) {
    const sideLock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.24), mat);
    sideLock.position.set(sx, -0.04, 0.24);
    g.add(sideLock);
  }

  if (!options?.underHat) {
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.82), mat);
    crown.position.set(0, 0.42, 0);
    g.add(crown);
  }

  // Forehead bangs (layered 5-strand silhouette strictly above eye level)
  for (const [bx, bh, rz] of [[-0.3, 0.16, 0.14], [-0.15, 0.21, 0.05], [0, 0.23, 0], [0.15, 0.2, -0.06], [0.3, 0.16, -0.14]] as const) {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.085, bh, 4), bx === 0 ? hiMat : mat);
    bang.position.set(bx, 0.28, 0.4);
    bang.rotation.x = Math.PI;
    bang.rotation.z = rz;
    g.add(bang);
  }

  if ((style === 'spiky' || style === 'wild') && !options?.underHat) {
    const spikes: [number, number, number, number, number][] = [
      [-0.28, 0.62, 0.05, style === 'wild' ? 0.45 : 0.35, 0.35],
      [0, 0.68, 0.08, style === 'wild' ? 0.52 : 0.42, 0],
      [0.28, 0.62, 0.05, style === 'wild' ? 0.45 : 0.35, -0.35],
      [-0.36, 0.48, -0.15, 0.32, 0.6],
      [0.36, 0.48, -0.15, 0.32, -0.6],
    ];
    for (const [x, y, z, h, rz] of spikes) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, h, 4), x === 0 ? hiMat : mat);
      sp.position.set(x, y, z);
      sp.rotation.z = rz;
      g.add(sp);
    }
  } else if (style === 'topknot') {
    const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.24, 8), mat);
    bun.position.set(0, 0.62, -0.05);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 12), hiMat);
    tie.position.set(0, 0.53, -0.05);
    tie.rotation.x = Math.PI / 2;
    g.add(bun, tie);
  } else if (style === 'long' || style === 'mane') {
    const flow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.66, 0.22), style === 'mane' ? hiMat : mat);
    flow.position.set(0, -0.24, -0.3);
    g.add(flow);
    for (const sx of [-0.42, 0.42]) {
      const shoulderLock = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.52, 4), hiMat);
      shoulderLock.position.set(sx, -0.14, 0.24);
      shoulderLock.rotation.x = Math.PI;
      shoulderLock.rotation.z = sx < 0 ? -0.08 : 0.08;
      g.add(shoulderLock);
    }
    for (const sx of [-0.28, 0, 0.28]) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 4), sx === 0 ? hiMat : mat);
      tip.position.set(sx, -0.66, -0.3);
      tip.rotation.x = Math.PI;
      g.add(tip);
    }
  } else if (style === 'ponytail' || style === 'braid') {
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 0.68, 6), hiMat);
    tail.position.set(0, -0.05, -0.45);
    tail.rotation.x = 0.25;
    g.add(tail);
  } else if (style === 'twinTails') {
    for (const sx of [-0.52, 0.52]) {
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.85, 6), hiMat);
      tail.position.set(sx, -0.05, -0.15);
      tail.rotation.z = sx < 0 ? 0.22 : -0.22;
      g.add(tail);
    }
  }

  return g;
}
