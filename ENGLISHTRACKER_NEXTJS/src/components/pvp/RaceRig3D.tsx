'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Vehicle } from '@/lib/pvp/race';
import { flameFor, trimFor } from '@/lib/pvp/vehicle-form';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { flatPitch } from '@/lib/pvp/race-stunt';
import { FrameCache, loopFrame, seatedFrame } from '@/lib/pvp/race-hero-frames';
import { SEATED_FRAME_MS, paintSeatedHero } from './RaceVehicles';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';

type SteerRef = { current: number };

/** What the scene's frame loop tells one vehicle about its own motion; written in place, read every frame. */
export interface RigMotion { pitch: number; roll: number; yaw: number; wheel: number; steer: number }

const WHEEL_R = 0.35;
/** One wheel, tyre and hub spokes in a single shape, shared by every kart so a wheel is one draw call. */
let wheelGeo: THREE.BufferGeometry | null = null;
function wheelGeometry(): THREE.BufferGeometry {
  if (wheelGeo) return wheelGeo;
  const paint = (g: THREE.BufferGeometry, color: string) => {
    const c = new THREE.Color(color);
    const n = g.getAttribute('position').count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return g;
  };
  const parts = [
    paint(new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.3, 12).rotateZ(Math.PI / 2), '#161a26'),
    // Spokes wider than the tyre and a stripe across the tread, so the turning shows from the side and from behind.
    paint(new THREE.BoxGeometry(0.34, 0.1, WHEEL_R * 1.5), '#d7dce8'),
    paint(new THREE.BoxGeometry(0.34, WHEEL_R * 1.5, 0.1), '#d7dce8'),
    paint(new THREE.BoxGeometry(0.2, 0.08, WHEEL_R * 2.06), '#6b7285'),
  ];
  wheelGeo = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return wheelGeo;
}
const wheelMat = new THREE.MeshStandardMaterial({ vertexColors: true });

/** Wheels that turn with the road under them, the front pair also with the steering. */
function Wheels({ motion }: { motion: RigMotion }) {
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(() => {
    refs.current.forEach((m, i) => m?.rotation.set(motion.wheel, i < 2 ? -motion.steer * 0.5 : 0, 0, 'YXZ'));
  });
  return (
    <group dispose={null}>
      {[[-0.85, 1], [0.85, 1], [-0.85, -1], [0.85, -1]].map(([x, z], i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} position={[x, 0.35, z]} geometry={wheelGeometry()} material={wheelMat} />
      ))}
    </group>
  );
}

/** Turns with the distance flown, so it stands still for people who asked for less motion, like the wheels. */
function Propeller({ motion }: { motion: RigMotion }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => { if (ref.current) ref.current.rotation.z = motion.wheel; });
  return <mesh ref={ref} position={[0, 0, 1.85]}><boxGeometry args={[1.7, 0.16, 0.06]} /><meshStandardMaterial color="#1f2433" /></mesh>;
}

/**
 * What each hero form adds to the vehicle, dressed for the chase camera that looks at it from behind and above:
 * 2 twin stripes and a tail-light bar, 3 a rear wing, twin exhaust flames and a neon underglow,
 * 4 a gold double wing, side lights, a halo framing the hero and long flames.
 */
function VehicleDecor({ vehicle, form }: { vehicle: Vehicle; form: number }) {
  if (form < 2) return null;
  const trim = trimFor(form);
  const flame = flameFor(form);
  const plane = vehicle === 'plane';
  // tail: z of the back end; top: height of the back's upper edge; half: half the width of the back.
  const m = vehicle === 'kart' ? { tail: -1.3, top: 0.85, half: 0.75, len: 2.4 } : vehicle === 'boat' ? { tail: -1.5, top: 0.8, half: 0.85, len: 2.6 } : { tail: -1.6, top: 0.35, half: 0.55, len: 2.8 };
  const wingW = plane ? 2.6 : 2.0;
  const glow = (i = 1) => <meshStandardMaterial color={trim} emissive={trim} emissiveIntensity={i} />;
  const flameLen = form >= 4 ? 1.8 : 1.0;
  return (
    <group position={[0, plane ? 0.9 : 0, 0]}>
      {/* Twin stripes along the top, seen from above, and a tail-light bar across the back, seen from behind. */}
      {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, m.top, 0]}><boxGeometry args={[0.1, 0.04, m.len]} />{glow(form >= 3 ? 1.2 : 0.4)}</mesh>)}
      <mesh position={[0, m.top - 0.15, m.tail - 0.02]}><boxGeometry args={[m.half * 2 + 0.1, 0.12, 0.06]} /><meshStandardMaterial color="#ff2a2a" emissive="#ff2a2a" emissiveIntensity={1.4} /></mesh>
      {form >= 3 && (
        <>
          {/* Rear wing: a plate across the back on two posts, with end plates. */}
          {[-m.half + 0.1, m.half - 0.1].map((x) => <mesh key={`p${x}`} position={[x, m.top + 0.3, m.tail + 0.1]}><boxGeometry args={[0.08, 0.6, 0.08]} /><meshStandardMaterial color="#1f2433" /></mesh>)}
          <mesh position={[0, m.top + 0.62, m.tail + 0.1]}><boxGeometry args={[wingW, 0.08, 0.5]} />{glow(1.1)}</mesh>
          {[-wingW / 2, wingW / 2].map((x) => <mesh key={`e${x}`} position={[x, m.top + 0.55, m.tail + 0.1]}><boxGeometry args={[0.06, 0.28, 0.55]} />{glow(1.1)}</mesh>)}
          {/* Twin exhaust: a glowing disc at the pipe (what the camera sees) and a flame trailing back. */}
          {[-0.4, 0.4].map((x) => (
            <group key={`x${x}`} position={[x, m.top - 0.45, m.tail]}>
              <mesh><sphereGeometry args={[0.2, 10, 8]} /><meshBasicMaterial color={flame} /></mesh>
              <mesh position={[0, 0, -flameLen / 2]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.16, flameLen, 8]} /><meshBasicMaterial color={flame} transparent opacity={0.85} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[plane ? 2.2 : 1.9, 20]} /><meshBasicMaterial color={trim} transparent opacity={0.3} depthWrite={false} /></mesh>
        </>
      )}
      {form >= 4 && (
        <>
          {/* A second, gold blade above the wing, and lights down both sides. */}
          <mesh position={[0, m.top + 0.95, m.tail + 0.25]}><boxGeometry args={[wingW * 0.8, 0.07, 0.4]} /><meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={1.3} metalness={0.6} roughness={0.3} /></mesh>
          {[-1, 1].map((d) => <mesh key={d} position={[d * (m.half + 0.15), m.top - 0.25, 0]}><boxGeometry args={[0.07, 0.07, m.len]} />{glow(1.6)}</mesh>)}
          {/* A halo standing behind the hero so it frames it from the camera. */}
          <mesh position={[0, plane ? 1.0 : 1.9, 0.5]}><torusGeometry args={[1.5, 0.05, 6, 32]} /><meshBasicMaterial color="#fde68a" transparent opacity={0.65} depthWrite={false} /></mesh>
        </>
      )}
    </group>
  );
}

