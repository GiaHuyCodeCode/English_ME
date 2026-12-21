'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Vehicle } from '@/lib/pvp/race';
import { flameFor, trimFor } from '@/lib/pvp/vehicle-form';
import { SEATED_FRAME_MS, paintSeatedHero } from './RaceVehicles';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';

type SteerRef = { current: number };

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

function VehicleBody({ vehicle, color, form = 1 }: { vehicle: Vehicle; color: string; form?: number }) {
  return (
    <group>
      <PlainVehicleBody vehicle={vehicle} color={color} />
      <VehicleDecor vehicle={vehicle} form={form} />
    </group>
  );
}

function PlainVehicleBody({ vehicle, color }: { vehicle: Vehicle; color: string }) {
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
/** A rival is repainted at half the viewer's rate, and not at all once they are too far down the road to be seen. */
const RIVAL_FRAME_MS = SEATED_FRAME_MS * 2;
const FAR_SQ = 80 * 80;
const _at = new THREE.Vector3();
/** A phone repaints at most one hero every PHONE_GAP_MS across all racers: each paint is a GPU read-back that stalls the page. */
const PHONE_GAP_MS = 60;
let lastPaintAt = 0;

function HeroSprite({ heroId, vehicle, crashed, steerRef, lift, self, dance, form }: { heroId: string; vehicle: Vehicle; crashed: boolean; steerRef: SteerRef; lift: number; self: boolean; dance: number | null; form: number }) {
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
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime * 1000;
    // A little under the frame time so the repaint lands on every Nth screen frame, not drifting between two rates.
    if (t - last.current < (self ? SEATED_FRAME_MS : RIVAL_FRAME_MS) - 4) return;
    if (!self && spriteRef.current && camera.position.distanceToSquared(spriteRef.current.getWorldPosition(_at)) > FAR_SQ) return;
    last.current = t;
    if (touchFirstNow()) {
      const wall = performance.now();
      if (wall - lastPaintAt < PHONE_GAP_MS) return;
      lastPaintAt = wall;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    paintSeatedHero(ctx, heroId, vehicle, t / 1000, crashedRef.current, 'rear', steerRef.current, danceRef.current, formRef.current);
    texture.needsUpdate = true;
  });
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite ref={spriteRef} position={[0, 1.9 + lift, 0]} scale={[3.4, 2.55, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

/** What the hero drives with: the wheel, oars and yoke are in the hero's own hands (see the sprite), plus a glass canopy; the whole vehicle leans into bends. */
export function RaceRig3D({ vehicle, color, heroId, steerRef, crashed, self = false, dance = null, form = 1 }: { vehicle: Vehicle; color: string; heroId: string; steerRef: SteerRef; crashed: boolean; self?: boolean; dance?: number | null; form?: number }) {
  const lean = useRef<THREE.Group>(null);
  useFrame(() => {
    const steer = steerRef.current;
    if (lean.current) {
      // Roll about the travel axis: kart and boat lean a little, the plane banks (wings dip toward the turn).
      lean.current.rotation.z = dance !== null ? 0 : -steer * (vehicle === 'plane' ? 0.45 : 0.16);
    }
  });
  return (
    <group ref={lean}>
      {dance === null && <VehicleBody vehicle={vehicle} color={color} form={form} />}
      <HeroSprite heroId={heroId} vehicle={vehicle} crashed={crashed} steerRef={steerRef} lift={dance !== null ? 0 : vehicle === 'plane' ? 0.3 : 0} self={self} dance={dance} form={form} />
      {vehicle === 'plane' && dance === null && (
        <mesh position={[0, 2.05, 0.1]} scale={[1.25, 1.35, 1.7]}>
          <sphereGeometry args={[1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#d6ecff" transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
