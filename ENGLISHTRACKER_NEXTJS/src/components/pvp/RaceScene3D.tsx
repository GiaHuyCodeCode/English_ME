'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { forwardRef, memo, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { danceStyleForSeat, KPOP_NAMES } from '@/lib/hero-3d/dances-3d';
import { vehicleFor, type Vehicle } from '@/lib/pvp/race';
import { terrainAtS, sampleAt, type RaceMap } from '@/lib/pvp/race-map';
import { DODGE, chaseCamera, laneMotion } from '@/lib/pvp/race-motion';
import { driftColors } from '@/lib/pvp/race-drift';
import { formForStreak } from '@/lib/pvp/hero-level';
import type { PvpRoomPlayer } from '@/lib/pvp/protocol';
import type { RaceView } from '@/lib/pvp/reducer';
import { addFeel, addStunt, restPose, stuntFor, stuntProgress, type BodyPose } from '@/lib/pvp/race-stunt';
import { RaceRig3D, VehicleWarmup, type RigMotion } from './RaceRig3D';
import { smoothSteer, steerAt } from '@/lib/pvp/race-steer';
import type { StageDef } from '@/lib/pvp/race-stage';
import { buildScenery } from '@/lib/pvp/race-scenery';
import { sceneBudget } from '@/lib/pvp/race-budget';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';
import { RaceProps3D } from './RaceProps3D';
import { ObstacleModel } from './RaceObstacle3D';
import { Confetti, DriftFx, type DriftState, MysteryBoxes, SpeedLines, Trail, Weather } from './RaceFx3D';
import { isNearMiss } from '@/lib/pvp/race-fx';
import { obstacleFor, type Hit } from '@/lib/pvp/race-obstacles';
import { crossedLine } from '@/lib/pvp/race-visual';
import { FinishGate } from './RaceFinish3D';

const ROAD_W = 4.5;
/** Half-width of the painted verge: kept under a hairpin's radius (~13) so a tight bend cannot fold it over itself. */
// Narrower than the tightest bend radius (~8 m): a wider verge folds over itself on the inside of a hairpin, and the folded triangles flickered.
const GROUND_W = 6.5;
const COLORS = ['#e5484d', '#2f81f7', '#f0b429', '#3fb950'];
const CRASH_FLASH_MS = 1200;
/** Chase camera: this far behind and above the hero, looking this far ahead of it. */
const CAM_BACK = 11;
const CAM_HEIGHT = 8;
const CAM_AHEAD = 9;
/** How high a plane cruises above the road, and how quickly it climbs after take-off (1/s of the remaining height). */
const FLY_ALT = 4.2;
const CLIMB_RATE = 1.1;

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

/** Road kept drawn behind and ahead of the viewer; the rest of the track is not drawn, so stretches that run close together cannot flicker against each other. */
const ROAD_BEHIND = 30;
const ROAD_AHEAD = 170;

