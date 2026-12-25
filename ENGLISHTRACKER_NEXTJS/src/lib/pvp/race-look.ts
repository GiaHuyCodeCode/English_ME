import { mulberry32 } from './race-map';
import { STAGES, stageFor, type LookId, type StageDef, type StageId } from './race-stage';
import { seedFor } from './seed';

/**
 * The other faces of the three stages: another time of day, season or place, with its own trackside, obstacles, sky
 * and weather. The server only knows the stage, so a look is drawn on the client from what everyone in the room has.
 */
const EXTRA: Record<Exclude<LookId, 'sunset' | 'mist' | 'night'>, StageDef> = {
  festival: {
    ...STAGES.coast, look: 'festival', lookLabel: 'Đêm hội đèn lồng',
    sky: ['#141036', '#5b2d6e'], fog: '#3a2358', light: { ambient: 0.75, sun: '#c9b8ff' },
    road: ['#33304f', '#2f6f9e', '#6a5aa8'], ground: ['#4a3a5e', '#173a66', '#3a2f6e'],
    props: {
      0: [{ kind: 'tower', density: 3 }, { kind: 'stall', density: 4 }, { kind: 'lanternLine', density: 0.8 }, { kind: 'palm', density: 3 }],
      1: [{ kind: 'litBoat', density: 2 }, { kind: 'lotusLamp', density: 7 }, { kind: 'lanternLine', density: 0.4 }],
      2: [{ kind: 'skyLantern', density: 7 }, { kind: 'cloud', density: 3 }, { kind: 'litRing', density: 1 }],
    },
    night: true, weather: 'embers', kerb: ['#ff5c7a', '#ffd166'], neon: 0.7,
    backdrop: { shape: 'city', tones: ['#33225c', '#241844'], disc: { az: -18, el: 8, size: 3.2, color: '#ffeec2' }, stars: 70 },
  },
  lagoon: {
    ...STAGES.coast, look: 'lagoon', lookLabel: 'Trưa biển xanh',
    sky: ['#2fa8f0', '#c8f1ff'], fog: '#bdeaf7', light: { ambient: 1.05, sun: '#fffbe8' },
    road: ['#6d7480', '#7fe3dc', '#ffffff'], ground: ['#f6e2ae', '#19b5bf', '#5cc4ee'],
    props: {
      0: [{ kind: 'palm', density: 5 }, { kind: 'umbrella', density: 5 }, { kind: 'hut', density: 1.5 }, { kind: 'lighthouse', density: 0.6 }],
      1: [{ kind: 'hut', density: 1.5 }, { kind: 'coral', density: 5 }, { kind: 'sailboat', density: 1.5 }, { kind: 'buoy', density: 2 }],
      2: [{ kind: 'kite', density: 3 }, { kind: 'cloud', density: 5 }, { kind: 'ring', density: 1 }, { kind: 'balloon', density: 1 }],
    },
    weather: 'dust', kerb: ['#ff7a45', '#ffffff'], neon: 0,
    backdrop: { shape: 'islands', tones: ['#8fd3e0', '#4fae9a'], disc: { az: 30, el: 11, size: 3, color: '#ffffff' } },
  },
  autumn: {
    ...STAGES.forest, look: 'autumn', lookLabel: 'Mùa lá đỏ',
    sky: ['#7fb6dc', '#fde9c8'], fog: '#f6dfb9', light: { ambient: 0.95, sun: '#ffe2b0' },
    road: ['#5a4a42', '#7fb9c9', '#fff4e0'], ground: ['#c78a3e', '#2f7f93', '#d9a86a'],
    props: {
      0: [{ kind: 'maple', density: 7 }, { kind: 'goldTree', density: 5 }, { kind: 'hay', density: 2 }, { kind: 'windmill', density: 0.6 }],
      1: [{ kind: 'maple', density: 3 }, { kind: 'reed', density: 5 }, { kind: 'arch', density: 0.8 }, { kind: 'rock', density: 1.5 }],
      2: [{ kind: 'balloon', density: 3 }, { kind: 'island', density: 1.5 }, { kind: 'cloud', density: 3 }, { kind: 'ring', density: 1 }],
    },
    weather: 'leaves', kerb: ['#b5402a', '#ffe9c4'], neon: 0,
    backdrop: { shape: 'hills', tones: ['#d8a878', '#b8683c'], disc: { az: 16, el: 7, size: 3.4, color: '#fff6da' } },
  },
  firefly: {
    ...STAGES.forest, look: 'firefly', lookLabel: 'Rừng nấm phát sáng',
    sky: ['#0a1230', '#1d4a5c'], fog: '#143646', light: { ambient: 0.7, sun: '#9fd8ff' },
    road: ['#3b3a5c', '#2b8f8a', '#4a5fa0'], ground: ['#1f4a44', '#0f3f50', '#27427a'],
    props: {
      0: [{ kind: 'bigMushroom', density: 3 }, { kind: 'mushroom', density: 7 }, { kind: 'pine', density: 5 }, { kind: 'rock', density: 1 }],
      1: [{ kind: 'glowLotus', density: 7 }, { kind: 'reed', density: 3 }, { kind: 'bigMushroom', density: 1.5 }],
      2: [{ kind: 'mushroomIsle', density: 3 }, { kind: 'cloud', density: 2.5 }, { kind: 'litRing', density: 1 }],
    },
    night: true, weather: 'fireflies', kerb: ['#4ef0c8', '#b48cff'], neon: 0.75,
    backdrop: { shape: 'hills', tones: ['#1a3f56', '#123044'], disc: { az: -24, el: 9, size: 3.6, color: '#dff6ff' }, stars: 80 },
  },
  dawn: {
    ...STAGES.snow, look: 'dawn', lookLabel: 'Bình minh hồng',
    sky: ['#7fa8ea', '#ffd7dc'], fog: '#fbdde4', light: { ambient: 1, sun: '#ffe0d0' },
    road: ['#7f8fae', '#a4dcf2', '#ffffff'], ground: ['#fbf4fa', '#5aa6d0', '#a9c6ee'],
    props: {
      0: [{ kind: 'snowPine', density: 6 }, { kind: 'cabin', density: 2 }, { kind: 'skiFlag', density: 5 }, { kind: 'rock', density: 1 }],
      1: [{ kind: 'floePenguin', density: 4 }, { kind: 'iceberg', density: 3 }, { kind: 'buoy', density: 2 }],
      2: [{ kind: 'cloud', density: 5 }, { kind: 'balloon', density: 2 }, { kind: 'ring', density: 1 }],
    },
    night: false, weather: 'snow', kerb: ['#ff6b8a', '#ffffff'], neon: 0,
    backdrop: { shape: 'peaks', tones: ['#c9c3e6', '#a3a6d6'], disc: { az: -10, el: 4.5, size: 4, color: '#fff4dc' } },
  },
  crystal: {
    ...STAGES.snow, look: 'crystal', lookLabel: 'Thung lũng pha lê',
    sky: ['#1b0f3d', '#4b3a9e'], fog: '#33287a', light: { ambient: 0.8, sun: '#d6c4ff' },
    road: ['#4d4a86', '#5a8fe0', '#a99bf5'], ground: ['#6a62b8', '#2a3f9a', '#4a3f96'],
    props: {
      0: [{ kind: 'crystal', density: 8 }, { kind: 'iceArch', density: 0.8 }, { kind: 'rock', density: 2 }],
      1: [{ kind: 'iceberg', density: 3 }, { kind: 'crystal', density: 4 }, { kind: 'glowLotus', density: 3 }],
      2: [{ kind: 'crystalIsle', density: 3 }, { kind: 'cloud', density: 2 }, { kind: 'litRing', density: 1.2 }],
    },
    weather: 'sparkle', kerb: ['#7df3ff', '#ff8ce6'], neon: 0.75,
    backdrop: { shape: 'crystals', tones: ['#5a48b8', '#3c2f88'], disc: { az: 20, el: 9, size: 3, color: '#ffe3ff' }, stars: 110, aurora: ['#ff8ce6', '#7df3ff'] },
  },
};

/** The three looks of each stage; the first is the stage as it has always been. */
export const LOOKS: Record<StageId, StageDef[]> = {
  coast: [STAGES.coast, EXTRA.festival, EXTRA.lagoon],
  forest: [STAGES.forest, EXTRA.autumn, EXTRA.firefly],
  snow: [STAGES.snow, EXTRA.dawn, EXTRA.crystal],
};

export interface RoomRaceData { code: string; themeId?: string | null; song?: { id: string } | null }

/**
 * One number for one race, the same on every screen of the room. The stage and the song are in it because the server
 * draws them again when a room set to chance plays another game: the next race then gets another road too.
 */
export function raceSeed(room: RoomRaceData): number {
  return seedFor(`${room.code}|${room.themeId ?? ''}|${room.song?.id ?? ''}`);
}

/** The stage of a room, wearing the look drawn for this race. */
export function lookFor(room: RoomRaceData): StageDef {
  const looks = LOOKS[stageFor(room.themeId, seedFor(room.code)).id];
  return looks[Math.floor(mulberry32(raceSeed(room) ^ 0x100c)() * looks.length)];
}
