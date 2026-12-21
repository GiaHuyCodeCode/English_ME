'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Vehicle } from '@/lib/pvp/race';
import { flameFor, trimFor } from '@/lib/pvp/vehicle-form';
import { SEATED_FRAME_MS, paintSeatedHero } from './RaceVehicles';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';

type SteerRef = { current: number };

/** What each hero form adds to the vehicle: 2 a stripe, 3 a fin and a neon underglow, 4 gold plating, a halo and long exhaust flames. */
function VehicleDecor({ vehicle, form }: { vehicle: Vehicle; form: number }) {
  if (form < 2) return null;
  const trim = trimFor(form);
  const flame = flameFor(form);
  const glow = <meshStandardMaterial color={trim} emissive={trim} emissiveIntensity={form >= 3 ? 1.1 : 0.35} />;
  // Where the stripe, the fin and the exhaust sit for each vehicle: top-of-body height, body length, tail z.
  const k = vehicle === 'kart' ? { y: 0.82, len: 2.4, w: 0.5, tail: -1.4, fin: 0.55 } : vehicle === 'boat' ? { y: 0.82, len: 2.6, w: 0.45, tail: -1.55, fin: 0.7 } : { y: 0.56, len: 2.9, w: 0.3, tail: -1.9, fin: 0.9 };
  const flameLen = form >= 4 ? 1.7 : 0.9;
  return (
    <group position={[0, vehicle === 'plane' ? 0.9 : 0, 0]}>
      <mesh position={[0, k.y, 0]}><boxGeometry args={[k.w, 0.05, k.len]} />{glow}</mesh>
      {form >= 3 && (
        <>
          <mesh position={[0, k.y + k.fin / 2, k.tail + 0.25]}><boxGeometry args={[vehicle === 'plane' ? 0.1 : 1.3, k.fin, 0.12]} />{glow}</mesh>
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[vehicle === 'plane' ? 2.2 : 1.9, 20]} /><meshBasicMaterial color={trim} transparent opacity={0.28} depthWrite={false} /></mesh>
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, k.y - 0.25, k.tail - flameLen / 2]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.2, flameLen, 8]} /><meshBasicMaterial color={flame} /></mesh>
          ))}
        </>
      )}
      {form >= 4 && (
        <>
          <mesh position={[0, k.y - 0.1, 0]}><boxGeometry args={[vehicle === 'plane' ? 1.2 : 1.8, 0.06, k.len + 0.3]} /><meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} metalness={0.6} roughness={0.3} /></mesh>
          <mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.2, 0.05, 6, 28]} /><meshBasicMaterial color="#fde68a" transparent opacity={0.6} depthWrite={false} /></mesh>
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
