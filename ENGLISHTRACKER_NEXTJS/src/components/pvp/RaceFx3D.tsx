'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { sampleAt, type RaceMap } from '@/lib/pvp/race-map';
import { DODGE } from '@/lib/pvp/race-motion';
import type { StageDef } from '@/lib/pvp/race-stage';
import type { RaceView } from '@/lib/pvp/reducer';

const WEATHER = {
  dust: { color: '#fff1d6', size: 0.16, opacity: 0.7, fall: -0.15, drift: 0.8, count: 90 },
  mist: { color: '#ffffff', size: 1.4, opacity: 0.18, fall: 0, drift: 1.2, count: 60 },
  snow: { color: '#ffffff', size: 0.2, opacity: 0.9, fall: -2.4, drift: 0.6, count: 140 },
} as const;
const BOX = 36;

/** Soft particles around the camera (dust, mist or snow by stage). They wrap inside a box that follows the viewer. */
export function Weather({ stage }: { stage: StageDef }) {
  const cfg = WEATHER[stage.weather];
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const a = new Float32Array(cfg.count * 3);
    for (let i = 0; i < cfg.count; i++) {
      a[i * 3] = (Math.random() - 0.5) * BOX * 2;
      a[i * 3 + 1] = Math.random() * 22;
      a[i * 3 + 2] = (Math.random() - 0.5) * BOX * 2;
    }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  }, [cfg.count]);
  // Round soft dots instead of the default square points.
  const dot = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => { geo.dispose(); dot.dispose(); }, [geo, dot]);
  useFrame(({ camera }, dt) => {
    group.current?.position.set(camera.position.x, 0, camera.position.z);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    const a = pos.array as Float32Array;
    for (let i = 0; i < cfg.count; i++) {
      a[i * 3] += Math.sin(i * 7.1 + a[i * 3 + 1]) * cfg.drift * dt;
      a[i * 3 + 1] += cfg.fall * dt;
      if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 22;
      if (a[i * 3 + 1] > 22) a[i * 3 + 1] = 0;
    }
    pos.needsUpdate = true;
  });
  return (
    <group ref={group}>
      <points geometry={geo} frustumCulled={false}>
        <pointsMaterial color={cfg.color} map={dot} alphaTest={0.01} size={cfg.size} transparent opacity={cfg.opacity} depthWrite={false} sizeAttenuation />
      </points>
    </group>
  );
}

/** A gold box floating on the inner half of the road before each mystery corner, until the field has gone by. */
export function MysteryBoxes({ map, race, selfId }: { map: RaceMap; race: RaceView; selfId: string }) {
  const refs = useRef<Array<THREE.Group | null>>([]);
  const spots = useMemo(() => race.mystery.filter((i) => i < map.corners.length).map((i) => {
    const c = map.corners[i];
    const p = sampleAt(map, c.apexS - 12);
    const side = DODGE * c.dir;
    return { i, x: p.x + Math.cos(p.heading) * side, z: p.z - Math.sin(p.heading) * side };
  }), [map, race.mystery]);
  useFrame(({ clock }) => {
    spots.forEach((sp, n) => {
      const g = refs.current[n];
      if (!g) return;
      g.visible = sp.i >= (race.racers[selfId]?.corner ?? 0);
      g.rotation.y = clock.elapsedTime * 1.6;
      g.position.y = 1.3 + Math.sin(clock.elapsedTime * 2 + n) * 0.2;
    });
  });
  return (
    <>
      {spots.map((sp, n) => (
        <group key={sp.i} position={[sp.x, 1.3, sp.z]} ref={(el) => { refs.current[n] = el; }}>
          <mesh><boxGeometry args={[1.2, 1.2, 1.2]} /><meshStandardMaterial color="#f0b429" /></mesh>
          <mesh><boxGeometry args={[0.5, 1.3, 0.5]} /><meshBasicMaterial color="#10131f" /></mesh>
        </group>
      ))}
    </>
  );
}

