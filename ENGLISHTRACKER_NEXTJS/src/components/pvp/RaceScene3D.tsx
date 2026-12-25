'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { danceStyleForSeat, KPOP_NAMES } from '@/lib/hero-3d/dances-3d';
import { vehicleFor, type Vehicle } from '@/lib/pvp/race';
import { terrainAtS, sampleAt, type MapSample, type RaceMap } from '@/lib/pvp/race-map';
import { DODGE, FINISH_RUN, laneMotion } from '@/lib/pvp/race-motion';
import { driftColors } from '@/lib/pvp/race-drift';
import { formForStreak } from '@/lib/pvp/hero-level';
import type { PvpRoomPlayer } from '@/lib/pvp/protocol';
import type { RaceView } from '@/lib/pvp/reducer';
import { addFeel, addStunt, restPose, stuntFor, stuntProgress, type BodyPose } from '@/lib/pvp/race-stunt';
import { RaceRig3D, VehicleWarmup, type RigMotion } from './RaceRig3D';
import { smoothSteer, steerAt } from '@/lib/pvp/race-steer';
import type { StageDef } from '@/lib/pvp/race-stage';
import { buildScenery, trackside } from '@/lib/pvp/race-scenery';
import { sceneBudget } from '@/lib/pvp/race-budget';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';
import { RaceProps3D } from './RaceProps3D';
import { ObstacleModel } from './RaceObstacle3D';
import { Confetti, DriftFx, type DriftState, MysteryBoxes, SpeedLines, Trail, Weather } from './RaceFx3D';
import { isNearMiss } from '@/lib/pvp/race-fx';
import { obstacleFor, type Hit } from '@/lib/pvp/race-obstacles';
import { crossedLine, laneInput } from '@/lib/pvp/race-visual';
import { FinishGate } from './RaceFinish3D';
import { Gates, Road, SkyDome, TrackEvents } from './RaceWorld3D';
import { partsClock } from './race-parts';
import { introAngle, stretchAmount, winAngle } from '@/lib/pvp/race-camera';

const COLORS = ['#e5484d', '#2f81f7', '#f0b429', '#3fb950'];
const CRASH_FLASH_MS = 1200;
/** Chase camera: this far behind and above the hero, looking this far ahead of it. */
const CAM_BACK = 11;
const CAM_HEIGHT = 7;
const CAM_AHEAD = 12;
const FOV = 55;
const NEAR = 6.5;
const TOO_CLOSE_SQ = 8.5 * 8.5;
/** The stages' light values are written for a surface lit from above to show its own colour; three.js divides them by pi. */
const LIGHT = 1.6;
/** How high a plane cruises above the road, and how quickly it climbs after take-off (1/s of the remaining height). */
const FLY_ALT = 4.2;
const CLIMB_RATE = 1.1;

/** Height each vehicle turns about when it rolls or loops, about its own middle. */
const PIVOT = { kart: 0.6, boat: 0.6, plane: 1.3 } as const;
/** A jump of the clock or a respawn is not real speed. */
const MAX_SPEED = 40;
/** Scratch objects for the frame loop, so it allocates nothing. */
const tmpColor = new THREE.Color();
const tmpVec = new THREE.Vector3();
const tmpPivot = new THREE.Vector3();
const pose: BodyPose = restPose();

const selfAt: MapSample = { s: 0, x: 0, z: 0, heading: 0 };
const racerAt: MapSample = { s: 0, x: 0, z: 0, heading: 0 };

