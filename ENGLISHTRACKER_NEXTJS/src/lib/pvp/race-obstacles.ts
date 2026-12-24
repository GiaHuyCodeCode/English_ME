import { mulberry32 } from './race-map';
import type { LookId, StageId, Terrain } from './race-stage';

export type ObstacleKind =
  | 'truck' | 'barrier' | 'bike' | 'fallenTree' | 'boulder' | 'deer' | 'avalanche' | 'sled' | 'snowman'
  | 'shark' | 'wreck' | 'netBuoys' | 'crocodile' | 'log' | 'whirlpool' | 'floe' | 'seal' | 'crackedIce'
  | 'balloons' | 'birds' | 'islet' | 'rockBelt' | 'meteor' | 'stormCloud' | 'auroraWall'
  // Only met in the look they belong to (see LOOK_EXTRA).
  | 'beachBall' | 'whaleTail' | 'kites' | 'drum' | 'lanternRaft' | 'fireworks' | 'lion' | 'crab' | 'sandcastle' | 'jellyfish'
  | 'bear' | 'beaverDam' | 'windGust' | 'pumpkins' | 'scarecrow' | 'leafPile' | 'springMushroom' | 'giantLotus' | 'moth'
  | 'plough' | 'orca' | 'igloo' | 'crystalWall' | 'geyser' | 'prism';

/** What happens to a racer who runs into it. */
export type Hit = 'spin' | 'bump' | 'bite' | 'zap' | 'scatter' | 'sink' | 'bounce';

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

/** What a look adds to its stage's list: every look has something of its own on the road, on the water and in the air. */
const LOOK_EXTRA: Record<LookId, Record<Terrain, Obstacle[]>> = {
  sunset: { 0: [o('beachBall', 'bounce')], 1: [o('whaleTail', 'bounce')], 2: [o('kites', 'spin')] },
  festival: { 0: [o('drum', 'bounce'), o('lion', 'scatter')], 1: [o('lanternRaft', 'scatter')], 2: [o('fireworks', 'scatter'), o('kites', 'spin')] },
  lagoon: { 0: [o('crab', 'bite'), o('sandcastle', 'scatter'), o('beachBall', 'bounce')], 1: [o('jellyfish', 'zap'), o('whaleTail', 'bounce')], 2: [o('kites', 'spin')] },
  mist: { 0: [o('bear', 'bump')], 1: [o('beaverDam', 'bump')], 2: [o('windGust', 'spin')] },
  autumn: { 0: [o('pumpkins', 'scatter'), o('scarecrow', 'spin'), o('leafPile', 'scatter')], 1: [o('beaverDam', 'bump')], 2: [o('balloons', 'scatter'), o('windGust', 'spin')] },
  firefly: { 0: [o('springMushroom', 'bounce'), o('bear', 'bump')], 1: [o('giantLotus', 'bounce')], 2: [o('moth', 'scatter'), o('springMushroom', 'bounce')] },
  night: { 0: [o('plough', 'bump')], 1: [o('orca', 'bite')], 2: [o('windGust', 'spin')] },
  dawn: { 0: [o('igloo', 'bump'), o('plough', 'bump')], 1: [o('orca', 'bite')], 2: [o('balloons', 'scatter'), o('birds', 'scatter')] },
  crystal: { 0: [o('crystalWall', 'scatter')], 1: [o('geyser', 'bounce')], 2: [o('prism', 'zap')] },
};

/** The full list for a stage, terrain and look; without a look, the stage's own. */
export function obstacleList(stageId: StageId, terrain: Terrain, look?: LookId): Obstacle[] {
  return look ? [...TABLE[stageId][terrain], ...LOOK_EXTRA[look][terrain]] : TABLE[stageId][terrain];
}

/**
 * The obstacle at a corner: fixed by the room's seed, so every player in a room meets the same ones. They are dealt
 * like a shuffled pack: all of them once before any comes back, and never the same one twice running.
 */
export function obstacleFor(stageId: StageId, terrain: Terrain, corner: number, seed: number, look?: LookId): Obstacle {
  const list = obstacleList(stageId, terrain, look);
  const n = list.length;
  const at = Math.max(0, corner);
  const pack = (round: number): number[] => {
    const rnd = mulberry32(seed ^ Math.imul(round + 1, 0x9e3779b1) ^ (terrain * 7919));
    const cards = list.map((_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    return cards;
  };
  const round = Math.floor(at / n);
  const cards = pack(round);
  // The first card of a pack may not repeat the last of the pack before it; only ever swapping the first two keeps
  // every pack's last card where the next one expects it (packs of three or more).
  if (n > 2 && round > 0 && cards[0] === pack(round - 1)[n - 1]) [cards[0], cards[1]] = [cards[1], cards[0]];
  return list[cards[at % n]];
}
