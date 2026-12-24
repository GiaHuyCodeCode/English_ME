'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { sampleAt, type RaceMap } from '@/lib/pvp/race-map';
import { FINISH_RUN } from '@/lib/pvp/race-motion';
import { buildParts, solidMat, type Part } from './race-parts';
import { signTexture } from './RaceWorld3D';

const HALF = 5.6;
const LIGHTS = 12;
const BURST = 46;
const BURST_COLORS = ['#fbbf24', '#ffffff', '#f87171', '#60a5fa', '#4ade80'];

function checker(w: number, h: number, cells: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const size = h / cells;
  for (let y = 0; y < cells; y++) for (let x = 0; x < Math.ceil(w / size); x++) {
    g.fillStyle = (x + y) % 2 === 0 ? '#10131f' : '#ffffff';
    g.fillRect(x * size, y * size, size, size);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Pillars with their bands and base rings, flag poles, the beam and the board behind the sign: one mesh. */
const GANTRY: Part[] = [
  ...[-1, 1].flatMap((side): Part[] => [
    { g: 'box', c: '#f8fafc', p: [side * HALF, 3.4, 0], s: [0.9, 6.8, 0.9], lit: 0.2 },
    ...[1.2, 2.8, 4.4].map((y): Part => ({ g: 'box', c: '#dc2626', p: [side * HALF, y, 0], s: [0.96, 0.4, 0.96], lit: 0.2 })),
    { g: 'cyl', c: '#fbbf24', p: [side * HALF, 0.15, 0], s: [2.6, 0.3, 2.6], lit: 0.6 },
    { g: 'cyl', c: '#e5e7eb', p: [side * HALF, 7.6, 0], s: [0.1, 2, 0.1] },
  ]),
  { g: 'box', c: '#1f2937', p: [0, 6.2, 0], s: [HALF * 2 + 0.9, 0.9, 0.7] },
  { g: 'box', c: '#10131f', p: [0, 7.75, 0], s: [7.4, 2.1, 0.3] },
];
const BULB_ON = [new THREE.Color('#ffffff'), new THREE.Color('#fbbf24')];
const BULB_OFF = new THREE.Color('#4b5563');
const _m = new THREE.Matrix4();

/**
 * The finish: a gantry over the road with a lit "ĐÍCH" sign, a chasing string of lights, a chequered banner, waving
 * flags and a chequered strip painted on the tarmac. Every time a racer runs through, a burst of sparks flies up.
 */
export function FinishGate({ map, crossings, reducedMotion }: { map: RaceMap; crossings: number; reducedMotion: boolean }) {
  const last = map.corners[map.corners.length - 1];
  const at = useMemo(() => sampleAt(map, last.exitS + FINISH_RUN - 2), [map, last.exitS]);
  const strip = useMemo(() => checker(256, 64, 4), []);
  const banner = useMemo(() => checker(512, 64, 4), []);
  const sign = useMemo(() => signTexture('ĐÍCH', '#fbbf24', '#10131f'), []);
  const gantry = useMemo(() => buildParts(GANTRY).solid!, []);
  useEffect(() => () => { strip.dispose(); banner.dispose(); sign.dispose(); gantry.dispose(); }, [strip, banner, sign, gantry]);
  const lights = useRef<THREE.InstancedMesh>(null);
  /** Which lights are on now, so they are repainted only when the chase moves on a step. */
  const phase = useRef(-1);
  useEffect(() => {
    const im = lights.current;
    if (!im) return;
    for (let i = 0; i < LIGHTS; i++) im.setMatrixAt(i, _m.makeTranslation(-HALF + 0.5 + (i / (LIGHTS - 1)) * (HALF * 2 - 1), 5.55, -0.42));
    im.instanceMatrix.needsUpdate = true;
    phase.current = -1;
  }, []);
  const flags = useRef<Array<THREE.Mesh | null>>([]);
  const glow = useRef<THREE.MeshBasicMaterial>(null);

  // Sparks: a fixed set of particles thrown up when `crossings` rises.
  const sparks = useRef<THREE.InstancedMesh>(null);
  const burst = useRef({ t0: -10, seen: crossings });
  const dirs = useMemo(() => Array.from({ length: BURST }, (_, i) => ({ a: (i / BURST) * Math.PI * 2, v: 5 + (i % 7) * 1.1, up: 7 + (i % 5) * 1.6 })), []);
  useEffect(() => {
    const im = sparks.current;
    if (!im) return;
    for (let i = 0; i < BURST; i++) im.setColorAt(i, new THREE.Color(BURST_COLORS[i % BURST_COLORS.length]));
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, []);
  useEffect(() => {
    if (crossings > burst.current.seen) burst.current.t0 = performance.now() / 1000;
    burst.current.seen = crossings;
  }, [crossings]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const im = lights.current;
    const step = reducedMotion ? 0 : Math.floor(t * 6) % 4;
    if (im && step !== phase.current) {
      phase.current = step;
      for (let i = 0; i < LIGHTS; i++) im.setColorAt(i, (reducedMotion ? i % 2 === 0 : (step + i) % 4 < 2) ? BULB_ON[i % 2] : BULB_OFF);
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    flags.current.forEach((f, i) => { if (f && !reducedMotion) f.rotation.y = Math.sin(t * 5 + i * 1.7) * 0.35; });
    if (glow.current) glow.current.opacity = reducedMotion ? 0.25 : 0.2 + 0.12 * Math.sin(t * 3);
    const g = sparks.current;
    if (g) {
      const k = (performance.now() / 1000 - burst.current.t0) / 1.6;
      g.visible = !reducedMotion && k >= 0 && k < 1;
      if (g.visible) {
        for (let i = 0; i < BURST; i++) {
          const d = dirs[i];
          const r = 0.32 * (1 - k);
          g.setMatrixAt(i, _m.makeScale(r, r, r).setPosition(Math.cos(d.a) * d.v * k, d.up * k - 6 * k * k, Math.sin(d.a) * d.v * 0.4 * k));
        }
        g.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group position={[at.x, 0, at.z]} rotation={[0, at.heading, 0]}>
      {/* chequered strip on the tarmac and a soft glow over it */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
        <planeGeometry args={[HALF * 1.6, 3.2]} />
        <meshBasicMaterial map={strip} polygonOffset polygonOffsetFactor={-6} polygonOffsetUnits={-6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
        <planeGeometry args={[HALF * 2.4, 9]} />
        <meshBasicMaterial ref={glow} color="#fde68a" transparent opacity={0.25} depthWrite={false} polygonOffset polygonOffsetFactor={-7} polygonOffsetUnits={-7} />
      </mesh>
      <mesh geometry={gantry} material={solidMat} dispose={null} />
      {/* The racers arrive from the -z side, so that is the face that carries the sign, the banner and the lights. */}
      {[-1, 1].map((side) => (
        <mesh key={side} ref={(m) => { flags.current[side > 0 ? 1 : 0] = m; }} position={[side * (HALF + 0.75), 8.1, 0]}>
          <planeGeometry args={[1.5, 0.9]} />
          <meshBasicMaterial map={banner} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, 6.2, -0.36]} rotation={[0, Math.PI, 0]}><planeGeometry args={[HALF * 2, 0.7]} /><meshBasicMaterial map={banner} /></mesh>
      <mesh position={[0, 7.75, -0.17]} rotation={[0, Math.PI, 0]}><planeGeometry args={[7, 1.75]} /><meshBasicMaterial map={sign} /></mesh>
      <instancedMesh ref={lights} args={[undefined, undefined, LIGHTS]} frustumCulled={false}><sphereGeometry args={[0.2, 6, 5]} /><meshBasicMaterial /></instancedMesh>
      <instancedMesh ref={sparks} args={[undefined, undefined, BURST]} position={[0, 2, 0]} frustumCulled={false} visible={false}><sphereGeometry args={[1, 6, 6]} /><meshBasicMaterial /></instancedMesh>
    </group>
  );
}
