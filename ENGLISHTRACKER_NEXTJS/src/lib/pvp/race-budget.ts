export type Tier = 'high' | 'low';

export interface SceneBudget {
  /** Highest device-pixel ratio the canvas may use. */
  dpr: number;
  /** Share of the stage's decoration density drawn, 0..1. */
  propScale: number;
  /** Rain, snow and dust particles on or off. */
  weather: boolean;
  /** Most pieces of any one kind of scenery kept for the whole road. */
  maxPerKind: number;
  /** Puffs of tyre smoke or spray behind each racer. */
  puffs: number;
}

/** What a scene may spend: a phone or weak device gets fewer props, no particles and a lower pixel ratio. */
export function sceneBudget(tier: Tier): SceneBudget {
  return tier === 'low'
    ? { dpr: 1, propScale: 0.4, weather: false, maxPerKind: 160, puffs: 6 }
    : { dpr: 1.5, propScale: 1, weather: true, maxPerKind: 400, puffs: 14 };
}
