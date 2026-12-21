'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { sampleAt, type RaceMap } from '@/lib/pvp/race-map';
import { FINISH_RUN } from '@/lib/pvp/race-motion';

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

function signTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d')!;
  const bg = g.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0, '#fde68a'); bg.addColorStop(1, '#f59e0b');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#10131f';
  for (let i = 0; i < 32; i++) { g.fillRect(i * 16, i % 2 ? 0 : 8, 16, 8); g.fillRect(i * 16, i % 2 ? 120 : 112, 16, 8); }
  g.font = '900 78px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = '#fff'; g.strokeText('ĐÍCH', 256, 66);
  g.fillStyle = '#10131f'; g.fillText('ĐÍCH', 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * The finish: a gantry over the road with a lit "ĐÍCH" sign, a chasing string of lights, a chequered banner, waving
 * flags and a chequered strip painted on the tarmac. Every time a racer runs through, a burst of sparks flies up.
 */
export function FinishGate({ map, crossings, reducedMotion }: { map: RaceMap; crossings: number; reducedMotion: boolean }) {
  const last = map.corners[map.corners.length - 1];
  const at = useMemo(() => sampleAt(map, last.exitS + FINISH_RUN - 2), [map, last.exitS]);
  const strip = useMemo(() => checker(256, 64, 4), []);
  const banner = useMemo(() => checker(512, 64, 4), []);
  const sign = useMemo(() => signTexture(), []);
  useEffect(() => () => { strip.dispose(); banner.dispose(); sign.dispose(); }, [strip, banner, sign]);
  const lights = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const flags = useRef<Array<THREE.Mesh | null>>([]);
  const glow = useRef<THREE.MeshBasicMaterial>(null);

  // Sparks: a fixed set of particles thrown up when `crossings` rises.
  const sparks = useRef<THREE.Group>(null);
  const burst = useRef({ t0: -10, seen: crossings });
  const dirs = useMemo(() => Array.from({ length: BURST }, (_, i) => ({ a: (i / BURST) * Math.PI * 2, v: 5 + (i % 7) * 1.1, up: 7 + (i % 5) * 1.6 })), []);
  useEffect(() => {
    if (crossings > burst.current.seen) burst.current.t0 = performance.now() / 1000;
    burst.current.seen = crossings;
  }, [crossings]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    lights.current.forEach((m, i) => {
      if (!m) return;
      const on = reducedMotion ? i % 2 === 0 : ((Math.floor(t * 6) + i) % 4) < 2;
      m.color.set(on ? (i % 2 ? '#fbbf24' : '#ffffff') : '#4b5563');
    });
    flags.current.forEach((f, i) => { if (f && !reducedMotion) f.rotation.y = Math.sin(t * 5 + i * 1.7) * 0.35; });
    if (glow.current) glow.current.opacity = reducedMotion ? 0.25 : 0.2 + 0.12 * Math.sin(t * 3);
    const g = sparks.current;
    if (g) {
      const k = (performance.now() / 1000 - burst.current.t0) / 1.6;
      g.visible = !reducedMotion && k >= 0 && k < 1;
      if (g.visible) g.children.forEach((c, i) => {
        const d = dirs[i];
        c.position.set(Math.cos(d.a) * d.v * k, d.up * k - 6 * k * k, Math.sin(d.a) * d.v * 0.4 * k);
        c.scale.setScalar(0.32 * (1 - k));
      });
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
      {/* pillars with a warm base ring */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * HALF, 0, 0]}>
          <mesh position={[0, 3.4, 0]}><boxGeometry args={[0.9, 6.8, 0.9]} /><meshStandardMaterial color="#f8fafc" emissive="#fbbf24" emissiveIntensity={0.25} /></mesh>
          {[1.2, 2.8, 4.4].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[0.96, 0.4, 0.96]} /><meshStandardMaterial color="#dc2626" /></mesh>)}
          <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[1.2, 1.4, 0.3, 14]} /><meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.6} /></mesh>
          <mesh position={[0, 7.6, 0]}><cylinderGeometry args={[0.05, 0.05, 2, 6]} /><meshStandardMaterial color="#e5e7eb" /></mesh>
          <mesh ref={(m) => { flags.current[side > 0 ? 1 : 0] = m; }} position={[side * 0.75, 8.1, 0]}>
            <planeGeometry args={[1.5, 0.9]} />
            <meshBasicMaterial map={banner} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* the beam: chequered banner below, sign above, lights between */}
      <mesh position={[0, 6.2, 0]}><boxGeometry args={[HALF * 2 + 0.9, 0.9, 0.7]} /><meshStandardMaterial color="#1f2937" /></mesh>
      <mesh position={[0, 6.2, 0.36]}><planeGeometry args={[HALF * 2, 0.7]} /><meshBasicMaterial map={banner} /></mesh>
      <mesh position={[0, 6.2, -0.36]} rotation={[0, Math.PI, 0]}><planeGeometry args={[HALF * 2, 0.7]} /><meshBasicMaterial map={banner} /></mesh>
      <mesh position={[0, 7.75, 0]}><boxGeometry args={[7.4, 2.1, 0.3]} /><meshStandardMaterial color="#10131f" /></mesh>
      <mesh position={[0, 7.75, 0.17]}><planeGeometry args={[7, 1.75]} /><meshBasicMaterial map={sign} /></mesh>
      <mesh position={[0, 7.75, -0.17]} rotation={[0, Math.PI, 0]}><planeGeometry args={[7, 1.75]} /><meshBasicMaterial map={sign} /></mesh>
      {Array.from({ length: LIGHTS }, (_, i) => (
        <mesh key={i} position={[-HALF + 0.5 + (i / (LIGHTS - 1)) * (HALF * 2 - 1), 5.55, 0.42]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshBasicMaterial ref={(m) => { lights.current[i] = m; }} color="#4b5563" />
        </mesh>
      ))}
      <group ref={sparks} position={[0, 2, 0]} visible={false}>
        {dirs.map((d, i) => (
          <mesh key={i}><sphereGeometry args={[1, 6, 6]} /><meshBasicMaterial color={BURST_COLORS[i % BURST_COLORS.length]} /></mesh>
        ))}
      </group>
    </group>
  );
}
