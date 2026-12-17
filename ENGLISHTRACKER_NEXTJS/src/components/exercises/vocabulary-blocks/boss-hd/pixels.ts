// One finished 96x72 frame of a boss as raw pixels: the pose, the phase, the wear and the shadow form.
import type { BossArchetypeId } from '../boss-stages';
import { Painter } from './painter';
import { rigFor, type HdPose } from './rig';
import type { BossLook, BossPainter } from './parts';
import { ainz } from './ainz';
import { akainu } from './akainu';
import { reiner } from './reiner';
import { ashborn } from './ashborn';
import { sukuna } from './sukuna';
import { kokushibo } from './kokushibo';
import { beru } from './beru';
import { kaido } from './kaido';
import { CHIBI_BOSSES } from './chibi/index';
import { getPixelStyle } from '../../../../lib/pixel-style';

export const HD_BOSSES: Record<BossArchetypeId, BossPainter> = {
  spectral_lich: ainz,
  magma_demon: akainu,
  crimson_juggernaut: reiner,
  shadow_monarch: ashborn,
  curse_king: sukuna,
  six_eyed_swordsman: kokushibo,
  ant_emperor: beru,
  storm_dragon: kaido,
};

export interface HdLook extends BossLook {
  /** The hidden boss: a black shape with red eyes. */
  shadow?: boolean;
  /** 'new': the chibi bosses; 'old': the original drawings. Defaults to the teacher's choice. */
  style?: 'new' | 'old';
}

export function paintBossPixels(bossId: BossArchetypeId, pose: HdPose, frame: number, look: HdLook): Uint32Array {
  const painter = new Painter();
  const style = look.style ?? getPixelStyle();
  (style === 'new' ? CHIBI_BOSSES[bossId] ?? HD_BOSSES[bossId] : HD_BOSSES[bossId])(painter, rigFor(pose, frame), look);
  if (look.shadow) painter.shadowForm();
  return painter.px;
}
