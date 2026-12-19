'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { visibleRange, type Placement } from '@/lib/pvp/race-scenery';
import type { PropKind } from '@/lib/pvp/race-stage';

type Shape = 'cone' | 'cyl' | 'box' | 'sph' | 'ico' | 'tor';
interface Part { g: Shape; c: string; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number]; lit?: boolean }

const BARK = '#6b4a2f';
/** Each kind of scenery as a few primitives; unit size, standing on y = 0. */
const CATALOG: Record<PropKind, Part[]> = {
  palm: [{ g: 'cyl', c: BARK, p: [0, 2, 0], s: [0.25, 4, 0.25] }, { g: 'sph', c: '#3f9a52', p: [0, 4.2, 0], s: [1.7, 0.5, 1.7] }],
  shop: [{ g: 'box', c: '#f4d6a0', p: [0, 1.5, 0], s: [4, 3, 3] }, { g: 'box', c: '#e5484d', p: [0, 3.1, 0], s: [4.5, 0.3, 3.5] }],
  lamp: [{ g: 'cyl', c: '#44474f', p: [0, 2, 0], s: [0.12, 4, 0.12] }, { g: 'sph', c: '#ffe9a8', p: [0, 4.1, 0], s: [0.4, 0.4, 0.4], lit: true }],
  pine: [{ g: 'cyl', c: BARK, p: [0, 0.6, 0], s: [0.3, 1.2, 0.3] }, { g: 'cone', c: '#2f6b45', p: [0, 3.2, 0], s: [1.8, 4.6, 1.8] }],
  snowPine: [{ g: 'cyl', c: BARK, p: [0, 0.6, 0], s: [0.3, 1.2, 0.3] }, { g: 'cone', c: '#2c5a4a', p: [0, 3, 0], s: [1.8, 4.2, 1.8] }, { g: 'cone', c: '#eef5fb', p: [0, 4.3, 0], s: [1.1, 2, 1.1] }],
  tree: [{ g: 'cyl', c: BARK, p: [0, 1, 0], s: [0.35, 2, 0.35] }, { g: 'sph', c: '#6bb06b', p: [0, 3.1, 0], s: [2.1, 2, 2.1] }],
  rock: [{ g: 'ico', c: '#8a8d96', p: [0, 0.35, 0], s: [1.1, 0.7, 0.9] }],
  reed: [{ g: 'cyl', c: '#a8b56b', p: [-0.15, 0.8, 0], s: [0.08, 1.6, 0.08] }, { g: 'cyl', c: '#a8b56b', p: [0.15, 0.6, 0.1], s: [0.08, 1.2, 0.08] }],
  lotus: [{ g: 'cyl', c: '#3f8f5a', p: [0, 0.05, 0], s: [0.9, 0.05, 0.9] }, { g: 'sph', c: '#f2a0b8', p: [0, 0.2, 0], s: [0.25, 0.2, 0.25] }],
  buoy: [{ g: 'cyl', c: '#e5484d', p: [0, 0.4, 0], s: [0.35, 0.8, 0.35] }, { g: 'sph', c: '#ffffff', p: [0, 0.9, 0], s: [0.22, 0.22, 0.22] }],
  sailboat: [{ g: 'box', c: '#f0f0f0', p: [0, 0.25, 0], s: [1.8, 0.5, 0.7] }, { g: 'cone', c: '#ffffff', p: [0, 1.6, 0], s: [1, 2.2, 0.15] }],
  iceberg: [{ g: 'cone', c: '#e6f4ff', p: [0, 1, 0], s: [1.7, 2.4, 1.5] }, { g: 'ico', c: '#cfe9fb', p: [0.9, 0.4, 0.3], s: [0.8, 0.8, 0.8] }],
  arch: [{ g: 'cyl', c: '#8b5a2b', p: [-5.4, 2.5, 0], s: [0.5, 5, 0.5] }, { g: 'cyl', c: '#8b5a2b', p: [5.4, 2.5, 0], s: [0.5, 5, 0.5] }, { g: 'box', c: '#8b5a2b', p: [0, 5.1, 0], s: [11.4, 0.5, 0.5] }],
  tent: [{ g: 'cone', c: '#e5a13a', p: [0, 0.9, 0], s: [2.1, 1.8, 2.1] }],
  cloud: [{ g: 'sph', c: '#ffffff', p: [0, 0, 0], s: [2, 1, 1.4] }, { g: 'sph', c: '#ffffff', p: [1.3, 0.2, 0], s: [1.4, 0.9, 1.1] }, { g: 'sph', c: '#ffffff', p: [-1.3, 0, 0], s: [1.4, 0.8, 1] }],
  balloon: [{ g: 'sph', c: '#e5484d', p: [0, 2, 0], s: [1.2, 1.5, 1.2] }, { g: 'box', c: BARK, p: [0, 0.4, 0], s: [0.5, 0.4, 0.5] }],
  island: [{ g: 'cone', c: '#7a5a3a', p: [0, -0.7, 0], s: [2, 1.5, 2], r: [Math.PI, 0, 0] }, { g: 'cyl', c: '#5aa05a', p: [0, 0.1, 0], s: [2.1, 0.3, 2.1] }],
  ring: [{ g: 'tor', c: '#f0b429', p: [0, 0, 0], s: [2.4, 2.4, 2.4] }],
  bird: [{ g: 'box', c: '#33363d', p: [0, 0, 0], s: [1.3, 0.06, 0.35] }],
};

