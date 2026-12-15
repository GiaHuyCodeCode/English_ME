import { SCHOOL_MOTIF, type DomainMotif } from '@/components/exercises/vocabulary-blocks/domain-stage';
import type { SchoolId } from '@/components/exercises/vocabulary-blocks/hero-schools';

/**
 * The look of the reveal stage. Every hero gets the motif of its fighting school, tinted with its own palette, and the
 * ten best-known heroes stand in a domain of their own (Gojo's Infinite Void, Sukuna's Shrine, ...).
 */
export type SpecialScene = 'void' | 'shrine' | 'wasteland' | 'sea' | 'hokage' | 'sunfire' | 'plain' | 'wall' | 'bankai' | 'monarch';
export type SceneId = DomainMotif | SpecialScene;

export const SPECIAL_SCENE: Readonly<Record<string, SpecialScene>> = {
  infinity_sorcerer: 'void',
  abyss_king: 'shrine',
  sun_saiyan: 'wasteland',
  rubber_captain: 'sea',
  nine_tails: 'hokage',
  sun_breath: 'sunfire',
  caped_puncher: 'plain',
  titan_heir: 'wall',
  soul_swordsman: 'bankai',
  solo_monarch: 'monarch',
};

export function sceneFor(heroId: string, school: SchoolId): SceneId {
  return SPECIAL_SCENE[heroId] ?? SCHOOL_MOTIF[school];
}

/** Deterministic star field as a CSS box-shadow list (same hero, same sky). */
export function starField(count: number, seed: number): string {
  let x = seed * 9301 + 49297;
  const next = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const size = next() > 0.85 ? 2 : 1;
    out.push(`${(next() * 100).toFixed(1)}vw ${(next() * 70).toFixed(1)}vh 0 ${size === 2 ? '1px' : '0'} rgba(255,255,255,${(0.4 + next() * 0.6).toFixed(2)})`);
  }
  return out.join(',');
}
