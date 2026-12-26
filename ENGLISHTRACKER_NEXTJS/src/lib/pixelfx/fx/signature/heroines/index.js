// The signature payoffs of the 50 heroines (#101-#150): one drawing per star that no other hero shares.
export * from "./frost.js";
export * from "./earth.js";
export * from "./water.js";
export * from "./time.js";
export * from "./tech.js";
export * from "./bloom.js";
export * from "./stage.js";
export * from "./arcane.js";
export * from "./blade.js";
export * from "./flare.js";
export * from "./blood.js";
export * from "./marks.js";
export * from "./first-star.js";
export * from "./frost-dances.js";
export * from "./knight-dances.js";
export * from "./sniper-dances.js";
export * from "./zenin-dances.js";
export * from "./fan-a-dances.js";
export * from "./fan-b-dances.js";
export * from "./fan-c-dances.js";
export * from "./fan-d-dances.js";
export * from "./fan-e-dances.js";
export * from "./nhom3.js";
export * from "./d1-a.js";
export * from "./d1-b.js";
export * from "./d1-d.js";
export * from "./d2-a.js";
export * from "./d2-b.js";
export * from "./d2-c.js";
export * from "./b9-a.js";
export * from "./b9-b.js";
export * from "./b9-c.js";

// Batch 8 (heroes 106-120): own payoffs, and redraws of the pictures that did not say whose they were.
import * as all from "./index.js";
import { redrawBatch8 } from "./b8.js";
redrawBatch8(all);
export { giantMaidenStar2, slugHokageStar2, obsidianGuardianStar4, quantumBunnyStar2, timeRebelStar2, clockSpiritStar2, goddessHopeStar2, hydroActressStar3, stormNavigatorStar3, waterGoddessStar4, waterKingMageStar3, autoMemoryDollStar4, cyborgEighteenStar3 } from "./b8.js";

// Second look at heroes 101-150: payoffs and finishers that still did not name their hero.
import { redrawF3 } from "./f3.js";
redrawF3(all);
