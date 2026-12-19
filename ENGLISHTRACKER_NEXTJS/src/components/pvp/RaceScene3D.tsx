'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { vehicleFor, type Vehicle } from '@/lib/pvp/race';
import { terrainAtS, sampleAt, type RaceMap } from '@/lib/pvp/race-map';
import { APPROACH, CRASH_BACK, DRIFT_MS, chaseCamera, racerS } from '@/lib/pvp/race-motion';
import { driftColors } from '@/lib/pvp/race-drift';
import type { PvpRoomPlayer } from '@/lib/pvp/protocol';
import type { RaceView } from '@/lib/pvp/reducer';
import { SEATED_FRAME_MS, paintSeatedHero } from './RaceVehicles';

const ROAD_W = 4.5;
/** Half-width of the painted verge: kept under a hairpin's radius (~13) so a tight bend cannot fold it over itself. */
const GROUND_W = 11;
const COLORS = ['#e5484d', '#2f81f7', '#f0b429', '#3fb950'];
const ROAD = ['#2a2a33', '#bfe3ff', '#ffffff'];
const GROUND = ['#5aa05a', '#1f5fa8', '#8ec5ff'];
const CRASH_FLASH_MS = 1200;

/** A ribbon along the road: `colorAt` paints each pair of vertices, `width` is half the width on either side. */
function ribbon(map: RaceMap, half: number, y: number, colorAt: (s: number) => THREE.Color): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  map.samples.forEach((p, i) => {
    const rx = Math.cos(p.heading);
    const rz = -Math.sin(p.heading);
    const c = colorAt(p.s);
    pos.push(p.x - rx * half, y, p.z - rz * half, p.x + rx * half, y, p.z + rz * half);
    col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    if (i > 0) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function Road({ map }: { map: RaceMap }) {
  const [ground, road, dashes] = useMemo(() => [
    ribbon(map, GROUND_W, -0.06, (s) => new THREE.Color(GROUND[terrainAtS(map, s)])),
    ribbon(map, ROAD_W, 0, (s) => new THREE.Color(ROAD[terrainAtS(map, s)])),
    ribbon(map, 0.12, 0.02, (s) => new THREE.Color(Math.floor(s / 6) % 2 === 0 ? '#ffffff' : ROAD[terrainAtS(map, s)])),
  ], [map]);
  useEffect(() => () => { ground.dispose(); road.dispose(); dashes.dispose(); }, [ground, road, dashes]);
  const mat = <meshStandardMaterial vertexColors side={THREE.DoubleSide} />;
  return (
    <>
      <mesh geometry={ground}>{mat}</mesh>
      <mesh geometry={road}>{mat}</mesh>
      <mesh geometry={dashes}>{mat}</mesh>
    </>
  );
}

/** A pair of posts and a beam where the road changes from one terrain to the next. */
function Gates({ map }: { map: RaceMap }) {
  const gates = useMemo(() => {
    const out: Array<{ x: number; z: number; h: number }> = [];
    map.corners.forEach((c, i) => {
      if (i + 1 < map.corners.length && terrainAtS(map, c.exitS - 1) !== terrainAtS(map, map.corners[i + 1].exitS - 1)) {
        const p = sampleAt(map, c.exitS + 20);
        out.push({ x: p.x, z: p.z, h: p.heading });
      }
    });
    return out;
  }, [map]);
  return (
    <>
      {gates.map((g, i) => (
        <group key={i} position={[g.x, 0, g.z]} rotation={[0, g.h, 0]}>
          <mesh position={[-ROAD_W - 0.5, 2.5, 0]}><boxGeometry args={[0.7, 5, 0.7]} /><meshStandardMaterial color="#f0b429" /></mesh>
          <mesh position={[ROAD_W + 0.5, 2.5, 0]}><boxGeometry args={[0.7, 5, 0.7]} /><meshStandardMaterial color="#f0b429" /></mesh>
          <mesh position={[0, 5, 0]}><boxGeometry args={[ROAD_W * 2 + 1.7, 0.7, 0.7]} /><meshStandardMaterial color="#f0b429" /></mesh>
        </group>
      ))}
    </>
  );
}

function stripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 16;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e5484d'; g.fillRect(i * 16, 0, 16, 16); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function VehicleBody({ vehicle, color }: { vehicle: Vehicle; color: string }) {
  if (vehicle === 'kart') {
    return (
      <group>
        <mesh position={[0, 0.55, 0]}><boxGeometry args={[1.5, 0.5, 2.6]} /><meshStandardMaterial color={color} /></mesh>
        {[[-0.85, 1], [0.85, 1], [-0.85, -1], [0.85, -1]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.35, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.35, 0.35, 0.3, 12]} /><meshStandardMaterial color="#161a26" /></mesh>
        ))}
      </group>
    );
  }
  if (vehicle === 'boat') {
    return (
      <group>
        <mesh position={[0, 0.45, -0.1]}><boxGeometry args={[1.7, 0.7, 2.8]} /><meshStandardMaterial color={color} /></mesh>
        <mesh position={[0, 0.45, 1.7]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.85, 1.2, 4]} /><meshStandardMaterial color={color} /></mesh>
      </group>
    );
  }
  return (
    <group position={[0, 0.9, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.55, 2.4, 4, 10]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, 0, 0.2]}><boxGeometry args={[4.6, 0.12, 1]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, 0.45, -1.5]}><boxGeometry args={[0.12, 0.9, 0.8]} /><meshStandardMaterial color={color} /></mesh>
    </group>
  );
}

