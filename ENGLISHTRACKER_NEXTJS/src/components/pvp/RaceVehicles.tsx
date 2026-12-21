'use client';

import { drawHero3DToCanvas } from '@/lib/hero-3d/registry';
import { seatedJoints, type SeatedView } from '@/lib/hero-3d/seated';
import { naturalJoints } from '@/lib/hero-3d/dances-3d';
import type { Vehicle } from '@/lib/pvp/race';

export const SEATED_FRAME_MS = 1000 / 24;

/** Draws the unarmed Roblox hero seated for `vehicle` into a 256x192 canvas; shared by the flat and the 3D views. */
export function paintSeatedHero(ctx: CanvasRenderingContext2D, heroId: string, vehicle: Vehicle, timeSec: number, crashed: boolean, view: SeatedView = 'side', steer = 0, dance: number | null = null, form = 1): void {
  if (dance !== null) {
    // Over the line: the hero is out of the vehicle and dances while the others finish.
    drawHero3DToCanvas(ctx, { warriorId: heroId, form, pose: 'idle', time: timeSec, useBake: false, noWeapon: true, danceJoints: naturalJoints(dance, timeSec, 118) });
    return;
  }
  drawHero3DToCanvas(ctx, {
    warriorId: heroId, form, pose: 'idle', time: timeSec, useBake: false, noWeapon: true,
    danceJoints: seatedJoints(vehicle, timeSec, crashed, view, steer),
    held: vehicle === 'boat' ? 'oars' : vehicle === 'kart' ? 'wheel' : 'yoke', steer,
  });
}