function VehicleBody({ vehicle, color, form = 1, motion }: { vehicle: Vehicle; color: string; form?: number; motion: RigMotion }) {
  return (
    <group>
      <PlainVehicleBody vehicle={vehicle} color={color} motion={motion} />
      <VehicleDecor vehicle={vehicle} form={form} />
    </group>
  );
}

function PlainVehicleBody({ vehicle, color, motion }: { vehicle: Vehicle; color: string; motion: RigMotion }) {
  if (vehicle === 'kart') {
    return (
      <group>
        <mesh position={[0, 0.55, 0]}><boxGeometry args={[1.5, 0.5, 2.6]} /><meshStandardMaterial color={color} /></mesh>
        <Wheels motion={motion} />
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
      <Propeller motion={motion} />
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
      <VehicleDecor vehicle="kart" form={4} />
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

/**
 * The 3D level-up / level-down effect on one vehicle. Up: a gold ring spreads over the road, a pillar of light rises
 * and sparks fly up while the vehicle pops bigger. Down: a grey ring closes in, dust sinks and the vehicle squashes.
 * `t0` is when the change happened (clock seconds), -1 for none; it is set by the parent in its frame loop.
 */
function FormBurst3D({ burst }: { burst: { current: { t0: number; dir: 1 | -1 } } }) {
  const root = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const pillar = useRef<THREE.Mesh>(null);
  const sparks = useRef<Array<THREE.Mesh | null>>([]);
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
    sparks.current.forEach((m, i) => {
      if (!m) return;
      const a = (i / SPARKS) * Math.PI * 2;
      const rad = up ? 0.8 + k * 1.2 : 1.6 - k * 0.6;
      m.position.set(Math.cos(a) * rad, up ? 0.3 + k * 3.4 : 2.6 - k * 2.4, Math.sin(a) * rad);
      m.scale.setScalar(up ? 0.16 * fade + 0.03 : 0.22 * fade + 0.03);
      (m.material as THREE.MeshBasicMaterial).color.set(up ? (i % 2 ? '#fde68a' : '#fbbf24') : '#94a3b8');
    });
  });
  return (
    <group ref={root} visible={false}>
      <mesh ref={ring} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.85, 1, 40]} /><meshBasicMaterial transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh ref={pillar} position={[0, 1.8, 0]}><cylinderGeometry args={[1.3, 1.3, 3.6, 24, 1, true]} /><meshBasicMaterial color="#fde68a" transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      {Array.from({ length: SPARKS }, (_, i) => (
        <mesh key={i} ref={(m) => { sparks.current[i] = m; }}><sphereGeometry args={[1, 6, 6]} /><meshBasicMaterial transparent depthWrite={false} /></mesh>
      ))}
    </group>
  );
}

/** How far each vehicle leans at full lock, in radians. */
const LEAN: Record<Vehicle, number> = { kart: 0.26, boat: 0.32, plane: 0.75 };

export function RaceRig3D({ vehicle, color, heroId, steerRef, crashed, motion, self = false, dance = null, form = 1, calm = false }: { motion: RigMotion; vehicle: Vehicle; color: string; heroId: string; steerRef: SteerRef; crashed: boolean; self?: boolean; dance?: number | null; form?: number; calm?: boolean }) {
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
      {dance === null && <VehicleBody vehicle={vehicle} color={color} form={form} motion={motion} />}
      <HeroSprite heroId={heroId} vehicle={vehicle} crashed={crashed} steerRef={steerRef} lift={dance !== null ? 0 : vehicle === 'plane' ? 0.3 : 0} self={self} dance={dance} form={form} motion={motion} lean={lean} />
      {vehicle === 'plane' && dance === null && <PlaneCanopy />}
    </group>
  );
}
