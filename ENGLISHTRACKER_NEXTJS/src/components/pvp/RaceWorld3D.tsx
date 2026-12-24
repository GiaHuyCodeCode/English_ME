'use client';

import { useFrame } from '@react-three/fiber';
import { forwardRef, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { EVENT_AT, EVENT_COUNT, eventFor, eventPose, eventProgress, type EventPose } from '@/lib/pvp/race-events';
import { sampleAt, terrainAtS, type RaceMap } from '@/lib/pvp/race-map';
import type { StageDef } from '@/lib/pvp/race-stage';
import { EVENT_MODELS } from './race-catalog';
import { buildParts, glassMat, MeshWriter, solidMat, type Part } from './race-parts';

export const ROAD_W = 4.5;
const KERB_W = 0.42;
/** Half-width of the painted verge: under the tightest bend's radius (~8 m), or it would fold over itself on the inside of a hairpin. */
const VERGE_W = 6.5;
const DASH_W = 0.13;
/** Road kept drawn behind and ahead of the viewer; the rest of the track is not drawn, so stretches that run close together cannot flicker against each other. */
const ROAD_BEHIND = 30;
const ROAD_AHEAD = 170;
/** Gold kerbs mark the final stretch from this far before the last bend. */
const FINAL_BEFORE = 34;

const GOLD = new THREE.Color('#ffc93c');
const WHITE = new THREE.Color('#ffffff');

/**
 * The whole road as one mesh: verge, striped kerbs, tarmac (or water, or cloud), dashed line, and arrows painted on
 * the approach to every bend. The strips sit side by side instead of on top of each other, so nothing can flicker, and
 * each stretch between two samples keeps its own vertices, so the stripes have clean edges.
 */
function buildRoad(map: RaceMap, stage: StageDef): { geometry: THREE.BufferGeometry; starts: Uint32Array } {
  const w = new MeshWriter();
  const starts = new Uint32Array(map.samples.length);
  const road = stage.road.map((c) => new THREE.Color(c));
  const verge = stage.ground.map((c) => new THREE.Color(c));
  const kerb = stage.kerb.map((c) => new THREE.Color(c));
  const tint = new THREE.Color();
  const last = map.corners[map.corners.length - 1];
  let next = 0;
  for (let i = 0; i + 1 < map.samples.length; i++) {
    starts[i] = w.indices;
    const a = map.samples[i];
    const b = map.samples[i + 1];
    const t = terrainAtS(map, a.s);
    const ax = Math.cos(a.heading), az = -Math.sin(a.heading), bx = Math.cos(b.heading), bz = -Math.sin(b.heading);
    const strip = (from: number, to: number, yFrom: number, yTo: number, c: THREE.Color, lit = 0) => {
      const p = w.vertex(a.x + ax * from, yFrom, a.z + az * from, c, lit);
      const q = w.vertex(b.x + bx * from, yFrom, b.z + bz * from, c, lit);
      const r = w.vertex(b.x + bx * to, yTo, b.z + bz * to, c, lit);
      const s = w.vertex(a.x + ax * to, yTo, a.z + az * to, c, lit);
      w.quad(p, q, r, s);
    };
    const final = a.s >= last.entryS - FINAL_BEFORE;
    const stripe = Math.floor(i / 2) % 2;
    const edge = final ? (stripe ? GOLD : WHITE) : kerb[stripe];
    const lit = final ? Math.max(0.5, stage.neon) : stage.neon;
    const edgeW = ROAD_W + KERB_W;
    strip(-VERGE_W, -edgeW, -0.06, 0, verge[t]);
    strip(-edgeW, -ROAD_W, 0, 0.05, edge, lit);
    // The surface itself in two shades, a wide band at a time: speed is easier to see over it.
    tint.copy(road[t]).multiplyScalar(Math.floor(i / 5) % 2 ? 1 : 0.93);
    strip(-ROAD_W, -DASH_W, 0, 0, tint);
    strip(-DASH_W, DASH_W, 0, 0, Math.floor(i / 3) % 2 ? tint : t === 0 ? WHITE : kerb[1], Math.floor(i / 3) % 2 ? 0 : Math.max(0.3, stage.neon));
    strip(DASH_W, ROAD_W, 0, 0, tint);
    strip(ROAD_W, edgeW, 0.05, 0, edge, lit);
    strip(edgeW, VERGE_W, 0, -0.06, verge[t]);
    while (next < map.corners.length && map.corners[next].entryS < a.s) next++;
    // Three arrows on the ground before a bend, bent the way it turns.
    const c = map.corners[next];
    if (c) for (const before of [26, 20, 14]) if (a.s <= c.entryS - before && b.s > c.entryS - before) {
      const fx = Math.sin(a.heading), fz = Math.cos(a.heading);
      const at = (x: number, z: number) => w.vertex(a.x + ax * x + fx * z, 0.035, a.z + az * x + fz * z, c.kind === 's-bend' ? WHITE : GOLD, 0.55);
      const d = c.dir;
      for (const side of [-1, 1]) {
        const x = side * 2.25;
        const tip = at(x + d * 0.95, 1), low = at(x - d * 0.35, 0), low2 = at(x - d * 0.95, 0), mid = at(x + d * 0.35, 1), high = at(x - d * 0.35, 2), high2 = at(x - d * 0.95, 2);
        if (d === 1) { w.quad(low2, mid, tip, low); w.quad(mid, high2, high, tip); } else { w.quad(low, tip, mid, low2); w.quad(tip, high, high2, mid); }
      }
    }
  }
  starts[map.samples.length - 1] = w.indices;
  return { geometry: w.build(), starts };
}

export function Road({ map, stage, viewerRef }: { map: RaceMap; stage: StageDef; viewerRef: { current: number } }) {
  const { geometry, starts } = useMemo(() => buildRoad(map, stage), [map, stage]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const shown = useRef(-1);
  useEffect(() => { shown.current = -1; }, [geometry]);
  useFrame(() => {
    const step = map.samples[1].s - map.samples[0].s;
    const last = map.samples.length - 1;
    const from = Math.min(last, Math.max(0, Math.floor((viewerRef.current - ROAD_BEHIND) / step)));
    if (from === shown.current) return;
    shown.current = from;
    const to = Math.min(last, Math.ceil((viewerRef.current + ROAD_AHEAD) / step));
    geometry.setDrawRange(starts[from], starts[to] - starts[from]);
  });
  return <mesh geometry={geometry} material={solidMat} frustumCulled={false} dispose={null} />;
}

const GATE_TONE = ['#f0b429', '#3fb9f0', '#ffffff'] as const;

/** The start arch and a gate wherever the road changes from one terrain to the next, all in one mesh. */
export function Gates({ map, stage }: { map: RaceMap; stage: StageDef }) {
  const { gates, start } = useMemo(() => {
    const parts: Part[] = [];
    const gate = (s: number, tone: string, second: string) => {
      const c = sampleAt(map, s);
      const cos = Math.cos(c.heading), sin = Math.sin(c.heading);
      const add = (g: Part['g'], color: string, x: number, y: number, size: Part['s'], lit = 0) =>
        parts.push({ g, c: color, p: [c.x + cos * x, y, c.z - sin * x], s: size, r: [0, c.heading, 0], lit });
      for (const side of [-1, 1]) {
        add('box', '#2a3044', side * 5.6, 3, [0.9, 6, 0.9]);
        for (const y of [1, 2.4, 3.8]) add('box', y === 2.4 ? second : tone, side * 5.6, y, [1, 0.5, 1], 0.7);
        add('pyr', tone, side * 5.6, 6.6, [1.4, 1.2, 1.4], 0.6);
      }
      add('box', '#2a3044', 0, 5.6, [12, 0.9, 0.6]);
      for (let i = 0; i < 8; i++) add('box', i % 2 ? tone : second, -4.55 + i * 1.3, 5.6, [1.1, 0.5, 0.7], 0.8);
    };
    map.corners.forEach((c, i) => {
      if (i + 1 >= map.corners.length) return;
      const to = terrainAtS(map, map.corners[i + 1].exitS - 1);
      if (terrainAtS(map, c.exitS - 1) !== to) gate(c.exitS + 20, GATE_TONE[to], stage.kerb[0]);
    });
    gate(START_AT, '#e5484d', '#ffffff');
    return { gates: buildParts(parts).solid!, start: sampleAt(map, START_AT) };
  }, [map, stage]);
  const sign = useMemo(() => signTexture('XUẤT PHÁT', '#e5484d', '#ffffff'), []);
  useEffect(() => () => gates.dispose(), [gates]);
  useEffect(() => () => sign.dispose(), [sign]);
  return (
    <>
      <mesh geometry={gates} material={solidMat} frustumCulled={false} dispose={null} />
      <mesh position={[start.x - Math.sin(start.heading) * 0.4, 7.1, start.z - Math.cos(start.heading) * 0.4]} rotation={[0, start.heading + Math.PI, 0]}>
        <planeGeometry args={[6.4, 1.6]} /><meshBasicMaterial map={sign} />
      </mesh>
    </>
  );
}
/** Where the start arch stands: in front of the racers as the race opens. */
const START_AT = 14;

export function signTexture(text: string, from: string, ink: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = from; g.fillRect(0, 0, 512, 128);
  g.fillStyle = ink;
  for (let i = 0; i < 32; i++) { g.fillRect(i * 16, i % 2 ? 0 : 8, 16, 8); g.fillRect(i * 16, i % 2 ? 120 : 112, 16, 8); }
  g.font = '900 70px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 68, 480);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const SKY_R = 300;
const rad = (d: number) => (d * Math.PI) / 180;

/** Heights (degrees above the horizon) of a skyline row all the way round: `n` points, the same every time. */
function skyline(shape: StageDef['backdrop']['shape'], n: number, row: number): number[] {
  const wave = (i: number, f: number, p: number) => Math.sin((i / n) * Math.PI * 2 * f + p);
  return Array.from({ length: n }, (_, i) => {
    const jag = ((i * 7919 + row * 104729) % 97) / 97;
    if (shape === 'city') return 1.4 + jag * (row ? 3.4 : 5.4);
    if (shape === 'crystals') return i % 2 ? 0.8 : 2.4 + jag * (row ? 4 : 7);
    if (shape === 'peaks') return 1.6 + (row ? 1.6 : 3.4) + 1.7 * wave(i, 9, row) + 2.1 * (jag - 0.5) * (i % 2 ? 1 : -1);
    const h = 2 + 1.5 * wave(i, 5 + row * 2, row * 2) + 0.9 * wave(i, 11, row);
    return shape === 'islands' ? Math.max(0.3, h - (row ? 0.4 : 1.6)) : h + (row ? 0.2 : 1.6);
  });
}

/**
 * The sky and all that stands on the horizon as one mesh that follows the camera: a gradient, stars, northern lights,
 * sun or moon, and two rows of skyline, drawn back to front in that order. It is one draw call whatever the look.
 */
export const SkyDome = forwardRef<THREE.Mesh, { stage: StageDef }>(function SkyDome({ stage }, ref) {
  const geo = useMemo(() => {
    const w = new MeshWriter();
    const { backdrop } = stage;
    const at = (az: number, el: number, c: THREE.Color, alpha = 1) => {
      const e = rad(el), a = rad(az);
      return w.vertex(Math.sin(a) * Math.cos(e) * SKY_R, Math.sin(e) * SKY_R, Math.cos(a) * Math.cos(e) * SKY_R, c, 0, alpha);
    };
    const top = new THREE.Color(stage.sky[0]);
    const horizon = new THREE.Color(stage.sky[1]);
    const fog = new THREE.Color(stage.fog);
    // Most of what a chase camera sees of the sky is its lowest 15 degrees, so that is where the colours change.
    const bands: Array<[number, THREE.Color]> = [[-8, fog], [0, fog], [3, horizon.clone().lerp(fog, 0.35)], [9, horizon.clone().lerp(top, 0.3)], [20, horizon.clone().lerp(top, 0.75)], [45, top], [90, top]];
    const N = 24;
    for (let b = 0; b + 1 < bands.length; b++) for (let i = 0; i < N; i++) {
      const [e0, c0] = bands[b], [e1, c1] = bands[b + 1];
      const l = (i / N) * 360, r = ((i + 1) / N) * 360;
      w.quad(at(l, e0, c0), at(r, e0, c0), at(r, e1, c1), at(l, e1, c1));
    }
    for (let i = 0; i < (backdrop.stars ?? 0); i++) {
      const az = (i * 137.508) % 360, el = 3 + ((i * 53) % 97) / 97 * 34, size = 0.1 + (i % 4) * 0.045;
      w.quad(at(az - size, el, WHITE), at(az, el - size, WHITE), at(az + size, el, WHITE), at(az, el + size, WHITE));
    }
    if (backdrop.aurora) backdrop.aurora.forEach((tone, k) => {
      const c = new THREE.Color(tone);
      for (let i = 0; i < 60; i++) {
        // Whole waves only, so the ends meet.
        const wave = (j: number) => 8 + k * 4 + 2.4 * Math.sin((j / 60) * Math.PI * 6 + k * 2) + 1.2 * Math.sin((j / 60) * Math.PI * 18);
        const l = i * 6, r = l + 6;
        w.quad(at(l, wave(i), c, 0.5), at(r, wave(i + 1), c, 0.5), at(r, wave(i + 1) + 7, c, 0), at(l, wave(i) + 7, c, 0));
      }
    });
    if (backdrop.disc) {
      const { az, el, size, color } = backdrop.disc;
      const c = new THREE.Color(color);
      for (const [r, inner, outer] of [[size * 2.6, 0.35, 0], [size, 1, 1]]) for (let i = 0; i < 22; i++) {
        const a0 = (i / 22) * Math.PI * 2, a1 = ((i + 1) / 22) * Math.PI * 2;
        w.triangle(at(az, el, c, inner), at(az + Math.cos(a0) * r, el + Math.sin(a0) * r, c, outer), at(az + Math.cos(a1) * r, el + Math.sin(a1) * r, c, outer));
      }
    }
    for (const row of [0, 1]) {
      const n = backdrop.shape === 'city' ? 90 : 120;
      const h = skyline(backdrop.shape, n, row);
      const c = new THREE.Color(backdrop.tones[row]);
      const foot = c.clone().lerp(fog, 0.8);
      const lamp = new THREE.Color('#ffd98a');
      for (let i = 0; i < n; i++) {
        const l = (i / n) * 360, r = ((i + 1) / n) * 360;
        const hl = h[i], hr = backdrop.shape === 'city' ? h[i] : h[(i + 1) % n];
        w.quad(at(l, -1, foot), at(r, -1, foot), at(r, hr, c), at(l, hl, c));
        if (backdrop.shape === 'city') for (let k = 0; k < 3; k++) {
          const x = l + 0.7 + k * 1, y = 1 + ((i * 3 + k * 5) % 7) * 0.5;
          if (y < hl - 0.4 && (i + k + row) % 3) w.quad(at(x, y, lamp), at(x + 0.45, y, lamp), at(x + 0.45, y + 0.28, lamp), at(x, y + 0.28, lamp));
        }
      }
    }
    return w.build();
  }, [stage]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    // Drawn after everything solid, so only the pixels where it can be seen are painted; -1 puts it before other see-through things.
    <mesh ref={ref} geometry={geo} renderOrder={-1} frustumCulled={false}>
      <meshBasicMaterial vertexColors transparent side={THREE.DoubleSide} fog={false} depthWrite={false} />
    </mesh>
  );
});

const _pose: EventPose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, scale: 1 };
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler(0, 0, 0, 'YXZ');
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();

/** Whatever crosses the road, leaps beside it or drifts over it on the straight the viewer is on. One mesh, hidden while nothing plays. */
export function TrackEvents({ map, stage, seed, viewerRef, corner }: { map: RaceMap; stage: StageDef; seed: number; viewerRef: { current: number }; corner: number }) {
  const inRace = corner >= 0 && corner < map.corners.length;
  const at = Math.max(0, Math.min(corner, map.corners.length - 1));
  const ev = eventFor(stage.look, terrainAtS(map, map.corners[at].entryS - 1), at, seed);
  const geometry = useMemo(() => { const b = buildParts(EVENT_MODELS[ev.kind]); return b; }, [ev.kind]);
  useEffect(() => () => { geometry.solid?.dispose(); geometry.glass?.dispose(); }, [geometry]);
  const place = useMemo(() => sampleAt(map, (at > 0 ? map.corners[at - 1].exitS : 0) + EVENT_AT), [map, at]);
  const solid = useRef<THREE.InstancedMesh>(null);
  const glass = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const count = EVENT_COUNT[ev.kind];
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const k = inRace ? eventProgress(map, at, viewerRef.current) : -1;
    g.visible = k >= 0;
    if (!g.visible) return;
    for (let i = 0; i < count; i++) {
      eventPose(ev.kind, i, k, ev.side, _pose);
      _m.compose(_v.set(_pose.x, _pose.y, _pose.z), _q.setFromEuler(_e.set(_pose.pitch, _pose.yaw, 0)), _s.setScalar(Math.max(0.001, _pose.scale)));
      solid.current?.setMatrixAt(i, _m);
      glass.current?.setMatrixAt(i, _m);
    }
    if (solid.current) solid.current.instanceMatrix.needsUpdate = true;
    if (glass.current) glass.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={group} visible={false} position={[place.x, 0, place.z]} rotation={[0, place.heading, 0]} dispose={null}>
      {geometry.solid && <instancedMesh key={`s${ev.kind}`} ref={solid} args={[geometry.solid, solidMat, count]} frustumCulled={false} />}
      {geometry.glass && <instancedMesh key={`g${ev.kind}`} ref={glass} args={[geometry.glass, glassMat, count]} frustumCulled={false} />}
    </group>
  );
}