/** A rival's name over their head, so everyone can see whom they are chasing. Drawn once, one draw call. */
function NameTag({ name, color }: { name: string; color: string }) {
  const ref = useRef<THREE.Sprite>(null);
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const g = c.getContext('2d')!;
    g.font = '800 34px system-ui, sans-serif';
    const w = Math.min(248, g.measureText(name).width + 44);
    g.fillStyle = 'rgba(8,10,24,.78)';
    g.beginPath();
    // Older Safari has no roundRect: square corners do.
    if (g.roundRect) g.roundRect((256 - w) / 2, 6, w, 52, 26); else g.rect((256 - w) / 2, 6, w, 52);
    g.fill();
    g.strokeStyle = color; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(name, 128, 34, w - 30);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [name, color]);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame(({ camera }) => {
    const s = ref.current;
    if (!s) return;
    // Grows with distance, so a name far down the road can still be read; gone when that far is out of sight.
    const d = camera.position.distanceTo(s.getWorldPosition(tmpVec));
    s.visible = d < 130;
    const k = Math.max(0.8, Math.min(5, d / 15));
    s.scale.set(2.6 * k, 0.65 * k, 1);
  });
  return <sprite ref={ref} position={[0, 4.1, 0]}><spriteMaterial map={texture} transparent depthWrite={false} fog={false} /></sprite>;
}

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

interface RacerState { corner: number; lat: number; hit: Hit; hitCorner: number; steer: number; s: number; ready: boolean; alt: number; yaw: number; speed: number; accel: number; vehicle: Vehicle; over: boolean; crashing: boolean }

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
  /** The race's seed: scenery, obstacles and events are placed from it, the same for every player. */
  seed: number;
  /** Rises by one each time the viewer overtakes somebody. */
  passes?: number;
}

