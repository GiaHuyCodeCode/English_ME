'use client';

import * as THREE from 'three';
import type { ObstacleKind } from '@/lib/pvp/race-obstacles';

type Shape = 'cone' | 'cyl' | 'box' | 'sph' | 'ico' | 'tor';
interface Part { g: Shape; c: string; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number]; lit?: number }

const P = Math.PI;
const WOOD = '#8b5a2b';
const SNOW = '#f2f7fb';

/** Each obstacle as at most six primitives, filling the outer half of the road (about 4.4 wide, along x). */
const MODELS: Record<ObstacleKind, Part[]> = {
  truck: [
    { g: 'box', c: '#e8e8ec', p: [-0.4, 1.1, 0], s: [3.4, 1.6, 1.8] },
    { g: 'box', c: '#e5484d', p: [1.7, 0.8, 0], s: [1, 1.2, 1.6] },
    { g: 'cyl', c: '#222', p: [-1.2, 0.4, 0.95], s: [0.8, 0.3, 0.8], r: [P / 2, 0, 0] },
    { g: 'cyl', c: '#222', p: [1.5, 0.4, 0.95], s: [0.8, 0.3, 0.8], r: [P / 2, 0, 0] },
  ],
  barrier: [
    { g: 'box', c: '#ffffff', p: [0, 1.2, 0], s: [4.2, 0.4, 0.2] },
    { g: 'box', c: '#e5484d', p: [0, 0.7, 0], s: [4.2, 0.4, 0.2] },
    { g: 'box', c: '#444', p: [-1.9, 0.7, 0], s: [0.2, 1.4, 0.2] },
    { g: 'box', c: '#444', p: [1.9, 0.7, 0], s: [0.2, 1.4, 0.2] },
  ],
  bike: [
    { g: 'tor', c: '#222', p: [-0.8, 0.5, 0], s: [1, 1, 1] },
    { g: 'tor', c: '#222', p: [0.8, 0.5, 0], s: [1, 1, 1] },
    { g: 'box', c: '#2f81f7', p: [0, 0.9, 0], s: [1.6, 0.15, 0.15], r: [0, 0, 0.2] },
  ],
  fallenTree: [
    { g: 'cyl', c: '#6b4a2f', p: [0, 0.6, 0], s: [0.9, 4.2, 0.9], r: [0, 0, P / 2] },
    { g: 'sph', c: '#3f8f4f', p: [-1.9, 1.1, 0], s: [1.8, 1.4, 1.5] },
    { g: 'cyl', c: '#6b4a2f', p: [0.6, 1.3, 0.2], s: [0.2, 1.2, 0.2], r: [0, 0, 0.5] },
  ],
  boulder: [
    { g: 'ico', c: '#8a8d96', p: [-0.6, 0.9, 0], s: [2.4, 1.9, 2.1] },
    { g: 'ico', c: '#767a83', p: [1.2, 0.6, 0.2], s: [1.5, 1.2, 1.4] },
  ],
  deer: [
    { g: 'box', c: '#a8743f', p: [0, 1.2, 0], s: [1.7, 0.8, 0.6] },
    { g: 'cyl', c: '#7a5230', p: [-0.55, 0.45, 0], s: [0.2, 0.9, 0.2] },
    { g: 'cyl', c: '#7a5230', p: [0.55, 0.45, 0], s: [0.2, 0.9, 0.2] },
    { g: 'box', c: '#a8743f', p: [0.95, 1.8, 0], s: [0.4, 1, 0.4], r: [0, 0, -0.3] },
    { g: 'box', c: '#a8743f', p: [1.2, 2.3, 0], s: [0.6, 0.35, 0.35] },
    { g: 'cyl', c: '#d8c8a0', p: [1.1, 2.7, 0], s: [0.1, 0.6, 0.1] },
  ],
  avalanche: [
    { g: 'sph', c: SNOW, p: [0, 0.6, 0], s: [4.2, 1.9, 1.8] },
    { g: 'sph', c: '#e1ebf4', p: [-1.2, 0.4, 0.4], s: [2, 1.2, 1.4] },
    { g: 'ico', c: '#8a8d96', p: [1.3, 0.5, 0.2], s: [1.1, 0.9, 1] },
  ],
  sled: [
    { g: 'box', c: WOOD, p: [0, 0.45, 0], s: [2.4, 0.3, 0.9] },
    { g: 'box', c: '#444', p: [0, 0.15, 0.4], s: [2.6, 0.1, 0.1] },
    { g: 'box', c: '#444', p: [0, 0.15, -0.4], s: [2.6, 0.1, 0.1] },
    { g: 'box', c: WOOD, p: [-0.9, 1, 0], s: [0.1, 0.9, 0.9] },
  ],
  snowman: [
    { g: 'sph', c: SNOW, p: [0, 0.8, 0], s: [1.7, 1.7, 1.7] },
    { g: 'sph', c: SNOW, p: [0, 2, 0], s: [1.2, 1.2, 1.2] },
    { g: 'sph', c: SNOW, p: [0, 2.9, 0], s: [0.85, 0.85, 0.85] },
    { g: 'cone', c: '#f08c1c', p: [0, 2.9, 0.5], s: [0.16, 0.5, 0.16], r: [P / 2, 0, 0] },
    { g: 'cyl', c: '#222', p: [0, 3.45, 0], s: [0.6, 0.4, 0.6] },
  ],
  shark: [
    { g: 'cone', c: '#6d7a85', p: [0, 1.1, 0], s: [1.3, 2.1, 0.3] },
    { g: 'sph', c: '#7d8a95', p: [0, 0.1, 0], s: [4, 0.8, 1.2] },
    { g: 'tor', c: '#ffffff', p: [0, 0.05, 0], s: [3.8, 3.8, 3.8], r: [P / 2, 0, 0] },
  ],
  wreck: [
    { g: 'box', c: '#7b5a3a', p: [0, 0.4, 0], s: [3.4, 0.7, 1.2], r: [0, 0, 0.25] },
    { g: 'cyl', c: WOOD, p: [0.5, 1.7, 0], s: [0.15, 2.6, 0.15], r: [0, 0, -0.3] },
    { g: 'box', c: '#d8cfc0', p: [0.9, 2.2, 0], s: [0.9, 0.7, 0.05] },
  ],
  netBuoys: [
    { g: 'sph', c: '#e5484d', p: [-1.8, 0.35, 0], s: [0.7, 0.7, 0.7] },
    { g: 'sph', c: '#ffffff', p: [-0.6, 0.35, 0], s: [0.7, 0.7, 0.7] },
    { g: 'sph', c: '#e5484d', p: [0.6, 0.35, 0], s: [0.7, 0.7, 0.7] },
    { g: 'sph', c: '#ffffff', p: [1.8, 0.35, 0], s: [0.7, 0.7, 0.7] },
    { g: 'box', c: '#c9b88a', p: [0, 0.3, 0], s: [3.8, 0.05, 0.05] },
  ],
  crocodile: [
    { g: 'box', c: '#3f6b3a', p: [-0.2, 0.4, 0], s: [3.4, 0.55, 1.1] },
    { g: 'box', c: '#3f6b3a', p: [1.9, 0.45, 0], s: [1.2, 0.35, 0.75] },
    { g: 'box', c: '#e8e0c0', p: [1.9, 0.2, 0], s: [1.2, 0.15, 0.7] },
    { g: 'sph', c: '#f0c040', p: [1.5, 0.78, 0.3], s: [0.22, 0.22, 0.22] },
    { g: 'sph', c: '#f0c040', p: [1.5, 0.78, -0.3], s: [0.22, 0.22, 0.22] },
    { g: 'cone', c: '#3f6b3a', p: [-2.2, 0.35, 0], s: [0.8, 1.4, 0.4], r: [0, 0, P / 2] },
  ],
  log: [
    { g: 'cyl', c: WOOD, p: [0, 0.4, 0], s: [0.95, 4, 0.95], r: [0, 0, P / 2] },
    { g: 'cyl', c: '#6b4a2f', p: [0.7, 0.35, 0.8], s: [0.6, 2.2, 0.6], r: [0, 0, P / 2 - 0.3] },
  ],
  whirlpool: [
    { g: 'tor', c: '#e8f6ff', p: [0, 0.1, 0], s: [4.2, 4.2, 4.2], r: [P / 2, 0, 0] },
    { g: 'tor', c: '#cfeaf8', p: [0, 0.12, 0], s: [2.8, 2.8, 2.8], r: [P / 2, 0, 0] },
    { g: 'tor', c: '#b6dff2', p: [0, 0.14, 0], s: [1.4, 1.4, 1.4], r: [P / 2, 0, 0] },
  ],
  floe: [
    { g: 'cyl', c: '#e6f4ff', p: [-0.4, 0.2, 0], s: [2.8, 0.4, 2.2] },
    { g: 'cyl', c: '#d4eaf8', p: [1.5, 0.15, 0.3], s: [1.4, 0.3, 1.2] },
  ],
  seal: [
    { g: 'sph', c: '#7a828d', p: [0, 0.5, 0], s: [2.3, 1, 1.1] },
    { g: 'sph', c: '#7a828d', p: [1.1, 0.75, 0], s: [0.75, 0.75, 0.75] },
    { g: 'box', c: '#5f6670', p: [-0.2, 0.15, 0.6], s: [0.6, 0.1, 0.35] },
  ],
  crackedIce: [
    { g: 'box', c: '#a8d4ee', p: [0, 0.05, 0], s: [4.2, 0.1, 2.2] },
    { g: 'box', c: '#1c3a5a', p: [-0.7, 0.1, 0], s: [0.12, 0.1, 2.2], r: [0, 0.5, 0] },
    { g: 'box', c: '#1c3a5a', p: [0.8, 0.1, 0], s: [0.12, 0.1, 2], r: [0, -0.4, 0] },
  ],
  balloons: [
    { g: 'sph', c: '#e5484d', p: [-1.4, 2.2, 0], s: [1.3, 1.6, 1.3] },
    { g: 'sph', c: '#f0b429', p: [0, 2.9, 0], s: [1.3, 1.6, 1.3] },
    { g: 'sph', c: '#2f81f7', p: [1.4, 2, 0], s: [1.3, 1.6, 1.3] },
  ],
  birds: [
    { g: 'box', c: '#33363d', p: [-1.6, 2, 0], s: [0.9, 0.06, 0.3], r: [0, 0, 0.3] },
    { g: 'box', c: '#33363d', p: [-0.6, 2.6, 0.3], s: [0.9, 0.06, 0.3], r: [0, 0, -0.3] },
    { g: 'box', c: '#33363d', p: [0.4, 2, -0.2], s: [0.9, 0.06, 0.3], r: [0, 0, 0.3] },
    { g: 'box', c: '#33363d', p: [1.4, 2.5, 0.2], s: [0.9, 0.06, 0.3], r: [0, 0, -0.3] },
    { g: 'box', c: '#33363d', p: [0.6, 3.1, 0], s: [0.9, 0.06, 0.3], r: [0, 0, 0.3] },
  ],
  islet: [
    { g: 'cone', c: '#7a5a3a', p: [0, 1, 0], s: [3, 1.8, 2.4], r: [P, 0, 0] },
    { g: 'cyl', c: '#5aa05a', p: [0, 2, 0], s: [3.2, 0.4, 2.6] },
    { g: 'sph', c: '#3f8f4f', p: [0.5, 2.8, 0], s: [1.1, 1.1, 1.1] },
  ],
  rockBelt: [
    { g: 'ico', c: '#8a8d96', p: [-1.6, 2, 0], s: [1.2, 1.1, 1.1] },
    { g: 'ico', c: '#767a83', p: [-0.5, 2.8, 0.2], s: [1.5, 1.3, 1.3] },
    { g: 'ico', c: '#8a8d96', p: [0.7, 1.9, -0.2], s: [1.3, 1.2, 1.2] },
    { g: 'ico', c: '#767a83', p: [1.7, 2.6, 0.1], s: [1, 0.9, 0.9] },
  ],
  meteor: [
    { g: 'ico', c: '#59463b', p: [0, 2, 0], s: [2, 2, 2] },
    { g: 'cone', c: '#f08c1c', p: [-1.3, 2.9, 0], s: [1, 2.4, 1], r: [0, 0, 0.9] },
  ],
  stormCloud: [
    { g: 'sph', c: '#4a5160', p: [0, 2.6, 0], s: [3.2, 1.6, 1.9] },
    { g: 'sph', c: '#3d4452', p: [1.4, 2.4, 0], s: [2, 1.2, 1.5] },
    { g: 'sph', c: '#3d4452', p: [-1.4, 2.4, 0], s: [2, 1.2, 1.5] },
    { g: 'box', c: '#ffe14a', p: [0, 1.2, 0], s: [0.18, 1.7, 0.18], r: [0, 0, 0.3], lit: 1 },
  ],
  auroraWall: [
    { g: 'box', c: '#7fe0c0', p: [0, 2.5, 0], s: [4.4, 3.4, 0.08], lit: 0.4 },
    { g: 'box', c: '#8ef0a8', p: [0.4, 2.3, 0.12], s: [3.2, 2.6, 0.06], lit: 0.35 },
  ],
};

