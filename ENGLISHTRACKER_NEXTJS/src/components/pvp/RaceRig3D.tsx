'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Vehicle } from '@/lib/pvp/race';
import { bodyStyleFor, type BodyStyle } from '@/lib/pvp/vehicle-form';
import { buildParts, crashMat, glassMat, solidMat, type Part } from './race-parts';
import { hasPropeller, vehicleMesh } from './race-vehicle-parts';
import { flatPitch } from '@/lib/pvp/race-stunt';
import { FrameCache, loopFrame, seatedFrame } from '@/lib/pvp/race-hero-frames';
import { SEATED_FRAME_MS, paintSeatedHero } from './RaceVehicles';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';

type SteerRef = { current: number };

/** What the scene's frame loop tells one vehicle about its own motion; written in place, read every frame. */
export interface RigMotion { pitch: number; roll: number; yaw: number; wheel: number; steer: number }

const WHEEL_R = 0.35;
/** One wheel, tyre and hub spokes in a single shape, `at` either side of the axle; shared by every kart. */
const wheelParts = (at: number[]): Part[] => at.flatMap((x): Part[] => [
  { g: 'cyl', c: '#161a26', p: [x, 0, 0], s: [WHEEL_R * 2, 0.32, WHEEL_R * 2], r: [0, 0, Math.PI / 2] },
  // Spokes wider than the tyre and a stripe across the tread, so the turning shows from the side and from behind.
  { g: 'box', c: '#d7dce8', p: [x, 0, 0], s: [0.36, 0.1, WHEEL_R * 1.5] },
  { g: 'box', c: '#d7dce8', p: [x, 0, 0], s: [0.36, WHEEL_R * 1.5, 0.1] },
  { g: 'box', c: '#6b7285', p: [x, 0, 0], s: [0.22, 0.08, WHEEL_R * 2.06] },
]);
let wheels: { front: THREE.BufferGeometry; rear: THREE.BufferGeometry; propeller: THREE.BufferGeometry } | null = null;
const moving = () => (wheels ??= {
  front: buildParts(wheelParts([0])).solid!,
  rear: buildParts(wheelParts([-0.85, 0.85])).solid!,
  propeller: buildParts([{ g: 'box', c: '#1f2433', p: [0, 0, 0], s: [1.8, 0.16, 0.06] }, { g: 'box', c: '#1f2433', p: [0, 0, 0], s: [0.16, 1.8, 0.06] }, { g: 'sph', c: '#ffd166', p: [0, 0, 0.05], s: [0.3, 0.3, 0.3] }]).solid!,
});

/** Wheels that turn with the road under them, the front pair also with the steering. The rear pair is one piece. */
function Wheels({ motion }: { motion: RigMotion }) {
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(() => {
    for (let i = 0; i < 3; i++) refs.current[i]?.rotation.set(motion.wheel, i < 2 ? -motion.steer * 0.5 : 0, 0, 'YXZ');
  });
  return (
    <group dispose={null}>
      <mesh ref={(m) => { refs.current[0] = m; }} position={[-0.85, 0.35, 1]} geometry={moving().front} material={solidMat} />
      <mesh ref={(m) => { refs.current[1] = m; }} position={[0.85, 0.35, 1]} geometry={moving().front} material={solidMat} />
      <mesh ref={(m) => { refs.current[2] = m; }} position={[0, 0.35, -1]} geometry={moving().rear} material={solidMat} />
    </group>
  );
}

/** Turns with the distance flown, so it stands still for people who asked for less motion, like the wheels. */
function Propeller({ motion }: { motion: RigMotion }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => { if (ref.current) ref.current.rotation.z = motion.wheel; });
  return <mesh ref={ref} position={[0, 0.9, 2]} geometry={moving().propeller} material={solidMat} dispose={null} />;
}

