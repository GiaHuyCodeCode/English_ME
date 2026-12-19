'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { vehicleFor, type Vehicle } from '@/lib/pvp/race';
import { terrainAtS, sampleAt, type RaceMap } from '@/lib/pvp/race-map';
import { APPROACH, CRASH_BACK, DRIFT_MS, chaseCamera, racerS } from '@/lib/pvp/race-motion';
import { driftColors } from '@/lib/pvp/race-drift';
import type { PvpRoomPlayer } from '@/lib/pvp/protocol';
import type { RaceView } from '@/lib/pvp/reducer';
import { RaceRig3D } from './RaceRig3D';
import { smoothSteer, steerAt } from '@/lib/pvp/race-steer';
import type { StageDef } from '@/lib/pvp/race-stage';
import { buildScenery } from '@/lib/pvp/race-scenery';
import { sceneBudget } from '@/lib/pvp/race-budget';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';
import { RaceProps3D } from './RaceProps3D';

const ROAD_W = 4.5;
/** Half-width of the painted verge: kept under a hairpin's radius (~13) so a tight bend cannot fold it over itself. */
const GROUND_W = 11;
const COLORS = ['#e5484d', '#2f81f7', '#f0b429', '#3fb950'];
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

function Road({ map, stage }: { map: RaceMap; stage: StageDef }) {
  const [ground, road, dashes] = useMemo(() => [
    ribbon(map, GROUND_W, -0.06, (s) => new THREE.Color(stage.ground[terrainAtS(map, s)])),
    ribbon(map, ROAD_W, 0, (s) => new THREE.Color(stage.road[terrainAtS(map, s)])),
    ribbon(map, 0.12, 0.02, (s) => new THREE.Color(Math.floor(s / 6) % 2 === 0 ? '#ffffff' : stage.road[terrainAtS(map, s)])),
  ], [map, stage]);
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

const PARTICLES = 14;

/** A gradient dome from horizon to zenith that follows the camera, so the sky never moves relative to the viewer. */
const SkyDome = forwardRef<THREE.Mesh, { top: string; horizon: string }>(function SkyDome({ top, horizon }, ref) {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(320, 16, 10);
    const a = new THREE.Color(horizon);
    const b = new THREE.Color(top);
    const col: number[] = [];
    const pos = g.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const k = Math.max(0, Math.min(1, pos.getY(i) / 320));
      const c = a.clone().lerp(b, Math.sqrt(k));
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  }, [top, horizon]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh ref={ref} geometry={geo} renderOrder={-1}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
});

interface RacerState { steer: number; s: number; from: number; cruiseKey: number; crashAt: number; mode: 'cruise' | 'window' }

export interface RaceScene3DProps {
  map: RaceMap;
  players: PvpRoomPlayer[];
  selfId: string;
  race: RaceView;
  /** No shaking for people who asked for less motion. */
  reducedMotion: boolean;
  stage: StageDef;
  /** The room's seed: the scenery is placed from it, the same for every player. */
  seed: number;
}

function Scene({ map, players, selfId, race, reducedMotion, stage, seed }: RaceScene3DProps) {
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
  const steerRefs = useRef<Record<string, { current: number }>>({});
  const steerRef = (id: string) => (steerRefs.current[id] ??= { current: 0 });
  const budget = useMemo(() => sceneBudget(touchFirstNow() ? 'low' : 'high'), []);
  const scenery = useMemo(() => buildScenery(map, stage, seed, budget.maxPerKind, budget.propScale), [map, stage, seed, budget]);
  const viewerS = useRef(0);
  const sky = useRef<THREE.Mesh>(null);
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
      const st = (states.current[id] ??= { steer: 0, s: 0, from: 0, cruiseKey: -1, crashAt: 0, mode: 'cruise' });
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
      st.steer = smoothSteer(st.steer, steerAt(map, st.s), dt * 1000);
      steerRef(id).current = st.steer;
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
    floor.current?.color.lerp(new THREE.Color(stage.ground[terrainAtS(map, selfSample.s)]), Math.min(1, dt * 3));
    viewerS.current = selfSample.s;
    const cam = chaseCamera(selfSample);
    camPos.current.lerp(new THREE.Vector3(...cam.position), Math.min(1, dt * 4));
    camera.position.copy(camPos.current);
    camera.lookAt(...cam.lookAt);
    sky.current?.position.copy(camera.position);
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
      <color attach="background" args={[stage.sky[1]]} />
      <fog attach="fog" args={[stage.fog, 60, 190]} />
      <SkyDome ref={sky} top={stage.sky[0]} horizon={stage.sky[1]} />
      <ambientLight intensity={stage.light.ambient} />
      <directionalLight position={[20, 40, -10]} intensity={stage.night ? 0.7 : 1.1} color={stage.light.sun} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[3000, 3000]} />
        <meshStandardMaterial ref={floor} color={stage.ground[0]} />
      </mesh>
      <Road map={map} stage={stage} />
      <RaceProps3D placements={scenery} viewerRef={viewerS} />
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
              <RaceRig3D vehicle={vehicle} color={flash[p.studentId] ? '#ff2a2a' : COLORS[i % 4]} heroId={p.heroId ?? ''}
                steerRef={steerRef(p.studentId)} crashed={Boolean(flash[p.studentId]) || Boolean(race.wrong[p.studentId])} />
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
  const dprMax = sceneBudget(touchFirstNow() ? 'low' : 'high').dpr;
  return (
    <Canvas dpr={[1, dprMax]} camera={{ fov: 55, near: 0.5, far: 400, position: [0, 14, -14] }} gl={{ antialias: true }} style={{ position: 'absolute', inset: 0 }}>
      <Scene {...props} />
    </Canvas>
  );
}
