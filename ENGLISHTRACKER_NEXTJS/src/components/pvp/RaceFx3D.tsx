'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { sampleAt, type RaceMap } from '@/lib/pvp/race-map';
import { DODGE } from '@/lib/pvp/race-motion';
import type { StageDef } from '@/lib/pvp/race-stage';
import type { RaceView } from '@/lib/pvp/reducer';
import { buildParts, solidMat } from './race-parts';

const WEATHER = {
  dust: { color: '#fff1d6', size: 0.16, opacity: 0.7, fall: -0.15, drift: 0.8, count: 90 },
  mist: { color: '#ffffff', size: 1.4, opacity: 0.18, fall: 0, drift: 1.2, count: 60 },
  snow: { color: '#ffffff', size: 0.2, opacity: 0.9, fall: -2.4, drift: 0.6, count: 140 },
  // Festival sparks and valley glitter rise, leaves tumble down sideways, fireflies wander.
  embers: { color: '#ffb35c', size: 0.26, opacity: 0.9, fall: 0.9, drift: 0.9, count: 90 },
  sparkle: { color: '#d8f6ff', size: 0.24, opacity: 0.9, fall: -0.5, drift: 0.5, count: 120 },
  leaves: { color: '#ff9a3c', size: 0.42, opacity: 0.95, fall: -1.5, drift: 2.6, count: 90 },
  fireflies: { color: '#d6ff7a', size: 0.36, opacity: 0.95, fall: 0.12, drift: 1.6, count: 90 },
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

let boxGeo: THREE.BufferGeometry | null = null;
const boxGeometry = () => (boxGeo ??= buildParts([
  { g: 'box', c: '#f0b429', p: [0, 0, 0], s: [1.2, 1.2, 1.2], lit: 0.35 },
  { g: 'box', c: '#ff5c7a', p: [0, 0, 0], s: [0.3, 1.24, 1.24], lit: 0.4 }, { g: 'box', c: '#ff5c7a', p: [0, 0, 0], s: [1.24, 1.24, 0.3], lit: 0.4 },
  { g: 'box', c: '#ffd9e0', p: [-0.22, 0.76, 0], s: [0.5, 0.2, 0.3], r: [0, 0, -0.4], lit: 0.5 }, { g: 'box', c: '#ffd9e0', p: [0.22, 0.76, 0], s: [0.5, 0.2, 0.3], r: [0, 0, 0.4], lit: 0.5 },
]).solid!);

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
      const mine = race.racers[selfId]?.corner ?? 0;
      // Only the next one or two are near enough to be seen.
      g.visible = sp.i >= mine && sp.i <= mine + 2;
      g.rotation.y = clock.elapsedTime * 1.6;
      g.position.y = 1.3 + Math.sin(clock.elapsedTime * 2 + n) * 0.2;
    });
  });
  return (
    <>
      {spots.map((sp, n) => (
        <group key={sp.i} position={[sp.x, 1.3, sp.z]} ref={(el) => { refs.current[n] = el; }}>
          <mesh geometry={boxGeometry()} material={solidMat} dispose={null} />
        </group>
      ))}
    </>
  );
}

