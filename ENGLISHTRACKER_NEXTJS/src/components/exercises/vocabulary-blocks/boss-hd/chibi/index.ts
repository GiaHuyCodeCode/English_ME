import type { BossArchetypeId } from '../../boss-stages';
import type { BossPainter } from '../parts';
import { ainz } from './ainz';
import { akainu } from './akainu';
import { reiner } from './reiner';
import { ashborn } from './ashborn';
import { sukuna } from './sukuna';
import { kokushibo } from './kokushibo';
import { beru } from './beru';
import { kaido } from './kaido';

/** Chibi bosses, drawn in the same build as the new heroes (big head, short body), larger and more imposing than the originals. */
export const CHIBI_BOSSES: Record<BossArchetypeId, BossPainter> = {
  spectral_lich: ainz,
  magma_demon: akainu,
  crimson_juggernaut: reiner,
  shadow_monarch: ashborn,
  curse_king: sukuna,
  six_eyed_swordsman: kokushibo,
  ant_emperor: beru,
  storm_dragon: kaido,
};