/** Each shape is built once and shared, so a new corner uploads nothing to the graphics chip. */
const shapes = new Map<Shape, THREE.BufferGeometry>();
function geometryFor(g: Shape): THREE.BufferGeometry {
  let geo = shapes.get(g);
  if (!geo) shapes.set(g, (geo = makeGeometry(g)));
  return geo;
}
function makeGeometry(g: Shape): THREE.BufferGeometry {
  switch (g) {
    case 'cone': return new THREE.ConeGeometry(0.5, 1, 7);
    case 'cyl': return new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
    case 'box': return new THREE.BoxGeometry(1, 1, 1);
    case 'sph': return new THREE.SphereGeometry(0.5, 10, 8);
    case 'ico': return new THREE.IcosahedronGeometry(0.5, 0);
    case 'tor': return new THREE.TorusGeometry(0.5, 0.06, 6, 20);
  }
}

/** One corner's obstacle: a handful of primitives. */
export function ObstacleModel({ kind }: { kind: ObstacleKind }) {
  return (
    <>
      {MODELS[kind].map((pt, i) => (
        <mesh key={i} position={pt.p} scale={pt.s} rotation={pt.r ?? [0, 0, 0]} geometry={geometryFor(pt.g)} dispose={null}>
          {pt.lit ? <meshBasicMaterial color={pt.c} transparent={pt.lit < 1} opacity={pt.lit} /> : <meshStandardMaterial color={pt.c} flatShading />}
        </mesh>
      ))}
    </>
  );
}