/** The hero's own vehicle, dressed for their form (see race-vehicle-parts), flashing red after a crash. */
function VehicleBody({ vehicle, style, color, flash, form = 1, motion }: { vehicle: Vehicle; style: BodyStyle; color: string; flash: boolean; form?: number; motion: RigMotion }) {
  const { solid, glass } = vehicleMesh(vehicle, style, color, form);
  return (
    <group dispose={null}>
      {solid && <mesh geometry={solid} material={flash ? crashMat : solidMat} />}
      {glass && <mesh geometry={glass} material={glassMat} />}
      {vehicle === 'kart' && <Wheels motion={motion} />}
      {vehicle === 'plane' && hasPropeller(style) && <Propeller motion={motion} />}
    </group>
  );
}

/** The hero seated in the vehicle, redrawn at ~24 fps onto a texture and shown as a sprite that faces the camera. */
/** A rival is repainted at half the viewer's rate, and not at all once they are too far down the road to be seen. */
const RIVAL_FRAME_MS = SEATED_FRAME_MS * 2;
const FAR_SQ = 80 * 80;
const _at = new THREE.Vector3();
/** A phone repaints at most one hero every PHONE_GAP_MS across all racers: each paint is a GPU read-back that stalls the page. */
/** Seated poses a phone keeps per racer, and their size: ample for the ~120 px the hero takes on its screen. */
const PHONE_FRAMES = 48;
/** A phone's pace of painting: at once when nothing fitting is on screen, slowly when only adding steps to a motion. */
const PHONE_REFINE_GAP_MS = 250;
const PHONE_DANCE_GAP_MS = 120;
/** The finish dance repeats every 8 beats at the dance's 118 bpm. */
const DANCE_LOOP_SEC = (8 * 60) / 118;
const DANCE_SLOTS = 16;
const PHONE_W = 192;
const PHONE_H = 144;
const PHONE_GAP_MS = 60;
let lastPaintAt = 0;