function Road({ map, stage, viewerRef }: { map: RaceMap; stage: StageDef; viewerRef: { current: number } }) {
  const [ground, road, dashes] = useMemo(() => [
    ribbon(map, GROUND_W, -0.3, (s) => new THREE.Color(stage.ground[terrainAtS(map, s)])),
    ribbon(map, ROAD_W, 0, (s) => new THREE.Color(stage.road[terrainAtS(map, s)])),
    ribbon(map, 0.12, 0.08, (s) => new THREE.Color(Math.floor(s / 6) % 2 === 0 ? '#ffffff' : stage.road[terrainAtS(map, s)])),
  ], [map, stage]);
  useEffect(() => () => { ground.dispose(); road.dispose(); dashes.dispose(); }, [ground, road, dashes]);
  const shownFrom = useRef(-1);
  useFrame(() => {
    const step = map.samples[1].s - map.samples[0].s;
    const last = map.samples.length - 1;
    const from = Math.max(0, Math.floor((viewerRef.current - ROAD_BEHIND) / step));
    const to = Math.min(last, Math.ceil((viewerRef.current + ROAD_AHEAD) / step));
    const key = from * 100000 + to;
    if (key === shownFrom.current) return;
    shownFrom.current = key;
    // Each sample is a pair of vertices and each gap between samples is 6 indices.
    for (const g of [ground, road, dashes]) g.setDrawRange(from * 6, Math.max(0, to - from) * 6);
  });
  // Layers a hair apart in height and pushed apart again in depth, so they never flicker against each other.
  const layer = (n: number) => <meshStandardMaterial vertexColors side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-n} polygonOffsetUnits={-n} />;
  return (
    <>
      <mesh geometry={ground} frustumCulled={false}>{layer(1)}</mesh>
      <mesh geometry={road} frustumCulled={false}>{layer(2)}</mesh>
      <mesh geometry={dashes} frustumCulled={false}>{layer(4)}</mesh>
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

/** Height each vehicle turns about when it rolls or loops, about its own middle. */
const PIVOT = { kart: 0.6, boat: 0.6, plane: 1.3 } as const;
/** A jump of the clock or a respawn is not real speed. */
const MAX_SPEED = 40;
/** Scratch objects for the frame loop, so it allocates nothing. */
const tmpColor = new THREE.Color();
const tmpVec = new THREE.Vector3();
const tmpPivot = new THREE.Vector3();
const pose: BodyPose = restPose();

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

/** One obstacle of each look (flat solid, bright bolt, see-through wall): enough to cover every obstacle's shader. */
const WARM_OBSTACLES = ['stormCloud', 'auroraWall'] as const;

/**
 * Builds every shader before the race needs it. A shader compiled when an obstacle, a level-up or a take-off first
 * appears stalls Safari for a frame or several; these hidden copies also keep the shaders from being thrown away when
 * the last real one leaves the road.
 */
function ShaderWarmup() {
  const { gl, scene, camera } = useThree();
  useEffect(() => { gl.compile(scene, camera); }, [gl, scene, camera]);
  return (
    <group visible={false}>
      {WARM_OBSTACLES.map((k) => <ObstacleModel key={k} kind={k} />)}
      <VehicleWarmup />
    </group>
  );
}

interface RacerState { lat: number; hit: Hit; hitCorner: number; steer: number; s: number; ready: boolean; alt: number; yaw: number; speed: number; accel: number }

/** What the frame loop hands to one racer's own components; written in place so racing never re-renders them. */
interface RacerLink { motion: RigMotion; drift: DriftState; stunting: { current: boolean } }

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
  const shadows = useRef<Record<string, THREE.Mesh | null>>({});
  const links = useRef<Record<string, RacerLink>>({});
  const linkOf = (id: string) => (links.current[id] ??= { motion: { pitch: 0, roll: 0, yaw: 0, wheel: 0, steer: 0 }, drift: { sparks: false, spray: false }, stunting: { current: false } });
  const floor = useRef<THREE.MeshStandardMaterial>(null);
  const camPos = useRef(new THREE.Vector3(0, 14, -14));
  const camHeading = useRef({ v: 0, init: false });
  const [kinds, setKinds] = useState<Record<string, Vehicle>>({});
  // Racers that have crossed the line: they step out and dance (value = which dance) while the others finish.
  const [dancing, setDancing] = useState<Record<string, number>>({});
  const [crossings, setCrossings] = useState(0);
  const [selfCrossed, setSelfCrossed] = useState(false);
  const [flash, setFlash] = useState<Record<string, boolean>>({});
  const steerRefs = useRef<Record<string, { current: number }>>({});
  const steerRef = (id: string) => (steerRefs.current[id] ??= { current: 0 });
  const budget = useMemo(() => sceneBudget(touchFirstNow() ? 'low' : 'high'), []);
  const scenery = useMemo(() => buildScenery(map, stage, seed, budget.maxPerKind, budget.propScale), [map, stage, seed, budget]);
  const viewerS = useRef(0);
  const kick = useRef(0);
  const kickAt = useRef(0);
  const lastSeq = useRef(0);
  const sky = useRef<THREE.Mesh>(null);
  const raceRef = useRef(race);
  raceRef.current = race;
  // The obstacles of the corners any racer is at, so a rival hitting theirs is seen to hit something.
  const [shownCorners, setShownCorners] = useState<number[]>([]);
  const shownKey = useRef('');
  const obstacles = useMemo(() => shownCorners.map((c) => {
    const corner = map.corners[c];
    const w = sampleAt(map, corner.apexS + 2);
    const out = -DODGE * corner.dir;
    return { c, kind: obstacleFor(stage.id, terrainAtS(map, corner.apexS), c, seed).kind, x: w.x + Math.cos(w.heading) * out, z: w.z - Math.sin(w.heading) * out, h: w.heading };
  }), [shownCorners, map, stage.id, seed]);

  useFrame(({ camera }, dt) => {
    const r = raceRef.current;
    const now = Date.now();
    const nextKinds: Record<string, Vehicle> = {};
    const nextFlash: Record<string, boolean> = {};
    const nextDance: Record<string, number> = {};
    let crossed = 0;
    let selfDone = false;
    let selfSample = sampleAt(map, 0);
    const cornersNow: number[] = [];

    players.forEach((p, i) => {
      const id = p.studentId;
      const st = (states.current[id] ??= { lat: 0, hit: 'bump', hitCorner: -1, steer: 0, s: 0, ready: false, alt: 0, yaw: 0, speed: 0, accel: 0 });
      const link = linkOf(id);
      const sBefore = st.s;
      const wasReady = st.ready;
      const lane = r.racers[id];
      let drift = -1;
      let crashAt = 0;
      let cornerOf = 0;
      if (lane) {
        const idx = Math.min(lane.corner, map.corners.length - 1);
        cornerOf = idx;
        if (lane.mode === 'window' || lane.corner < map.corners.length) cornersNow.push(idx);
        const m = laneMotion(map, {
          corner: lane.corner, mode: lane.mode, elapsedMs: now - lane.since, cruiseMs: lane.cruiseMs, windowMs: lane.windowMs,
          answeredAtMs: lane.answeredAtMs, entry: lane.entry, crashed: lane.crashAt > 0,
        });
        // The motion is continuous by itself; this only takes the edge off network jitter in when a message lands.
        st.s = st.ready ? st.s + (m.s - st.s) * Math.min(1, dt * 12) : m.s;
        st.ready = true;
        drift = m.drift;
        crashAt = lane.crashAt;
        st.lat += (m.lat - st.lat) * Math.min(1, dt * 6);
        if (st.hitCorner !== idx) {
          st.hitCorner = idx;
          st.hit = obstacleFor(stage.id, terrainAtS(map, map.corners[idx].apexS), idx, seed).hit;
        }
      } else {
        st.lat += (0 - st.lat) * Math.min(1, dt * 6);
      }
      st.steer = smoothSteer(st.steer, steerAt(map, st.s), dt * 1000);
      steerRef(id).current = st.steer;
      const vehicle = vehicleFor(terrainAtS(map, st.s));
      const moved = wasReady ? st.s - sBefore : 0;
      const speed = Math.max(0, Math.min(MAX_SPEED, moved / Math.max(dt, 1e-3)));
      const speedWas = st.speed;
      st.speed += (speed - st.speed) * Math.min(1, dt * 6);
      st.accel += ((st.speed - speedWas) / Math.max(dt, 1e-3) - st.accel) * Math.min(1, dt * 5);
      link.motion.steer = st.steer;
      if (!reducedMotion) link.motion.wheel = (link.motion.wheel + moved / 0.35) % (Math.PI * 2);
      // Three or more right words in a row: the vehicle shows off during the drift that follows.
      const stunt = lane && lane.mode === 'window' && lane.answeredAtMs !== null && !reducedMotion ? stuntFor(vehicle, r.runs?.[id] ?? 0) : null;
      const stuntK = stunt && lane ? stuntProgress(now - lane.since - (lane.answeredAtMs ?? 0)) : -1;
      link.stunting.current = stuntK >= 0;
      const p3 = sampleAt(map, st.s);
      if (id === selfId) selfSample = p3;
      // Take-off: on the plane stretch the hero climbs away from the road, nose up, then levels out at cruising height.
      const wantAlt = terrainAtS(map, st.s) === 2 && !(r.racers[id] && r.racers[id].corner >= map.corners.length) ? FLY_ALT : 0;
      const climb = (wantAlt - st.alt) * Math.min(1, dt * CLIMB_RATE);
      st.alt = reducedMotion ? wantAlt : st.alt + climb;
      const pitch = reducedMotion ? 0 : Math.max(-0.12, Math.min(0.5, climb / Math.max(dt, 1e-3) * 0.22));
      const dir = map.corners[cornerOf]?.dir ?? 1;
      const lanePos = (i - (players.length - 1) / 2) * 2.2 + st.lat * dir;
      const g = groups.current[id];
      const drifting = drift >= 0;
      const crashing = crashAt > 0 && now - crashAt < CRASH_FLASH_MS;
      if (g) {
        g.position.set(p3.x + Math.cos(p3.heading) * lanePos, st.alt, p3.z - Math.sin(p3.heading) * lanePos);
        // The nose swings out as the bend is entered and back as it is left; eased so it never snaps.
        const wantYaw = drifting ? dir * 0.7 * Math.sin(Math.PI * drift) : 0;
        st.yaw += (wantYaw - st.yaw) * Math.min(1, dt * 9);
        g.rotation.set(0, p3.heading + st.yaw, 0);
        const body = bodies.current[id];
        if (body) {
          // A miss plays out by what was hit; for people who asked for less motion the red flash alone remains.
          const k = crashing ? (now - crashAt) / CRASH_FLASH_MS : 0;
          const move = crashing && !reducedMotion;
          pose.pitch = pitch;
          pose.roll = move ? Math.sin(now / 25) * 0.12 : 0;
          pose.yaw = move && st.hit === 'spin' ? (1 - (1 - k) * (1 - k)) * Math.PI * 2 : 0;
          pose.ahead = 0;
          pose.lift = !move ? 0 : st.hit === 'sink' || st.hit === 'zap' ? -0.5 * Math.sin(Math.PI * k) : Math.abs(Math.sin(k * Math.PI * 3)) * 0.6;
          const over = Boolean(lane && crossedLine(map, lane, now));
          if (!reducedMotion && !crashing && !over) addFeel(pose, vehicle, st.s, st.speed, st.accel, (now % 3_600_000) / 1000 + i);
          if (stunt && stuntK >= 0) addStunt(pose, stunt, stuntK);
          body.rotation.set(-pose.pitch, pose.yaw, pose.roll);
          // Turn about the vehicle's middle, not the road under it.
          const h = PIVOT[vehicle];
          tmpPivot.set(0, h, 0).applyEuler(body.rotation);
          body.position.set(-tmpPivot.x, h - tmpPivot.y + pose.lift, pose.ahead - tmpPivot.z);
          link.motion.pitch = pose.pitch;
          link.motion.roll = pose.roll;
          link.motion.yaw = pose.yaw;
          const shadow = shadows.current[id];
          if (shadow) {
            const high = st.alt + pose.lift;
            shadow.visible = high > 0.4 && !over;
            shadow.position.y = 0.1 - st.alt;
            shadow.scale.setScalar(Math.max(0.5, 1.15 - high * 0.1));
          }
        }
        link.drift.sparks = drifting;
        // Smoke and spray need the road or the water: none in the air.
        const down = stuntK < 0 || stuntK > 0.92;
        link.drift.spray = !reducedMotion && down && (vehicle === 'kart' ? drifting : vehicle === 'boat' && st.speed > 3);
      }
      if (lane && crossedLine(map, lane, now)) { nextDance[id] = i; crossed++; if (id === selfId) selfDone = true; }
      nextKinds[id] = vehicleFor(terrainAtS(map, st.s));
      nextFlash[id] = crashing;
    });

    setSelfCrossed((cur) => (cur === selfDone ? cur : selfDone));
    setCrossings((cur) => (cur === crossed ? cur : crossed));
    setKinds((cur) => (players.every((p) => cur[p.studentId] === nextKinds[p.studentId]) ? cur : nextKinds));
    setDancing((cur) => (players.every((p) => cur[p.studentId] === nextDance[p.studentId]) ? cur : nextDance));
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
    const selfAlt = states.current[selfId]?.alt ?? 0;
    const want = tmpVec.set(hx - fx * CAM_BACK, CAM_HEIGHT + selfAlt * 0.75, hz - fz * CAM_BACK);
    camPos.current.lerp(want, Math.min(1, dt * 7));
    camera.position.copy(camPos.current);
    camera.lookAt(hx + fx * CAM_AHEAD, 1 + selfAlt * 0.6, hz + fz * CAM_AHEAD);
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
    const key = Array.from(new Set(cornersNow)).sort((a, b) => a - b).join(',');
    if (key !== shownKey.current) {
      shownKey.current = key;
      setShownCorners(key ? key.split(',').map(Number) : []);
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
      <Road map={map} stage={stage} viewerRef={viewerS} />
      <RaceProps3D placements={scenery} viewerRef={viewerS} />
      <MysteryBoxes map={map} race={race} selfId={selfId} />
      {budget.weather && !reducedMotion && <Weather stage={stage} />}
      {!reducedMotion && <SpeedLines kick={kick} />}
      <Confetti on={(Boolean(race.ranking) || selfCrossed) && !reducedMotion} />
      <ShaderWarmup />
      <Gates map={map} />
      <FinishGate map={map} crossings={crossings} reducedMotion={reducedMotion} />
      {obstacles.map((o) => (
        // It stands on the outer half of the road at the apex; the dodge goes to the inner half.
        <group key={`${o.c}${o.kind}`} position={[o.x, 0, o.z]} rotation={[0, o.h, 0]}><ObstacleModel kind={o.kind} /></group>
      ))}
      {players.map((p) => (
        <Trail key={`trail${p.studentId}`} target={{ get current() { return groups.current[p.studentId] ?? null; } }} body={{ get current() { return bodies.current[p.studentId] ?? null; } }} stunting={linkOf(p.studentId).stunting} vehicle={kinds[p.studentId] ?? 'kart'} />
      ))}
      {players.map((p, i) => {
        const vehicle = kinds[p.studentId] ?? 'kart';
        const colors = driftColors(p.heroId ?? '');
        return (
          <group key={p.studentId} ref={(g) => { groups.current[p.studentId] = g; }}>
            <group ref={(g) => { bodies.current[p.studentId] = g; }}>
              <RaceRig3D motion={linkOf(p.studentId).motion} vehicle={vehicle} color={flash[p.studentId] ? '#ff2a2a' : COLORS[i % 4]} heroId={p.heroId ?? ''}
                dance={dancing[p.studentId] !== undefined ? danceStyleForSeat((dancing[p.studentId] * 5) % KPOP_NAMES.length) : null} steerRef={steerRef(p.studentId)} crashed={Boolean(flash[p.studentId]) || Boolean(race.wrong[p.studentId])} self={p.studentId === selfId} form={formForStreak(race.streaks[p.studentId] ?? 0)} calm={reducedMotion} />
            </group>
            <mesh ref={(m) => { shadows.current[p.studentId] = m; }} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
              <circleGeometry args={[1, 18]} /><meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
            </mesh>
            <DriftFx state={linkOf(p.studentId).drift} colors={colors} vehicle={vehicle} puffs={budget.puffs} />
          </group>
        );
      })}
    </>
  );
}

/** The race seen from behind and above: one long road, the vehicles slowing into each corner. */
function RaceScene3D(props: RaceScene3DProps) {
  const low = touchFirstNow();
  const dprMax = sceneBudget(low ? 'low' : 'high').dpr;
  return (
    // Phones keep the sharper pixel ratio; the 3D view is only repainted when its own inputs change.
    <Canvas dpr={[1, Math.max(dprMax, low ? 1.5 : 2)]} camera={{ fov: 55, near: 2, far: 400, position: [0, 14, -14] }} gl={{ antialias: !low, powerPreference: 'high-performance' }} style={{ position: 'absolute', inset: 0 }}>
      <Scene {...props} />
    </Canvas>
  );
}

// The track screen re-renders several times a second for its clocks; the 3D scene only needs to when its own inputs change.
export default memo(RaceScene3D);
