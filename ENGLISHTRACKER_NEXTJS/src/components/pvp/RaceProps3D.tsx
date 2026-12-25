'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { visibleRange, type Placement } from '@/lib/pvp/race-scenery';
import type { PropKind } from '@/lib/pvp/race-stage';
import { buildParts, solidMat } from './race-parts';
import { CATALOG } from './race-catalog';

const REWRITE_DISTANCE = 10;
/** Scenery kept drawn behind and ahead of the viewer: little behind, where the camera does not look, and up to the fog ahead. */
const BEHIND = 60;
const AHEAD = 150;
const Y_UP = new THREE.Vector3(0, 1, 0);
const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const va = new THREE.Vector3();
const vb = new THREE.Vector3();

/**
 * All the scenery of a race as instanced meshes, one draw call per kind in sight (see race-parts). Only the pieces
 * near the viewer are written out, and only when the viewer has moved REWRITE_DISTANCE since the last write.
 */
export function RaceProps3D({ placements, viewerRef }: { placements: Placement[]; viewerRef: { current: number } }) {
  const items = useMemo(() => {
    const byKind = new Map<PropKind, Placement[]>();
    for (const p of placements) (byKind.get(p.kind) ?? byKind.set(p.kind, []).get(p.kind)!).push(p);
    return Array.from(byKind.entries()).map(([kind, list]) => {
      // Room for the most that can ever be in sight at once, not for the whole road.
      let most = 1;
      for (let i = 0, j = 0; i < list.length; i++) { while (list[i].s - list[j].s > BEHIND + AHEAD) j++; most = Math.max(most, i - j + 1); }
      return { kind, list, most, geometry: buildParts(CATALOG[kind]).solid! };
    });
  }, [placements]);
  useEffect(() => () => items.forEach((it) => it.geometry.dispose()), [items]);
  const refs = useRef<Array<THREE.InstancedMesh | null>>([]);
  const last = useRef(-1e9);
  useEffect(() => { last.current = -1e9; }, [placements]);

  useFrame(() => {
    const s = viewerRef.current;
    if (Math.abs(s - last.current) < REWRITE_DISTANCE) return;
    last.current = s;
    for (let idx = 0; idx < items.length; idx++) {
      const mesh = refs.current[idx];
      if (!mesh) continue;
      const { list } = items[idx];
      const [a, b] = visibleRange(list, s, BEHIND, AHEAD);
      const n = Math.min(b - a, mesh.instanceMatrix.count);
      for (let i = 0; i < n; i++) {
        const pl = list[a + i];
        mesh.setMatrixAt(i, m.compose(va.set(pl.x, pl.y, pl.z), q.setFromAxisAngle(Y_UP, pl.rot), vb.setScalar(pl.scale)));
      }
      mesh.count = n;
      mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group dispose={null}>
      {items.map((it, idx) => (
        <instancedMesh key={`${it.kind}${it.most}`} ref={(el) => { refs.current[idx] = el; }} args={[it.geometry, solidMat, it.most]} frustumCulled={false} />
      ))}
    </group>
  );
}
