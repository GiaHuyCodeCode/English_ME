import type { Assignment } from '../types';
import { SCENES, sceneOf, type SceneId } from './scene';

export type TownLesson = { assignment: Assignment; done: boolean };

/** The listening and speaking lessons of each open place, the ones still to do first. */
export function townLessons(assignments: Assignment[], submittedIds: ReadonlySet<string>): Record<SceneId, TownLesson[]> {
  const places = Object.fromEntries(Object.keys(SCENES).map((id) => [id, []])) as unknown as Record<SceneId, TownLesson[]>;
  for (const assignment of assignments) {
    if (assignment.type !== 'dictation' && assignment.type !== 'shadowing') continue;
    const scene = sceneOf(assignment.passage);
    if (scene) places[scene].push({ assignment, done: submittedIds.has(assignment.id) });
  }
  for (const list of Object.values(places)) list.sort((a, b) => Number(a.done) - Number(b.done));
  return places;
}
