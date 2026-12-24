export type StageId = 'coast' | 'forest' | 'snow';
export type Terrain = 0 | 1 | 2;

/** Everything a stage can scatter beside the road, built from simple shapes and drawn instanced. */
export type PropKind =
  | 'palm' | 'shop' | 'lamp' | 'pine' | 'snowPine' | 'tree' | 'rock' | 'reed' | 'lotus' | 'buoy'
  | 'sailboat' | 'iceberg' | 'arch' | 'tent' | 'cloud' | 'balloon' | 'island' | 'ring' | 'bird'
  // Pieces only the later looks of a stage use.
  | 'tower' | 'stall' | 'lanternLine' | 'lotusLamp' | 'litBoat' | 'skyLantern' | 'litRing'
  | 'umbrella' | 'lighthouse' | 'hut' | 'coral' | 'kite'
  | 'maple' | 'goldTree' | 'hay' | 'windmill'
  | 'mushroom' | 'bigMushroom' | 'glowLotus' | 'mushroomIsle'
  | 'cabin' | 'skiFlag' | 'floePenguin' | 'crystal' | 'iceArch' | 'crystalIsle'
  // Race furniture, placed by hand along every track (see trackside in race-scenery.ts).
  | 'crowd' | 'chevron';

/** The nine looks: every stage has three, and a race draws one of them from data everyone in the room shares. */
export type LookId = 'sunset' | 'festival' | 'lagoon' | 'mist' | 'autumn' | 'firefly' | 'night' | 'dawn' | 'crystal';
export type WeatherKind = 'dust' | 'mist' | 'snow' | 'embers' | 'sparkle' | 'leaves' | 'fireflies';

/** What stands on the horizon behind everything, painted into the sky so it costs no extra draw call. */
export interface Backdrop {
  shape: 'islands' | 'city' | 'hills' | 'peaks' | 'crystals';
  /** Far and near row of the skyline. */
  tones: [string, string];
  /** Sun or moon: degrees round the horizon (0 = the way the race starts) and up from it, size in degrees. */
  disc?: { az: number; el: number; size: number; color: string };
  stars?: number;
  aurora?: [string, string];
}

export interface PropRule {
  kind: PropKind;
  /** Pieces per 100 map units, counting both sides of the road. */
  density: number;
}

export interface StageDef {
  id: StageId;
  look: LookId;
  /** Name of the look, shown when the race starts. */
  lookLabel: string;
  label: string;
  blurb: string;
  /** Sky colour, top then horizon. */
  sky: [string, string];
  fog: string;
  light: { ambient: number; sun: string };
  /** The road surface and the ground beside it for road, water and sky. */
  road: [string, string, string];
  ground: [string, string, string];
  props: Record<Terrain, PropRule[]>;
  night: boolean;
  weather: WeatherKind;
  /** The two colours the kerb alternates between. */
  kerb: [string, string];
  /** Kerbs and lane marks shine by themselves (0..1): for the dark looks. */
  neon: number;
  backdrop: Backdrop;
}

export const STAGE_IDS: StageId[] = ['coast', 'forest', 'snow'];

export const STAGES: Record<StageId, StageDef> = {
  coast: {
    id: 'coast', look: 'sunset', lookLabel: 'Hoàng hôn', label: 'Phố biển hoàng hôn', blurb: 'Nắng cam, dễ nhìn. Hợp người mới.',
    sky: ['#ff9a6b', '#ffe3b0'], fog: '#ffd9b5', light: { ambient: 0.95, sun: '#ffcf9e' },
    road: ['#3a3541', '#a6c8dc', '#fff3e0'], ground: ['#c9a878', '#2a7fb0', '#6fb4d6'],
    props: {
      0: [{ kind: 'palm', density: 5 }, { kind: 'shop', density: 3 }, { kind: 'lamp', density: 4 }, { kind: 'rock', density: 1 }],
      1: [{ kind: 'sailboat', density: 1.5 }, { kind: 'buoy', density: 4 }, { kind: 'rock', density: 1.5 }],
      2: [{ kind: 'cloud', density: 4 }, { kind: 'balloon', density: 1.5 }, { kind: 'ring', density: 1 }, { kind: 'bird', density: 1.5 }],
    },
    night: false, weather: 'dust',
    kerb: ['#e5484d', '#fff6e6'], neon: 0,
    backdrop: { shape: 'islands', tones: ['#f0a98a', '#c9748a'], disc: { az: 12, el: 5, size: 4.5, color: '#fff3c4' } },
  },
  forest: {
    id: 'forest', look: 'mist', lookLabel: 'Sương sớm', label: 'Rừng sương sớm', blurb: 'Xanh dịu, nhiều lớp sương. Thư giãn.',
    sky: ['#bcd8c8', '#eef6ee'], fog: '#d4e6d9', light: { ambient: 0.85, sun: '#fff6d8' },
    road: ['#4a4742', '#8fd0be', '#f2fbff'], ground: ['#4f7a5e', '#1f5f52', '#7fae8c'],
    props: {
      0: [{ kind: 'pine', density: 7 }, { kind: 'tree', density: 4 }, { kind: 'rock', density: 2 }, { kind: 'lamp', density: 1 }],
      1: [{ kind: 'lotus', density: 5 }, { kind: 'arch', density: 0.8 }, { kind: 'reed', density: 4 }, { kind: 'rock', density: 1.5 }],
      2: [{ kind: 'island', density: 1.5 }, { kind: 'cloud', density: 3 }, { kind: 'bird', density: 2 }, { kind: 'ring', density: 1 }],
    },
    night: false, weather: 'mist',
    kerb: ['#d9e3c8', '#6f8f63'], neon: 0,
    backdrop: { shape: 'hills', tones: ['#a9c9ba', '#86b09c'], disc: { az: -20, el: 8, size: 3, color: '#fffdf0' } },
  },
  snow: {
    id: 'snow', look: 'night', lookLabel: 'Đêm cực quang', label: 'Núi tuyết đêm', blurb: 'Tối và lạnh, cực quang phía trên.',
    sky: ['#0c1730', '#1c3254'], fog: '#16284a', light: { ambient: 0.9, sun: '#9fc4ff' },
    road: ['#8c9bb3', '#bfe3ff', '#dff0ff'], ground: ['#dfeaf5', '#1f5280', '#3b5a8c'],
    props: {
      0: [{ kind: 'snowPine', density: 7 }, { kind: 'tent', density: 1.2 }, { kind: 'lamp', density: 3 }, { kind: 'rock', density: 2 }],
      1: [{ kind: 'iceberg', density: 3 }, { kind: 'buoy', density: 2 }, { kind: 'rock', density: 1.5 }],
      2: [{ kind: 'cloud', density: 2.5 }, { kind: 'ring', density: 1.2 }, { kind: 'island', density: 0.8 }],
    },
    night: true, weather: 'snow',
    kerb: ['#4aa3ff', '#eef5fb'], neon: 0.35,
    backdrop: { shape: 'peaks', tones: ['#2a4570', '#1f3760'], disc: { az: 25, el: 9, size: 2.4, color: '#f4f8ff' }, stars: 90, aurora: ['#5ff0c0', '#6f8cff'] },
  },
};

/**
 * The stage of a room. A race made with an older sàn đấu id (or none) still gets one, the same for every player,
 * chosen from the room's seed.
 */
export function stageFor(themeId: string | null | undefined, seed: number): StageDef {
  if (themeId && (STAGE_IDS as string[]).includes(themeId)) return STAGES[themeId as StageId];
  return STAGES[STAGE_IDS[((seed % 3) + 3) % 3]];
}