/** The hero seated in the vehicle, redrawn at ~24 fps onto a texture and shown as a sprite that faces the camera. */
function HeroSprite({ heroId, vehicle, crashed }: { heroId: string; vehicle: Vehicle; crashed: boolean }) {
  const crashedRef = useRef(crashed);
  crashedRef.current = crashed;
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 192;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { canvas, texture };
  }, []);
  const last = useRef(0);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 1000;
    if (t - last.current < SEATED_FRAME_MS) return;
    last.current = t;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    paintSeatedHero(ctx, heroId, vehicle, t / 1000, crashedRef.current, 'rear');
    texture.needsUpdate = true;
  });
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={[0, 1.9, 0]} scale={[3.4, 2.55, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

const PARTICLES = 14;

interface RacerState { s: number; from: number; cruiseKey: number; crashAt: number; mode: 'cruise' | 'window' }

export interface RaceScene3DProps {
  map: RaceMap;
  players: PvpRoomPlayer[];
  selfId: string;
  race: RaceView;
  /** No shaking for people who asked for less motion. */
  reducedMotion: boolean;
}

function Scene({ map, players, selfId, race, reducedMotion }: RaceScene3DProps) {
  const states = useRef<Record<string, RacerState>>({});
  const groups = useRef<Record<string, THREE.Group | null>>({});
  const bodies = useRef<Record<string, THREE.Group | null>>({});
  const sparks = useRef<Record<string, THREE.Group | null>>({});
  const wall = useRef<THREE.Mesh>(null);
  const floor = useRef<THREE.MeshStandardMaterial>(null);
  const stripes = useMemo(() => stripeTexture(), []);
  const camPos = useRef(new THREE.Vector3(0, 14, -14));
  const [kinds, setKinds] = useState<Record<string, Vehicle>>({});
  const [flash, setFlash] = useState<Record<string, boolean>>({});
  const raceRef = useRef(race);
  raceRef.current = race;

  useFrame(({ camera }, dt) => {
    const r = raceRef.current;
    const now = Date.now();
    const leader = Math.max(0, ...players.map((p) => r.positions[p.studentId] ?? 0));
    const scale = map.length / r.trackLength;
    const behind = (id: string) => (players.length <= 1 ? 0 : Math.min(30, (leader - (r.positions[id] ?? 0)) * scale * 0.4));
    const corner = r.corner >= 0 ? map.corners[Math.min(r.corner, map.corners.length - 1)] : null;
    const open = r.windowOpenedAt !== null && corner !== null;
    const elapsed = open ? now - (r.windowOpenedAt as number) : 0;
    const nextKinds: Record<string, Vehicle> = {};
    const nextFlash: Record<string, boolean> = {};
    let selfSample = sampleAt(map, 0);

    players.forEach((p, i) => {
      const id = p.studentId;
      const st = (states.current[id] ??= { s: 0, from: 0, cruiseKey: -1, crashAt: 0, mode: 'cruise' });
      let answered: number | null = null;
      if (open && corner) {
        const b = r.badges[id];
        answered = b && b.corner === r.corner ? b.elapsedMs : null;
        st.s = racerS({ corner, behindUnits: behind(id), elapsedMs: elapsed, windowMs: r.windowMs, answeredAtMs: answered, crashed: false });
        st.mode = 'window';
      } else if (corner) {
        if (st.cruiseKey !== r.cruiseStartedAt) {
          const lost = r.lastCorner?.results.find((x) => x.playerId === id)?.judgment === 'MISS';
          st.cruiseKey = r.cruiseStartedAt;
          st.crashAt = lost && st.mode === 'window' ? now : 0;
          st.from = st.s - (st.crashAt ? CRASH_BACK : 0);
          st.mode = 'cruise';
        }
        const target = corner.apexS - APPROACH - behind(id);
        const k = Math.max(0, Math.min(1, (now - r.cruiseStartedAt) / Math.max(1, r.cruiseMs)));
        st.s = st.from + (target - st.from) * k;
      }
      const p3 = sampleAt(map, st.s);
      if (id === selfId) selfSample = p3;
      const lane = (i - (players.length - 1) / 2) * 2.2;
      const g = groups.current[id];
      const drifting = answered !== null && elapsed - answered < DRIFT_MS;
      const k = drifting ? (elapsed - (answered as number)) / DRIFT_MS : 0;
      const crashing = st.crashAt > 0 && now - st.crashAt < CRASH_FLASH_MS;
      if (g) {
        g.position.set(p3.x + Math.cos(p3.heading) * lane, 0, p3.z - Math.sin(p3.heading) * lane);
        const yaw = drifting ? (corner?.dir ?? 1) * 0.7 * Math.sin(Math.PI * k) : 0;
        g.rotation.set(0, p3.heading + yaw, 0);
        const body = bodies.current[id];
        if (body) {
          const shake = crashing && !reducedMotion ? Math.sin(now / 25) * 0.12 : 0;
          body.rotation.z = shake;
          body.position.y = crashing ? Math.abs(Math.sin(((now - st.crashAt) / CRASH_FLASH_MS) * Math.PI * 3)) * 0.6 : 0;
        }
        const sp = sparks.current[id];
        if (sp) {
          sp.visible = drifting;
          if (drifting) sp.children.forEach((c, n) => {
            const age = ((now / 500 + n / PARTICLES) % 1);
            c.position.set(((n % 5) - 2) * 0.35 * (1 + age), 0.3 + age * 1.2, -1.4 - age * 2.2);
            c.scale.setScalar(0.25 * (1 - age));
          });
        }
      }
      nextKinds[id] = vehicleFor(terrainAtS(map, st.s));
      nextFlash[id] = crashing;
    });

    setKinds((cur) => (players.every((p) => cur[p.studentId] === nextKinds[p.studentId]) ? cur : nextKinds));
    setFlash((cur) => (players.every((p) => Boolean(cur[p.studentId]) === nextFlash[p.studentId]) ? cur : nextFlash));

    // Far from the road the land takes the colour of the terrain the viewer is on.
    floor.current?.color.lerp(new THREE.Color(GROUND[terrainAtS(map, selfSample.s)]), Math.min(1, dt * 3));
    const cam = chaseCamera(selfSample);
    camPos.current.lerp(new THREE.Vector3(...cam.position), Math.min(1, dt * 4));
    camera.position.copy(camPos.current);
    camera.lookAt(...cam.lookAt);
    if (wall.current) {
      wall.current.visible = open;
      if (open && corner) {
        const w = sampleAt(map, corner.apexS + 2);
        wall.current.position.set(w.x, 1, w.z);
        wall.current.rotation.set(0, w.heading, 0);
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#bfe0ff']} />
      <fog attach="fog" args={['#bfe0ff', 60, 190]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[20, 40, -10]} intensity={1.1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[3000, 3000]} />
        <meshStandardMaterial ref={floor} color={GROUND[0]} />
      </mesh>
      <Road map={map} />
      <Gates map={map} />
      <mesh ref={wall} visible={false}>
        <boxGeometry args={[ROAD_W * 2 + 1, 2, 0.8]} />
        <meshStandardMaterial map={stripes} />
      </mesh>
      {players.map((p, i) => {
        const vehicle = kinds[p.studentId] ?? 'kart';
        const colors = driftColors(p.heroId ?? '');
        return (
          <group key={p.studentId} ref={(g) => { groups.current[p.studentId] = g; }}>
            <group ref={(g) => { bodies.current[p.studentId] = g; }}>
              <VehicleBody vehicle={vehicle} color={flash[p.studentId] ? '#ff2a2a' : COLORS[i % 4]} />
              <HeroSprite heroId={p.heroId ?? ''} vehicle={vehicle} crashed={Boolean(flash[p.studentId]) || Boolean(race.wrong[p.studentId])} />
            </group>
            <group ref={(g) => { sparks.current[p.studentId] = g; }} visible={false}>
              {Array.from({ length: PARTICLES }, (_, n) => (
                <mesh key={n}><sphereGeometry args={[1, 6, 6]} /><meshBasicMaterial color={colors[n % 4]} /></mesh>
              ))}
            </group>
          </group>
        );
      })}
    </>
  );
}

/** The race seen from behind and above: one long road, the vehicles slowing into each corner. */
export default function RaceScene3D(props: RaceScene3DProps) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ fov: 55, near: 0.5, far: 400, position: [0, 14, -14] }} gl={{ antialias: true }} style={{ position: 'absolute', inset: 0 }}>
      <Scene {...props} />
    </Canvas>
  );
}
