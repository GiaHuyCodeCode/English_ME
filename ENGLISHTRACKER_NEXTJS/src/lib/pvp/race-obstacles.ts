import type { StageId, Terrain } from './race-stage';

export type ObstacleKind =
  | 'truck' | 'barrier' | 'bike' | 'fallenTree' | 'boulder' | 'deer' | 'avalanche' | 'sled' | 'snowman'
  | 'shark' | 'wreck' | 'netBuoys' | 'crocodile' | 'log' | 'whirlpool' | 'floe' | 'seal' | 'crackedIce'
  | 'balloons' | 'birds' | 'islet' | 'rockBelt' | 'meteor' | 'stormCloud' | 'auroraWall';

/** What happens to a racer who runs into it. */
export type Hit = 'spin' | 'bump' | 'bite' | 'zap' | 'scatter' | 'sink';

export interface Obstacle {
  kind: ObstacleKind;
  hit: Hit;
}

const o = (kind: ObstacleKind, hit: Hit): Obstacle => ({ kind, hit });

/** What can block a corner, by stage and by whether the racers are on the road, on the water or in the sky. */
const TABLE: Record<StageId, Record<Terrain, Obstacle[]>> = {
  coast: {
    0: [o('truck', 'bump'), o('barrier', 'bump'), o('bike', 'spin')],
    1: [o('shark', 'bite'), o('wreck', 'bump'), o('netBuoys', 'spin')],
    2: [o('balloons', 'scatter'), o('birds', 'scatter')],
  },
  forest: {
    0: [o('fallenTree', 'spin'), o('boulder', 'bump'), o('deer', 'bump')],
    1: [o('crocodile', 'bite'), o('log', 'bump'), o('whirlpool', 'spin')],
    2: [o('islet', 'bump'), o('rockBelt', 'bump')],
  },
  snow: {
    0: [o('avalanche', 'bump'), o('sled', 'spin'), o('snowman', 'bump')],
    1: [o('floe', 'bump'), o('seal', 'bump'), o('crackedIce', 'sink')],
    2: [o('meteor', 'bump'), o('stormCloud', 'zap'), o('auroraWall', 'zap')],
  },
};

/** The obstacle at a corner: fixed by the room's seed, so every player in a room meets the same ones. */
export function obstacleFor(stageId: StageId, terrain: Terrain, corner: number, seed: number): Obstacle {
  const list = TABLE[stageId][terrain];
  return list[(((corner + (seed >>> 0)) % list.length) + list.length) % list.length];
}