function HeroSprite({ heroId, vehicle, crashed, steerRef, lift, self, dance, form, motion, lean }: { motion: RigMotion; lean: { current: THREE.Group | null }; heroId: string; vehicle: Vehicle; crashed: boolean; steerRef: SteerRef; lift: number; self: boolean; dance: number | null; form: number }) {
  const formRef = useRef(form);
  formRef.current = form;
  const danceRef = useRef(dance);
  danceRef.current = dance;
  const spriteRef = useRef<THREE.Sprite>(null);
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
  // Phones: the seated poses already painted, shown again without repainting.
  const frames = useMemo(() => new FrameCache<THREE.CanvasTexture>(PHONE_FRAMES, (t) => t.dispose()), []);
  useEffect(() => () => frames.clear(), [frames]);
  /** What the picture on screen is of (hero form and vehicle, or the dance), to tell an urgent repaint from a finer one. */
  const showing = useRef('');
  const show = (map: THREE.CanvasTexture) => {
    const material = spriteRef.current?.material as THREE.SpriteMaterial | undefined;
    if (material && material.map !== map) material.map = map;
  };
  /** A wall-clock turn at painting, shared by all racers on a phone. */
  const mayPaint = (gap: number) => {
    const wall = performance.now();
    if (wall - lastPaintAt < gap) return false;
    lastPaintAt = wall;
    return true;
  };
  useFrame(({ clock, camera }) => {
    const sprite = spriteRef.current;
    if (sprite) {
      // The picture always faces the camera, so it is turned by hand to stay seated while the vehicle rolls or loops.
      const seated = danceRef.current === null;
      const { height, upsideDown } = flatPitch(seated ? motion.pitch : 0);
      const roll = seated ? motion.roll + (lean.current?.rotation.z ?? 0) : 0;
      (sprite.material as THREE.SpriteMaterial).rotation = -roll + (upsideDown ? Math.PI : 0);
      sprite.scale.y = 2.55 * height;
    }
    const t = clock.elapsedTime * 1000;
    const phone = touchFirstNow();
    if (phone) {
      const style = danceRef.current;
      const form = formRef.current;
      const seat = style === null ? seatedFrame(vehicle, t / 1000, crashedRef.current, steerRef.current, motion.yaw, !self) : null;
      const beat = seat ? null : loopFrame(t / 1000, DANCE_LOOP_SEC, DANCE_SLOTS);
      const subject = `${heroId}:${form}:${seat ? vehicle : `dance${style}`}`;
      const key = `${subject}:${seat ? seat.key : beat!.slot}`;
      const kept = frames.get(key);
      if (kept) { show(kept); showing.current = subject; return; }
      const gap = showing.current !== subject ? PHONE_GAP_MS : seat ? PHONE_REFINE_GAP_MS : PHONE_DANCE_GAP_MS;
      if (!mayPaint(gap)) return;
      const pose = document.createElement('canvas');
      pose.width = PHONE_W; pose.height = PHONE_H;
      const pctx = pose.getContext('2d');
      if (!pctx) return;
      if (seat) paintSeatedHero(pctx, heroId, vehicle, seat.time, crashedRef.current, 'rear', seat.steer, null, form, seat.turn);
      else paintSeatedHero(pctx, heroId, vehicle, beat!.time, false, 'rear', 0, style, form);
      const painted = new THREE.CanvasTexture(pose);
      painted.colorSpace = THREE.SRGBColorSpace;
      // Drawn about its own size on screen: smaller copies would only cost memory and upload time.
      painted.generateMipmaps = false;
      painted.minFilter = THREE.LinearFilter;
      frames.set(key, painted);
      show(painted);
      showing.current = subject;
      return;
    }
    // A little under the frame time so the repaint lands on every Nth screen frame, not drifting between two rates.
    if (t - last.current < (self ? SEATED_FRAME_MS : RIVAL_FRAME_MS) - 4) return;
    if (!self && spriteRef.current && camera.position.distanceToSquared(spriteRef.current.getWorldPosition(_at)) > FAR_SQ) return;
    last.current = t;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    paintSeatedHero(ctx, heroId, vehicle, t / 1000, crashedRef.current, 'rear', steerRef.current, danceRef.current, formRef.current, motion.yaw);
    texture.needsUpdate = true;
    show(texture);
  });
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite ref={spriteRef} position={[0, 1.9 + lift, 0]} scale={[3.4, 2.55, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

/** Kept hidden so the shaders of a vehicle's extras exist before a level-up or take-off first shows them. */
export function VehicleWarmup() {
  return (
    <>
      <VehicleBody vehicle="kart" style={0} color="#ffffff" flash form={4} motion={{ pitch: 0, roll: 0, yaw: 0, wheel: 0, steer: 0 }} />
      <PlaneCanopy />
    </>
  );
}

function PlaneCanopy() {
  return (
    <mesh position={[0, 2.05, 0.1]} scale={[1.25, 1.35, 1.7]}>
      <sphereGeometry args={[1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#d6ecff" transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** What the hero drives with: the wheel, oars and yoke are in the hero's own hands (see the sprite), plus a glass canopy; the whole vehicle leans into bends. */
const BURST_S = 1.3;
const SPARKS = 10;
const _m = new THREE.Matrix4();

/**
 * The 3D level-up / level-down effect on one vehicle. Up: a gold ring spreads over the road, a pillar of light rises
 * and sparks fly up while the vehicle pops bigger. Down: a grey ring closes in, dust sinks and the vehicle squashes.
 * `t0` is when the change happened (clock seconds), -1 for none; it is set by the parent in its frame loop.
 */
function FormBurst3D({ burst }: { burst: { current: { t0: number; dir: 1 | -1 } } }) {
  const root = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const pillar = useRef<THREE.Mesh>(null);
  const sparks = useRef<THREE.InstancedMesh>(null);
  useFrame(({ clock }) => {
    const g = root.current;
    if (!g) return;
    const b = burst.current;
    const k = b.t0 < 0 ? 2 : (clock.elapsedTime - b.t0) / BURST_S;
    g.visible = k >= 0 && k < 1;
    if (!g.visible) return;
    const up = b.dir > 0;
    const fade = 1 - k;
    const col = up ? '#fbbf24' : '#94a3b8';
    if (ring.current) {
      const r = up ? 1 + 3.2 * k : 4.2 - 3.4 * k;
      ring.current.scale.set(r, r, 1);
      const m = ring.current.material as THREE.MeshBasicMaterial;
      m.opacity = fade * 0.9; m.color.set(col);
    }
    if (pillar.current) {
      pillar.current.visible = up;
      pillar.current.scale.set(1 + k * 0.4, 0.2 + k * 1.6, 1 + k * 0.4);
      (pillar.current.material as THREE.MeshBasicMaterial).opacity = fade * 0.35;
    }
    const im = sparks.current;
    if (!im) return;
    (im.material as THREE.MeshBasicMaterial).color.set(up ? '#fcd34d' : '#94a3b8');
    const size = (up ? 0.16 : 0.22) * fade + 0.03;
    for (let i = 0; i < SPARKS; i++) {
      const a = (i / SPARKS) * Math.PI * 2;
      const rad = up ? 0.8 + k * 1.2 : 1.6 - k * 0.6;
      im.setMatrixAt(i, _m.makeScale(size, size, size).setPosition(Math.cos(a) * rad, up ? 0.3 + k * 3.4 : 2.6 - k * 2.4, Math.sin(a) * rad));
    }
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={root} visible={false}>
      <mesh ref={ring} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.85, 1, 40]} /><meshBasicMaterial transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh ref={pillar} position={[0, 1.8, 0]}><cylinderGeometry args={[1.3, 1.3, 3.6, 24, 1, true]} /><meshBasicMaterial color="#fde68a" transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <instancedMesh ref={sparks} args={[undefined, undefined, SPARKS]} frustumCulled={false}><sphereGeometry args={[1, 6, 6]} /><meshBasicMaterial transparent depthWrite={false} /></instancedMesh>
    </group>
  );
}

/** How far each vehicle leans at full lock, in radians. */
const LEAN: Record<Vehicle, number> = { kart: 0.26, boat: 0.32, plane: 0.75 };

export function RaceRig3D({ vehicle, color, flash = false, heroId, steerRef, crashed, motion, self = false, dance = null, form = 1, calm = false }: { motion: RigMotion; vehicle: Vehicle; color: string; flash?: boolean; heroId: string; steerRef: SteerRef; crashed: boolean; self?: boolean; dance?: number | null; form?: number; calm?: boolean }) {
  const lean = useRef<THREE.Group>(null);
  const burst = useRef<{ t0: number; dir: 1 | -1 }>({ t0: -1, dir: 1 });
  const seen = useRef(form);
  const pending = useRef<1 | -1 | 0>(0);
  if (form !== seen.current) {
    pending.current = form > seen.current ? 1 : -1;
    seen.current = form;
  }
  useFrame(({ clock }) => {
    if (pending.current !== 0) {
      if (!calm) burst.current = { t0: clock.elapsedTime, dir: pending.current };
      pending.current = 0;
    }
    if (lean.current) {
      // The vehicle pops bigger on a level-up and squashes on a level-down, then settles.
      const k = burst.current.t0 < 0 ? 2 : (clock.elapsedTime - burst.current.t0) / 0.6;
      const e = k >= 1 ? 0 : Math.sin(k * Math.PI);
      lean.current.scale.set(1 + e * 0.14 * burst.current.dir, 1 + e * (burst.current.dir > 0 ? 0.14 : -0.12), 1 + e * 0.14 * burst.current.dir);
    }
    const steer = steerRef.current;
    if (lean.current) {
      // Roll about the travel axis: kart and boat lean a little, the plane banks (wings dip toward the turn).
      lean.current.rotation.z = dance !== null ? 0 : -steer * (calm ? (vehicle === 'plane' ? 0.45 : 0.16) : LEAN[vehicle]);
    }
  });
  return (
    <group ref={lean}>
      {!calm && <FormBurst3D burst={burst} />}
      {dance === null && <VehicleBody vehicle={vehicle} style={bodyStyleFor(heroId)} color={color} flash={flash} form={form} motion={motion} />}
      <HeroSprite heroId={heroId} vehicle={vehicle} crashed={crashed} steerRef={steerRef} lift={dance !== null ? 0 : vehicle === 'plane' ? 0.3 : 0} self={self} dance={dance} form={form} motion={motion} lean={lean} />
      {vehicle === 'plane' && dance === null && <PlaneCanopy />}
    </group>
  );
}