const LINES = 22;
const _l = new THREE.Matrix4();
/** Thin streaks that rush past the camera at an exciting moment. `kick` is 0..1, 0 hidden. One draw call. */
export function SpeedLines({ kick }: { kick: { current: number } }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useEffect(() => { if (mesh.current) mesh.current.visible = false; }, []);
  useFrame(({ camera, clock }) => {
    const im = mesh.current;
    if (!im) return;
    im.visible = kick.current > 0.01;
    if (!im.visible) return;
    im.position.copy(camera.position);
    im.quaternion.copy(camera.quaternion);
    if (mat.current) mat.current.opacity = 0.5 * kick.current;
    for (let i = 0; i < LINES; i++) {
      const a = (i / LINES) * Math.PI * 2 + (i % 3) * 0.2;
      const r = 3.2 + (i % 5) * 0.9;
      // They start far ahead and come at the viewer, over and over.
      const z = -26 + ((clock.elapsedTime * 34 + i * 7.3) % 24);
      im.setMatrixAt(i, _l.makeScale(0.035, 0.035, 3).setPosition(Math.cos(a) * r, Math.sin(a) * r * 0.6, z));
    }
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, LINES]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial ref={mat} color="#ffffff" transparent depthWrite={false} fog={false} />
    </instancedMesh>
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
/** Where each kind of vehicle leaves its marks: sideways offsets, size and colour. A plane leaves smoke from its wing tips, only during a stunt. */
const TRAIL = {
  kart: { offsets: [-0.75, 0.75], size: [0.28, 1.1] as [number, number], color: '#15151a', opacity: 0.55 },
  boat: { offsets: [-0.45, 0.45], size: [0.5, 1.6] as [number, number], color: '#ffffff', opacity: 0.5 },
  plane: { offsets: [-2.2, 2.2], size: [0.34, 0.34] as [number, number], color: '#ffffff', opacity: 0.7 },
} as const;
const SMOKE_EVERY_S = 0.045;
const SMOKE_LIFE = 0.75;

/**
 * Tyre marks behind a kart, wake behind a boat: flat strips dropped as the vehicle moves, shrinking away over a few
 * seconds. One instanced mesh per racer, a fixed ring of slots, nothing allocated while racing.
 */
export function Trail({ target, body, stunting, vehicle }: { target: { current: THREE.Group | null }; body: { current: THREE.Group | null }; stunting: { current: boolean }; vehicle: 'kart' | 'boat' | 'plane' }) {
  const cfg = TRAIL[vehicle];
  const plane = vehicle === 'plane';
  const mesh = useRef<THREE.InstancedMesh>(null);
  const marks = useRef(Array.from({ length: MARKS }, () => ({ x: 0, y: 0, z: 0, yaw: 0, at: -1e9, flat: true })));
  const head = useRef(0);
  const last = useRef<{ x: number; z: number } | null>(null);
  /** When the newest mark was dropped: once they have all faded the trail costs nothing. */
  const lastDrop = useRef(-1e9);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock, camera }) => {
    const im = mesh.current;
    const g = target.current;
    if (!im || !g) return;
    const t = clock.elapsedTime;
    if (plane) {
      const b = body.current;
      if (b && stunting.current && t - lastDrop.current >= SMOKE_EVERY_S) {
        lastDrop.current = t;
        for (const off of cfg.offsets) {
          const slot = marks.current[head.current];
          head.current = (head.current + 1) % MARKS;
          b.localToWorld(v.set(off, 0.9, 0));
          slot.x = v.x; slot.y = v.y; slot.z = v.z; slot.at = t; slot.flat = false;
        }
      }
      last.current = null;
    }
    const { x, z } = g.position;
    const l = last.current;
    const moved = l ? Math.hypot(x - l.x, z - l.z) : 0;
    if (plane) { /* smoke was dropped above */ } else if (!l || moved > 6) last.current = { x, z };
    else if (moved >= MARK_EVERY) {
      last.current = { x, z };
      lastDrop.current = t;
      const cs = Math.cos(g.rotation.y);
      const sn = Math.sin(g.rotation.y);
      for (const off of cfg.offsets) {
        const slot = marks.current[head.current];
        head.current = (head.current + 1) % MARKS;
        slot.x = x + cs * off;
        slot.z = z - sn * off;
        slot.y = 0.04;
        slot.yaw = g.rotation.y;
        slot.at = t;
        slot.flat = true;
      }
    }
    im.visible = t - lastDrop.current < MARK_LIFE;
    if (!im.visible) return;
    marks.current.forEach((s, i) => {
      const k = Math.max(0, 1 - (t - s.at) / (s.flat ? MARK_LIFE : SMOKE_LIFE));
      if (s.flat) q.setFromEuler(e.set(-Math.PI / 2, 0, -s.yaw)); else q.copy(camera.quaternion);
      // Marks lie on the road and narrow away; smoke faces the camera and shrinks to nothing.
      m.compose(v.set(s.x, s.y, s.z), q, sc.set(cfg.size[0] * k, s.flat ? cfg.size[1] : cfg.size[1] * k, 1));
      im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, MARKS]} frustumCulled={false}>
      {plane ? <circleGeometry args={[0.6, 10]} /> : <planeGeometry args={[1, 1]} />}
      <meshBasicMaterial color={cfg.color} transparent opacity={cfg.opacity} depthWrite={false} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

const SPARKS = 14;
const _m = new THREE.Matrix4();

/** One racer's drift effects, told each frame whether to show. */
export interface DriftState { sparks: boolean; spray: boolean }

/**
 * The sparks thrown out of a drift, plus tyre smoke behind a kart or spray behind a boat. Each is one instanced mesh,
 * so a racer's whole effect is at most two draw calls, and none while it is hidden.
 */
export function DriftFx({ state, colors, vehicle, puffs }: { state: DriftState; colors: string[]; vehicle: 'kart' | 'boat' | 'plane'; puffs: number }) {
  const sparks = useRef<THREE.InstancedMesh>(null);
  const spray = useRef<THREE.InstancedMesh>(null);
  const palette = colors.join();
  useEffect(() => {
    const im = sparks.current;
    if (!im) return;
    const c = new THREE.Color();
    const list = palette.split(',');
    for (let n = 0; n < SPARKS; n++) im.setColorAt(n, c.set(list[n % list.length]));
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [palette]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const a = sparks.current;
    if (a) {
      a.visible = state.sparks;
      if (a.visible) {
        for (let n = 0; n < SPARKS; n++) {
          const age = (t * 2 + n / SPARKS) % 1;
          const r = 0.25 * (1 - age);
          a.setMatrixAt(n, _m.makeScale(r, r, r).setPosition(((n % 5) - 2) * 0.35 * (1 + age), 0.3 + age * 1.2, -1.4 - age * 2.2));
        }
        a.instanceMatrix.needsUpdate = true;
      }
    }
    const b = spray.current;
    if (b) {
      b.visible = state.spray;
      if (b.visible) {
        const boat = vehicle === 'boat';
        for (let n = 0; n < puffs; n++) {
          const age = (t * (boat ? 1.8 : 1.3) + n / puffs) % 1;
          const side = n % 2 ? 1 : -1;
          // Smoke swells as it rises, spray arcs up and falls back; both shrink away at the end.
          const r = Math.sin(Math.PI * Math.min(1, age * 0.9 + 0.1)) * (boat ? 0.2 : 0.42);
          const y = boat ? 0.2 + 3.2 * age * (1 - age) : 0.2 + age * 0.9;
          b.setMatrixAt(n, _m.makeScale(r, r, r).setPosition(side * ((boat ? 0.8 : 0.75) + age * (boat ? 1.5 : 0.6)), y, -1.2 - age * 2.6));
        }
        b.instanceMatrix.needsUpdate = true;
      }
    }
  });
  return (
    <>
      <instancedMesh ref={sparks} args={[undefined, undefined, SPARKS]} frustumCulled={false} visible={false}>
        <sphereGeometry args={[1, 6, 6]} /><meshBasicMaterial />
      </instancedMesh>
      <instancedMesh ref={spray} args={[undefined, undefined, puffs]} frustumCulled={false} visible={false}>
        <sphereGeometry args={[1, 7, 5]} /><meshBasicMaterial color={vehicle === 'boat' ? '#ffffff' : '#e8e6ea'} transparent opacity={vehicle === 'boat' ? 0.8 : 0.45} depthWrite={false} />
      </instancedMesh>
    </>
  );
}
