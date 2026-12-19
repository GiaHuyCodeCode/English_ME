'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { forwardRef, memo, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { vehicleFor, type Vehicle } from '@/lib/pvp/race';
import { terrainAtS, sampleAt, type RaceMap } from '@/lib/pvp/race-map';
import { APPROACH, CRASH_BACK, DODGE, DRIFT_MS, lateralAt, racerS } from '@/lib/pvp/race-motion';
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
import { ObstacleModel } from './RaceObstacle3D';
import { Confetti, MysteryBoxes, SpeedLines, Trail, Weather } from './RaceFx3D';
import { isNearMiss } from '@/lib/pvp/race-fx';
import { obstacleFor, type Hit } from '@/lib/pvp/race-obstacles';

const ROAD_W = 4.5;
/** Half-width of the painted verge: kept under a hairpin's radius (~13) so a tight bend cannot fold it over itself. */
const GROUND_W = 11;
const COLORS = ['#e5484d', '#2f81f7', '#f0b429', '#3fb950'];
const CRASH_FLASH_MS = 1200;
/** Chase camera: this far behind and above the hero, looking this far ahead of it. */
const CAM_BACK = 11;
const CAM_HEIGHT = 8;
const CAM_AHEAD = 9;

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
    ribbon(map, GROUND_W, -0.3, (s) => new THREE.Color(stage.ground[terrainAtS(map, s)])),
    ribbon(map, ROAD_W, 0, (s) => new THREE.Color(stage.road[terrainAtS(map, s)])),
    ribbon(map, 0.12, 0.08, (s) => new THREE.Color(Math.floor(s / 6) % 2 === 0 ? '#ffffff' : stage.road[terrainAtS(map, s)])),
  ], [map, stage]);
  useEffect(() => () => { ground.dispose(); road.dispose(); dashes.dispose(); }, [ground, road, dashes]);
  // Layers a hair apart in height and pushed apart again in depth, so they never flicker against each other.
  const layer = (n: number) => <meshStandardMaterial vertexColors side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-n} polygonOffsetUnits={-n} />;
  return (
    <>
      <mesh geometry={ground}>{layer(1)}</mesh>
      <mesh geometry={road}>{layer(2)}</mesh>
      <mesh geometry={dashes}>{layer(4)}</mesh>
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

const PARTICLES = 14;
/** Scratch objects for the frame loop, so it allocates nothing. */
const tmpColor = new THREE.Color();
const tmpVec = new THREE.Vector3();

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

interface RacerState { lat: number; hit: Hit; steer: number; s: number; from: number; cruiseKey: number; crashAt: number; mode: 'cruise' | 'window' }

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
  const obstacle = useRef<THREE.Group>(null);
  const floor = useRef<THREE.MeshStandardMaterial>(null);
  const camPos = useRef(new THREE.Vector3(0, 14, -14));
  const camHeading = useRef({ v: 0, init: false });
  const [kinds, setKinds] = useState<Record<string, Vehicle>>({});
  const [flash, setFlash] = useState<Record<string, boolean>>({});
  const steerRefs = useRef<Record<string, { current: number }>>({});
  const steerRef = (id: string) => (steerRefs.current[id] ??= { current: 0 });
  const budget = useMemo(() => sceneBudget(touchFirstNow() ? 'low' : 'high'), []);
  const scenery = useMemo(() => buildScenery(map, stage, seed, budget.maxPerKind, budget.propScale), [map, stage, seed, budget]);
  const viewerS = useRef(0);
  const kick = useRef(0);
  const kickAt = useRef(0);
  const lastSeq = useRef(0);
  const shown = race.corner >= 0 ? Math.min(race.corner, map.corners.length - 1) : -1;
  const obstacleKind = shown >= 0 ? obstacleFor(stage.id, terrainAtS(map, map.corners[shown].apexS), shown, seed).kind : null;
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
      const st = (states.current[id] ??= { lat: 0, hit: 'bump', steer: 0, s: 0, from: 0, cruiseKey: -1, crashAt: 0, mode: 'cruise' });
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
          const prev = Math.max(0, r.corner - 1);
          st.hit = obstacleFor(stage.id, terrainAtS(map, map.corners[prev].apexS), prev, seed).hit;
          st.from = st.s - (st.crashAt ? CRASH_BACK : 0);
          st.mode = 'cruise';
        }
        const target = corner.apexS - APPROACH - behind(id);
        const k = Math.max(0, Math.min(1, (now - r.cruiseStartedAt) / Math.max(1, r.cruiseMs)));
        st.s = st.from + (target - st.from) * k;
      }
      const target = open && corner ? lateralAt({ corner, behindUnits: behind(id), elapsedMs: elapsed, windowMs: r.windowMs, answeredAtMs: answered, crashed: false }) : 0;
      st.lat += (target - st.lat) * Math.min(1, dt * 6);
      st.steer = smoothSteer(st.steer, steerAt(map, st.s), dt * 1000);
      steerRef(id).current = st.steer;
      const p3 = sampleAt(map, st.s);
      if (id === selfId) selfSample = p3;
      const lane = (i - (players.length - 1) / 2) * 2.2 + st.lat * (corner?.dir ?? 1);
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
          // A miss plays out by what was hit; for people who asked for less motion the red flash alone remains.
          const k = crashing ? (now - st.crashAt) / CRASH_FLASH_MS : 0;
          const move = crashing && !reducedMotion;
          body.rotation.z = move ? Math.sin(now / 25) * 0.12 : 0;
          body.rotation.y = move && st.hit === 'spin' ? (1 - (1 - k) * (1 - k)) * Math.PI * 2 : 0;
          body.position.y = !move ? 0 : st.hit === 'sink' || st.hit === 'zap' ? -0.5 * Math.sin(Math.PI * k) : Math.abs(Math.sin(k * Math.PI * 3)) * 0.6;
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
    floor.current?.color.lerp(tmpColor.set(stage.ground[terrainAtS(map, selfSample.s)]), Math.min(1, dt * 3));
    viewerS.current = selfSample.s;
    // The camera rides behind the viewer's hero: it follows the hero's own position and a smoothed heading,
    // so a hairpin swings it round gently instead of whipping it, and the road ahead (obstacles) stays in view.
    const me = groups.current[selfId];
    const hx = me ? me.position.x : selfSample.x;
    const hz = me ? me.position.z : selfSample.z;
    let dh = selfSample.heading - camHeading.current.v;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    camHeading.current.v = camHeading.current.init ? camHeading.current.v + dh * Math.min(1, dt * 4.5) : selfSample.heading;
    camHeading.current.init = true;
    const ch = camHeading.current.v;
    const fx = Math.sin(ch);
    const fz = Math.cos(ch);
    const want = tmpVec.set(hx - fx * CAM_BACK, CAM_HEIGHT, hz - fz * CAM_BACK);
    camPos.current.lerp(want, Math.min(1, dt * 7));
    camera.position.copy(camPos.current);
    camera.lookAt(hx + fx * CAM_AHEAD, 1, hz + fz * CAM_AHEAD);
    // A right word typed at the last moment: the view widens and streaks rush past, then it settles.
    const mine = r.badges[selfId];
    if (mine && mine.seq !== lastSeq.current) {
      lastSeq.current = mine.seq;
      if (isNearMiss(mine.elapsedMs, r.windowMs)) kickAt.current = now;
    }
    const kt = kickAt.current ? (now - kickAt.current) / 900 : 1;
    kick.current = !reducedMotion && kt < 1 ? Math.sin(Math.PI * kt) : 0;
    const fov = 55 + 13 * kick.current;
    const cam3 = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam3.fov - fov) > 0.01) { cam3.fov = fov; cam3.updateProjectionMatrix(); }
    sky.current?.position.copy(camera.position);
    if (obstacle.current) {
      obstacle.current.visible = corner !== null;
      if (corner) {
        // It stands on the outer half of the road at the apex; the dodge goes to the inner half.
        const w = sampleAt(map, corner.apexS + 2);
        const out = -DODGE * corner.dir;
        obstacle.current.position.set(w.x + Math.cos(w.heading) * out, 0, w.z - Math.sin(w.heading) * out);
        obstacle.current.rotation.set(0, w.heading, 0);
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, 0]}>
        <planeGeometry args={[3000, 3000]} />
        <meshStandardMaterial ref={floor} color={stage.ground[0]} />
      </mesh>
      <Road map={map} stage={stage} />
      <RaceProps3D placements={scenery} viewerRef={viewerS} />
      <MysteryBoxes map={map} race={race} />
      {budget.weather && !reducedMotion && <Weather stage={stage} />}
      {!reducedMotion && <SpeedLines kick={kick} />}
      <Confetti on={Boolean(race.ranking) && !reducedMotion} />
      <Gates map={map} />
      <group ref={obstacle} visible={false}>
        {obstacleKind && <ObstacleModel key={`${race.corner}${obstacleKind}`} kind={obstacleKind} />}
      </group>
      {players.map((p) => (
        <Trail key={`trail${p.studentId}`} target={{ get current() { return groups.current[p.studentId] ?? null; } }} vehicle={kinds[p.studentId] ?? 'kart'} />
      ))}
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
function RaceScene3D(props: RaceScene3DProps) {
  const dprMax = sceneBudget(touchFirstNow() ? 'low' : 'high').dpr;
  return (
    <Canvas dpr={[1, Math.max(dprMax, touchFirstNow() ? 1.5 : 2)]} camera={{ fov: 55, near: 2, far: 400, position: [0, 14, -14] }} gl={{ antialias: !touchFirstNow(), powerPreference: 'high-performance' }} style={{ position: 'absolute', inset: 0 }}>
      <Scene {...props} />
    </Canvas>
  );
}

// The page around the track re-renders several times a second; the scene only needs to follow its own props.
export default memo(RaceScene3D);
