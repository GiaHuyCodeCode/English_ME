// Bespoke weapons, ★4 headgear and ★4 back effects for the heroes and heroines that used to share the themed template.
import * as THREE from 'three';
import { flatMat } from '../materials';
import { BACKS_A, HEADS_A, WEAPONS_A } from './heroine-gear-a';
import { BACKS_B, HEADS_B, WEAPONS_B } from './heroine-gear-b';
import { BACKS_C, HEADS_C, WEAPONS_C } from './hero-gear-c';
import { BACKS_HC, HEADS_HC, WEAPONS_HC } from './heroine-gear-c';
import { mats, type BackMaker, type HeadMaker, type WeaponMaker } from './heroine-kit';
import type { SignatureWeaponColours } from './signature-gear';

const WEAPONS = { ...WEAPONS_A, ...WEAPONS_B, ...WEAPONS_C, ...WEAPONS_HC };
const HEADS = { ...HEADS_A, ...HEADS_B, ...HEADS_C, ...HEADS_HC };
const BACKS = { ...BACKS_A, ...BACKS_B, ...BACKS_C, ...BACKS_HC };

export type HeroineWeaponId = keyof typeof WEAPONS;
export type HeroineHeadgearId = keyof typeof HEADS;
export type HeroineBackId = keyof typeof BACKS;

export const isHeroineWeapon = (id: string): id is HeroineWeaponId => Object.hasOwn(WEAPONS, id);
export const isHeroineHeadgear = (id: string): id is HeroineHeadgearId => Object.hasOwn(HEADS, id);
export const isHeroineBack = (id: string): id is HeroineBackId => Object.hasOwn(BACKS, id);

export function buildHeroineWeapon(id: HeroineWeaponId, c: SignatureWeaponColours): THREE.Group {
  const g = new THREE.Group();
  (WEAPONS[id] as WeaponMaker)(g, mats(c));
  return g;
}
export function buildHeroineHeadgear(id: HeroineHeadgearId, accent: string): THREE.Group {
  const g = new THREE.Group();
  (HEADS[id] as HeadMaker)(g, flatMat(accent));
  return g;
}
export function buildHeroineBack(id: HeroineBackId, c: string, c2 = '#ffffff'): THREE.Group {
  const g = new THREE.Group();
  (BACKS[id] as BackMaker)(g, flatMat(c), flatMat(c2));
  return g;
}