function makeGeometry(g: Shape): THREE.BufferGeometry {
  switch (g) {
    case 'cone': return new THREE.ConeGeometry(0.5, 1, 7);
    case 'cyl': return new THREE.CylinderGeometry(0.5, 0.5, 1, 7);
    case 'box': return new THREE.BoxGeometry(1, 1, 1);
    case 'sph': return new THREE.SphereGeometry(0.5, 8, 6);
    case 'ico': return new THREE.IcosahedronGeometry(0.5, 0);
    case 'tor': return new THREE.TorusGeometry(0.5, 0.05, 6, 20);
  }
}

const REWRITE_DISTANCE = 10;
const RADIUS = 120;
const m = new THREE.Matrix4();
const base = new THREE.Matrix4();
const partM = new THREE.Matrix4();
const qa = new THREE.Quaternion();
const qb = new THREE.Quaternion();
const ea = new THREE.Euler();
const va = new THREE.Vector3();
const vb = new THREE.Vector3();

/**
 * All the scenery of a race as instanced meshes, one per piece of each kind. Only pieces within ±RADIUS of the
 * viewer are written out, and only when the viewer has moved REWRITE_DISTANCE since the last write.
 */
export function RaceProps3D({ placements, viewerRef }: { placements: Placement[]; viewerRef: { current: number } }) {
  const byKind = useMemo(() => {
    const out = new Map<PropKind, Placement[]>();
    for (const p of placements) (out.get(p.kind) ?? out.set(p.kind, []).get(p.kind)!).push(p);
    return Array.from(out.entries());
  }, [placements]);
  const geos = useMemo(() => {
    const cache = new Map<Shape, THREE.BufferGeometry>();
    return (g: Shape) => cache.get(g) ?? cache.set(g, makeGeometry(g)).get(g)!;
  }, []);
  const refs = useRef<Array<THREE.InstancedMesh | null>>([]);
  const last = useRef(-1e9);
  useEffect(() => { last.current = -1e9; }, [placements]);

  const items = useMemo(() => {
    const list: Array<{ list: Placement[]; part: Part }> = [];
    for (const [kind, ps] of Array.from(byKind)) for (const pt of CATALOG[kind]) list.push({ list: ps, part: pt });
    return list;
  }, [byKind]);

  useFrame(() => {
    const s = viewerRef.current;
    if (Math.abs(s - last.current) < REWRITE_DISTANCE) return;
    last.current = s;
    items.forEach((it, idx) => {
      const mesh = refs.current[idx];
      if (!mesh) return;
      const [a, b] = visibleRange(it.list, s, RADIUS);
      const n = Math.min(b - a, mesh.instanceMatrix.count);
      ea.set(...(it.part.r ?? [0, 0, 0]));
      partM.compose(va.set(...it.part.p), qa.setFromEuler(ea), vb.set(...it.part.s));
      for (let i = 0; i < n; i++) {
        const pl = it.list[a + i];
        ea.set(0, pl.rot, 0);
        base.compose(va.set(pl.x, pl.y, pl.z), qb.setFromEuler(ea), vb.set(pl.scale, pl.scale, pl.scale));
        m.multiplyMatrices(base, partM);
        mesh.setMatrixAt(i, m);
      }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <>
      {items.map((it, idx) => (
        <instancedMesh
          key={`${it.part.g}${idx}`}
          ref={(el) => { refs.current[idx] = el; }}
          args={[geos(it.part.g), undefined, Math.min(it.list.length, 320)]}
          frustumCulled={false}
        >
          {it.part.lit ? <meshBasicMaterial color={it.part.c} /> : <meshStandardMaterial color={it.part.c} flatShading />}
        </instancedMesh>
      ))}
    </>
  );
}
