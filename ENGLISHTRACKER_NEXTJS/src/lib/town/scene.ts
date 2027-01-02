import type { DictationSentence } from '../types';

/** The places of the town that can hold a lesson. The others are drawn on the map but not open yet. */
export const SCENES = {
  restaurant: { label: 'Quán ăn', npc: 'dumpling_chef', npcName: 'Đầu Bếp Chân Đen' },
  office: { label: 'Văn phòng', npc: 'estate_engineer', npcName: 'Kỹ Sư Lãnh Địa' },
} as const;

export type SceneId = keyof typeof SCENES;

/** The speaker name that marks the learner's own lines. */
export const YOU = 'Bạn';

export const isSceneId = (value: unknown): value is SceneId => typeof value === 'string' && Object.hasOwn(SCENES, value);

export const isYou = (s: Pick<DictationSentence, 'speaker'>) => s.speaker?.trim() === YOU;

/** The scene of a saved lesson; undefined for every ordinary lesson. */
export function sceneOf(passage: unknown): SceneId | undefined {
  if (typeof passage !== 'string') return undefined;
  try {
    const scene = (JSON.parse(passage) as { scene?: unknown } | null)?.scene;
    return isSceneId(scene) ? scene : undefined;
  } catch {
    return undefined;
  }
}
