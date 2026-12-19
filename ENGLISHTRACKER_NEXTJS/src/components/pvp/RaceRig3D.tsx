'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Vehicle } from '@/lib/pvp/race';
import { SEATED_FRAME_MS, paintSeatedHero } from './RaceVehicles';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';

type SteerRef = { current: number };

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

/**
 * Each seated hero is painted by a second WebGL renderer and copied back through a 2D canvas, a read-back that makes the
 * GPU and the page wait for each other. A phone cannot do that for every racer at 24 fps, so the paints are shared out:
 * at most one every `gap` ms across all racers, and each racer no more often than every `each` ms.
 */
const PAINT = { gap: 14, each: SEATED_FRAME_MS };
const PHONE_PAINT = { gap: 60, each: 120 };
let lastPaintAt = 0;
function mayPaint(own: number, now: number): boolean {
  const budget = touchFirstNow() ? PHONE_PAINT : PAINT;
  if (now - own < budget.each || now - lastPaintAt < budget.gap) return false;
  lastPaintAt = now;
  return true;
}

/** The hero seated in the vehicle, redrawn at ~24 fps onto a texture and shown as a sprite that faces the camera. */
function HeroSprite({ heroId, vehicle, crashed, steerRef, lift }: { heroId: string; vehicle: Vehicle; crashed: boolean; steerRef: SteerRef; lift: number }) {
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
    const wall = performance.now();
    if (!mayPaint(last.current, wall)) return;
    last.current = wall;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    paintSeatedHero(ctx, heroId, vehicle, t / 1000, crashedRef.current, 'rear', steerRef.current);
    texture.needsUpdate = true;
  });
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={[0, 1.9 + lift, 0]} scale={[3.4, 2.55, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

/** One oar on a gunwale: it swings about its pivot, harder when the boat is turning away from that side. */
function Oar({ side, steerRef }: { side: -1 | 1; steerRef: SteerRef }) {
  const pivot = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!pivot.current) return;
    const steer = steerRef.current;
    // side +1 is the viewer's left (+x). A right turn (steer > 0) pulls the left oar harder.
    const pull = side === 1 ? Math.max(0, steer) - 0.5 * Math.max(0, -steer) : Math.max(0, -steer) - 0.5 * Math.max(0, steer);
    const amp = 0.35 * (1 + 0.9 * pull);
    pivot.current.rotation.y = side * (0.55 + amp * Math.sin(clock.elapsedTime * Math.PI * 1.4 + (side === 1 ? 0 : Math.PI)));
  });
  return (
    <group ref={pivot} position={[side * 0.95, 0.95, 0.1]}>
      <mesh position={[side * 1.1, -0.1, 0]} rotation={[0, 0, Math.PI / 2 + side * 0.15]}>
        <cylinderGeometry args={[0.05, 0.05, 2.2, 6]} /><meshStandardMaterial color="#6b431f" />
      </mesh>
      <mesh position={[side * 2.25, -0.25, 0]}><boxGeometry args={[0.5, 0.06, 0.28]} /><meshStandardMaterial color="#8a5a2b" /></mesh>
    </group>
  );
}

/** What the hero drives with: a wheel that turns, oars that row, a glass canopy; the whole vehicle leans into bends. */
export function RaceRig3D({ vehicle, color, heroId, steerRef, crashed }: { vehicle: Vehicle; color: string; heroId: string; steerRef: SteerRef; crashed: boolean }) {
  const lean = useRef<THREE.Group>(null);
  const wheel = useRef<THREE.Group>(null);
  useFrame(() => {
    const steer = steerRef.current;
    if (lean.current) {
      // Roll about the travel axis: kart and boat lean a little, the plane banks (wings dip toward the turn).
      lean.current.rotation.z = -steer * (vehicle === 'plane' ? 0.45 : 0.16);
    }
    if (wheel.current) wheel.current.rotation.z = -steer * 1.1;
  });
  return (
    <group ref={lean}>
      <VehicleBody vehicle={vehicle} color={color} />
      <HeroSprite heroId={heroId} vehicle={vehicle} crashed={crashed} steerRef={steerRef} lift={vehicle === 'plane' ? 0.3 : 0} />
      {vehicle === 'kart' && (
        <group position={[0, 1.1, 0.7]} rotation={[-0.9, 0, 0]}>
          <group ref={wheel}>
            <mesh><torusGeometry args={[0.55, 0.09, 8, 20]} /><meshStandardMaterial color="#161a26" /></mesh>
            <mesh><boxGeometry args={[1.1, 0.08, 0.08]} /><meshStandardMaterial color="#161a26" /></mesh>
            <mesh position={[-0.55, 0, 0]}><sphereGeometry args={[0.12, 8, 8]} /><meshStandardMaterial color="#f2c94c" /></mesh>
            <mesh position={[0.55, 0, 0]}><sphereGeometry args={[0.12, 8, 8]} /><meshStandardMaterial color="#f2c94c" /></mesh>
          </group>
        </group>
      )}
      {vehicle === 'boat' && (<><Oar side={1} steerRef={steerRef} /><Oar side={-1} steerRef={steerRef} /></>)}
      {vehicle === 'plane' && (
        <mesh position={[0, 2.05, 0.1]} scale={[1.25, 1.35, 1.7]}>
          <sphereGeometry args={[1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#d6ecff" transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