const LINES = 22;
/** Thin streaks that rush past the camera while a near miss is celebrated. `kick` is 0..1, 0 hidden. */
export function SpeedLines({ kick }: { kick: { current: number } }) {
  const group = useRef<THREE.Group>(null);
  const seeds = useMemo(() => Array.from({ length: LINES }, (_, i) => ({ a: (i / LINES) * Math.PI * 2 + (i % 3) * 0.2, r: 3.2 + (i % 5) * 0.9, z: -5 - (i % 4) * 2 })), []);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ camera }) => {
    const g = group.current;
    if (!g) return;
    g.visible = kick.current > 0.01;
    g.position.copy(camera.position);
    g.quaternion.copy(camera.quaternion);
    if (mat.current) mat.current.opacity = 0.55 * kick.current;
  });
  return (
    <group ref={group} visible={false}>
      {seeds.map((s, i) => (
        <mesh key={i} position={[Math.cos(s.a) * s.r, Math.sin(s.a) * s.r * 0.6, s.z]} scale={[0.04, 0.04, 2.6]}>
          <boxGeometry args={[1, 1, 1]} />
          {i === 0 ? <meshBasicMaterial ref={mat} color="#ffffff" transparent depthWrite={false} /> : <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />}
        </mesh>
      ))}
    </group>
  );
}

const PIECES = 90;
const CONFETTI = ['#e5484d', '#f0b429', '#3fb950', '#2f81f7', '#ffffff'];
/** Paper falling round the viewer once the race has a ranking. */
export function Confetti({ on }: { on: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => Array.from({ length: PIECES }, (_, i) => ({ x: (Math.random() - 0.5) * 30, y: Math.random() * 16, z: (Math.random() - 0.3) * 24, v: 2 + Math.random() * 2, spin: Math.random() * 6, c: CONFETTI[i % CONFETTI.length] })), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(0.35, 0.02, 0.2), []);
  useEffect(() => {
    const im = mesh.current;
    if (!im) return;
    data.forEach((d, i) => im.setColorAt(i, new THREE.Color(d.c)));
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [data]);
  useFrame(({ camera, clock }, dt) => {
    const im = mesh.current;
    if (!im) return;
    im.visible = on;
    if (!on) return;
    data.forEach((d, i) => {
      d.y -= d.v * dt;
      if (d.y < 0) d.y = 16;
      e.set(clock.elapsedTime * d.spin, clock.elapsedTime * d.spin * 0.7, 0);
      m.compose(v.set(camera.position.x + d.x, d.y, camera.position.z + d.z), q.setFromEuler(e), sc);
      im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, PIECES]} frustumCulled={false} visible={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}

const MARKS = 36;
const MARK_EVERY = 0.9;
const MARK_LIFE = 3.2;
/** Where each kind of vehicle leaves its marks: sideways offsets, size and colour. A plane leaves none. */
const TRAIL = {
  kart: { offsets: [-0.75, 0.75], size: [0.28, 1.1] as [number, number], color: '#15151a', opacity: 0.55 },
  boat: { offsets: [-0.45, 0.45], size: [0.5, 1.6] as [number, number], color: '#ffffff', opacity: 0.5 },
} as const;

/**
 * Tyre marks behind a kart, wake behind a boat: flat strips dropped as the vehicle moves, shrinking away over a few
 * seconds. One instanced mesh per racer, a fixed ring of slots, nothing allocated while racing.
 */
export function Trail({ target, vehicle }: { target: { current: THREE.Group | null }; vehicle: 'kart' | 'boat' | 'plane' }) {
  const cfg = vehicle === 'plane' ? null : TRAIL[vehicle];
  const mesh = useRef<THREE.InstancedMesh>(null);
  const marks = useRef(Array.from({ length: MARKS }, () => ({ x: 0, z: 0, yaw: 0, at: -1e9 })));
  const head = useRef(0);
  const last = useRef<{ x: number; z: number } | null>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const im = mesh.current;
    const g = target.current;
    if (!im || !g || !cfg) return;
    const t = clock.elapsedTime;
    const { x, z } = g.position;
    const l = last.current;
    const moved = l ? Math.hypot(x - l.x, z - l.z) : 0;
    if (!l || moved > 6) last.current = { x, z };
    else if (moved >= MARK_EVERY) {
      last.current = { x, z };
      const cs = Math.cos(g.rotation.y);
      const sn = Math.sin(g.rotation.y);
      for (const off of cfg.offsets) {
        const slot = marks.current[head.current];
        head.current = (head.current + 1) % MARKS;
        slot.x = x + cs * off;
        slot.z = z - sn * off;
        slot.yaw = g.rotation.y;
        slot.at = t;
      }
    }
    marks.current.forEach((s, i) => {
      const k = Math.max(0, 1 - (t - s.at) / MARK_LIFE);
      e.set(-Math.PI / 2, 0, -s.yaw);
      m.compose(v.set(s.x, 0.04, s.z), q.setFromEuler(e), sc.set(cfg.size[0] * k, cfg.size[1], 1));
      im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
  });
  if (!cfg) return null;
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, MARKS]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial color={cfg.color} transparent opacity={cfg.opacity} depthWrite={false} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}