function Scene({ map, players, selfId, race, reducedMotion, stage, seed, passes = 0 }: RaceScene3DProps) {
  const states = useRef<Record<string, RacerState>>({});
  const groups = useRef<Record<string, THREE.Group | null>>({});
  const bodies = useRef<Record<string, THREE.Group | null>>({});
  const shadows = useRef<Record<string, THREE.Mesh | null>>({});
  const links = useRef<Record<string, RacerLink>>({});
  const linkOf = (id: string) => (links.current[id] ??= { motion: { pitch: 0, roll: 0, yaw: 0, wheel: 0, steer: 0 }, drift: { sparks: false, spray: false }, stunting: { current: false } });
  const floor = useRef<THREE.MeshLambertMaterial>(null);
  const floorMesh = useRef<THREE.Mesh>(null);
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
  const scenery = useMemo(() => [...buildScenery(map, stage, seed, budget.maxPerKind, budget.propScale), ...trackside(map, FINISH_RUN)], [map, stage, seed, budget]);
  const viewerS = useRef(0);
  const kick = useRef(0);
  /** The rush of speed on screen: when it began, how strong it is, and what has already been shown. */
  const kickAt = useRef(0);
  const kickPower = useRef(0);
  const lastPass = useRef(passes);
  const passesRef = useRef(passes);
  passesRef.current = passes;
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
    return { c, kind: obstacleFor(stage.id, terrainAtS(map, corner.apexS), c, seed, stage.look).kind, x: w.x + Math.cos(w.heading) * out, z: w.z - Math.sin(w.heading) * out, h: w.heading };
  }), [shownCorners, map, stage, seed]);

  useFrame(({ camera }, dt) => {
    const r = raceRef.current;
    const now = Date.now();
    if (!reducedMotion) partsClock.value = (partsClock.value + dt) % 3600;
    let crossed = 0;
    let selfDone = false;
    let selfTerrain: 0 | 1 | 2 = 0;
    let kindsMoved = false, danceMoved = false, flashMoved = false, cornersMoved = false;
    sampleAt(map, 0, selfAt);

    for (let i = 0; i < players.length; i++) {
      const id = players[i].studentId;
      const st = (states.current[id] ??= { corner: -1, lat: 0, hit: 'bump', hitCorner: -1, steer: 0, s: 0, ready: false, alt: 0, yaw: 0, speed: 0, accel: 0, vehicle: 'kart', over: false, crashing: false });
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
        const facing = lane.mode === 'window' || lane.corner < map.corners.length ? idx : -1;
        if (st.corner !== facing) { st.corner = facing; cornersMoved = true; }
        const m = laneMotion(map, laneInput(lane, now));
        // The motion is continuous by itself; this only takes the edge off network jitter in when a message lands.
        st.s = st.ready ? st.s + (m.s - st.s) * Math.min(1, dt * 12) : m.s;
        st.ready = true;
        drift = m.drift;
        crashAt = lane.crashAt;
        st.lat += (m.lat - st.lat) * Math.min(1, dt * 6);
        if (st.hitCorner !== idx) {
          st.hitCorner = idx;
          st.hit = obstacleFor(stage.id, terrainAtS(map, map.corners[idx].apexS), idx, seed, stage.look).hit;
        }
      } else {
        st.lat += (0 - st.lat) * Math.min(1, dt * 6);
      }
      st.steer = smoothSteer(st.steer, steerAt(map, st.s), dt * 1000);
      steerRef(id).current = st.steer;
      const terrain = terrainAtS(map, st.s);
      const vehicle = vehicleFor(terrain);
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
      const p3 = sampleAt(map, st.s, racerAt);
      if (id === selfId) { sampleAt(map, st.s, selfAt); selfTerrain = terrain; }
      // Take-off: on the plane stretch the hero climbs away from the road, nose up, then levels out at cruising height.
      const over = Boolean(lane && crossedLine(map, lane, now));
      const wantAlt = terrain === 2 && !(r.racers[id] && r.racers[id].corner >= map.corners.length) ? FLY_ALT : 0;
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
        // A rival between the camera and the viewer's hero would only be a cut-open shape over the picture.
        g.visible = id === selfId || camera.position.distanceToSquared(g.position) > TOO_CLOSE_SQ;
        // The nose swings out as the bend is entered and back as it is left; eased so it never snaps.
        const wantYaw = drifting ? dir * 0.7 * Math.sin(Math.PI * drift) : 0;
        st.yaw += (wantYaw - st.yaw) * Math.min(1, dt * 9);
        g.rotation.set(0, p3.heading + st.yaw, 0);
        const body = bodies.current[id];
        if (body) {
          // A miss plays out by what was hit; for people who asked for less motion the red flash alone remains.
          const k = crashing ? (now - crashAt) / CRASH_FLASH_MS : 0;
          const move = crashing && !reducedMotion;
          const hit = st.hit;
          pose.pitch = pitch;
          pose.roll = move ? Math.sin(now / 25) * (hit === 'zap' ? 0.22 : 0.12) : 0;
          pose.yaw = move && hit === 'spin' ? (1 - (1 - k) * (1 - k)) * Math.PI * 2 : 0;
          pose.ahead = 0;
          pose.lift = 0;
          if (move) {
            if (hit === 'sink' || hit === 'zap') pose.lift = -0.5 * Math.sin(Math.PI * k);
            else if (hit === 'bounce') {
              // Thrown high and right over backwards, landing the way it left.
              pose.lift = 3.2 * Math.sin(Math.PI * k);
              pose.pitch += Math.PI * 2 * k * k * (3 - 2 * k);
            } else if (hit === 'bite') {
              pose.pitch += Math.sin(now / 55) * 0.3 * (1 - k);
              pose.lift = 0.35 * Math.sin(Math.PI * k);
            } else pose.lift = Math.abs(Math.sin(k * Math.PI * 3)) * 0.6;
          }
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
        // Whatever scatters does so in a shower of bits.
        link.drift.sparks = drifting || (crashing && !reducedMotion && st.hit === 'scatter');
        // Smoke and spray need the road or the water: none in the air.
        const down = stuntK < 0 || stuntK > 0.92;
        link.drift.spray = !reducedMotion && down && (vehicle === 'kart' ? drifting : vehicle === 'boat' && st.speed > 3);
      }
      if (over) { crossed++; if (id === selfId) selfDone = true; }
      if (kinds[id] !== vehicle) kindsMoved = true;
      if ((dancing[id] !== undefined) !== over) danceMoved = true;
      if (Boolean(flash[id]) !== crashing) flashMoved = true;
      st.vehicle = vehicle;
      st.over = over;
      st.crashing = crashing;
    }

    // React only hears of it when something changed; an ordinary frame makes no new objects here.
    if (selfDone !== selfCrossed) setSelfCrossed(selfDone);
    if (crossed !== crossings) setCrossings(crossed);
    if (kindsMoved) setKinds(Object.fromEntries(players.map((p) => [p.studentId, states.current[p.studentId].vehicle])));
    if (danceMoved) setDancing(Object.fromEntries(players.flatMap((p, i) => (states.current[p.studentId].over ? [[p.studentId, i]] : []))));
    if (flashMoved) setFlash(Object.fromEntries(players.map((p) => [p.studentId, states.current[p.studentId].crashing])));

    // Far from the road the land takes the colour of the terrain the viewer is on.
    floor.current?.color.lerp(tmpColor.set(stage.ground[selfTerrain]), Math.min(1, dt * 3));
    viewerS.current = selfAt.s;
    // The camera rides behind the viewer's hero: it follows the hero's own position and a smoothed heading,
    // so a hairpin swings it round gently instead of whipping it, and the road ahead (obstacles) stays in view.
    const me = groups.current[selfId];
    const hx = me ? me.position.x : selfAt.x;
    const hz = me ? me.position.z : selfAt.z;
    let dh = selfAt.heading - camHeading.current.v;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    camHeading.current.v = camHeading.current.init ? camHeading.current.v + dh * Math.min(1, dt * 4.5) : selfAt.heading;
    camHeading.current.init = true;
    if (floorMesh.current) { floorMesh.current.position.x = selfAt.x; floorMesh.current.position.z = selfAt.z; }
    const myLane = r.racers[selfId];
    const selfAlt = states.current[selfId]?.alt ?? 0;
    // Three moments when the camera leaves its place: it swings round the hero as the race opens, drops low for the
    // run to the line, and goes round to watch the dance with the gate behind it. None while a word is open, and none for less motion.
    const intro = reducedMotion ? 0 : introAngle(myLane, now);
    const stretch = reducedMotion ? 0 : stretchAmount(map.corners.length, myLane, now);
    const show = selfDone && !reducedMotion ? winAngle(now - myLane.since - myLane.cruiseMs) : 0;
    const ch = camHeading.current.v;
    const away = ch + intro + show;
    const back = CAM_BACK + Math.min(1, intro) * 2 - 2.5 * stretch;
    const fx = Math.sin(ch);
    const fz = Math.cos(ch);
    const want = tmpVec.set(hx - Math.sin(away) * back, CAM_HEIGHT - 2.4 * stretch + selfAlt * 0.75, hz - Math.cos(away) * back);
    if (intro > 0) camPos.current.copy(want); else camPos.current.lerp(want, Math.min(1, dt * 7));
    camera.position.copy(camPos.current);
    const ahead = CAM_AHEAD * (1 - Math.min(1, intro) * 0.9) * Math.max(0, 1 - Math.abs(show));
    camera.lookAt(hx + fx * ahead, 1.4 + selfAlt * 0.6, hz + fz * ahead);
    // A right word typed at the last moment, or a rival overtaken: the view widens and streaks rush past, then it settles.
    const mine = r.badges[selfId];
    if (mine && mine.seq !== lastSeq.current) {
      lastSeq.current = mine.seq;
      if (isNearMiss(mine.elapsedMs, r.windowMs)) { kickAt.current = now; kickPower.current = 1; }
    }
    if (passesRef.current !== lastPass.current) {
      lastPass.current = passesRef.current;
      kickAt.current = now;
      kickPower.current = 0.8;
    }
    const kt = kickAt.current ? (now - kickAt.current) / 900 : 1;
    const burst = !reducedMotion && kt < 1 ? kickPower.current * Math.sin(Math.PI * kt) : 0;
    kick.current = Math.max(burst, selfDone ? 0 : 0.7 * stretch);
    const fov = FOV + 13 * burst + 9 * stretch;
    const cam3 = camera as THREE.PerspectiveCamera;
    // Nothing the viewer needs is this close. An arch or gate the camera passes over is cut away before it can hide the hero.
    const near = NEAR - 2.7 * stretch;
    if (Math.abs(cam3.fov - fov) > 0.01 || cam3.near !== near) { cam3.fov = fov; cam3.near = near; cam3.updateProjectionMatrix(); }
    sky.current?.position.copy(camera.position);
    if (cornersMoved) {
      const now3 = players.map((p) => states.current[p.studentId].corner).filter((c) => c >= 0);
      const next = Array.from(new Set(now3)).sort((x, y) => x - y);
      const key = next.join(',');
      if (key !== shownKey.current) { shownKey.current = key; setShownCorners(next); }
    }
  });

  return (
    <>
      <color attach="background" args={[stage.sky[1]]} />
      <fog attach="fog" args={[stage.fog, 60, 190]} />
      <SkyDome ref={sky} stage={stage} />
      <ambientLight intensity={stage.light.ambient * LIGHT} />
      <directionalLight position={[20, 40, -10]} intensity={(stage.night ? 0.8 : 1.15) * LIGHT} color={stage.light.sun} />
      <mesh ref={floorMesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} frustumCulled={false}>
        <planeGeometry args={[900, 900]} />
        <meshLambertMaterial ref={floor} color={stage.ground[0]} />
      </mesh>
      <Road map={map} stage={stage} viewerRef={viewerS} />
      <RaceProps3D placements={scenery} viewerRef={viewerS} />
      <MysteryBoxes map={map} race={race} selfId={selfId} />
      {budget.weather && !reducedMotion && <Weather stage={stage} />}
      {!reducedMotion && <SpeedLines kick={kick} />}
      <Confetti on={(Boolean(race.ranking) || selfCrossed) && !reducedMotion} />
      <ShaderWarmup />
      <Gates map={map} stage={stage} />
      {!reducedMotion && <TrackEvents map={map} stage={stage} seed={seed} viewerRef={viewerS} corner={race.racers[selfId]?.corner ?? -1} />}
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
              <RaceRig3D motion={linkOf(p.studentId).motion} vehicle={vehicle} color={COLORS[i % 4]} flash={Boolean(flash[p.studentId])} heroId={p.heroId ?? ''}
                dance={dancing[p.studentId] !== undefined ? danceStyleForSeat((dancing[p.studentId] * 5) % KPOP_NAMES.length) : null} steerRef={steerRef(p.studentId)} crashed={Boolean(flash[p.studentId]) || Boolean(race.wrong[p.studentId])} self={p.studentId === selfId} form={formForStreak(race.streaks[p.studentId] ?? 0)} calm={reducedMotion} />
            </group>
            <mesh ref={(m) => { shadows.current[p.studentId] = m; }} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
              <circleGeometry args={[1, 18]} /><meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
            </mesh>
            {p.studentId !== selfId && <NameTag name={p.name} color={COLORS[i % 4]} />}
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
    <Canvas flat dpr={[1, Math.max(dprMax, low ? 1.5 : 2)]} camera={{ fov: FOV, near: NEAR, far: 400, position: [0, 14, -14] }} gl={{ antialias: !low, powerPreference: 'high-performance' }} style={{ position: 'absolute', inset: 0 }}>
      <Scene {...props} />
    </Canvas>
  );
}

// The track screen re-renders several times a second for its clocks; the 3D scene only needs to when its own inputs change.
export default memo(RaceScene3D);
