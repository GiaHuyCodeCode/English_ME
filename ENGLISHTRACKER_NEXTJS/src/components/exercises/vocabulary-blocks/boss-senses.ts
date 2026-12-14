// Each boss bends one sense: how the word is heard or how the meaning is read. Pure data and helpers; the battle
// reads it per word. Rules only change what the player perceives, never the score, and the player can switch them off
// (cue-rules.ts `senseRules`). Browser speech cannot be filtered, so the audio rules are speed and replay limits only.
import type { BossArchetypeId } from './boss-stages';

export type MeaningVeil = 'none' | 'hide' | 'blur' | 'while-listening';

export interface BossSense {
  id: string;
  name: string;
  /** One line for the player: what this boss does to the senses. */
  hint: string;
  /** Multiplies the speech rate (1 = normal). */
  rate: number;
  /** How the meaning is veiled when a word appears. */
  veil: MeaningVeil;
  /** Milliseconds the veil lasts for 'hide' and 'blur'. */
  veilMs: number;
  /** The word is heard once: no replay. */
  noReplay: boolean;
  /** The phonetic hint is sealed. */
  noHint: boolean;
}

const NONE = { rate: 1, veil: 'none', veilMs: 0, noReplay: false, noHint: false } as const;

export const BOSS_SENSES: Record<BossArchetypeId, BossSense> = {
  spectral_lich: { ...NONE, id: 'whisper', name: 'Thì thầm', hint: 'Giọng đọc nhanh hơn, như lời thì thầm.', rate: 1.2 },
  magma_demon: { ...NONE, id: 'heat', name: 'Hơi nóng', hint: 'Nghĩa nhòe đi một lúc rồi mới rõ.', veil: 'blur', veilMs: 1500 },
  crimson_juggernaut: { ...NONE, id: 'shield', name: 'Khiên', hint: 'Chỉ nghe được một lần, không nghe lại.', noReplay: true },
  shadow_monarch: { ...NONE, id: 'shadow', name: 'Bóng tối', hint: 'Nghĩa bị che trong 2 giây đầu.', veil: 'hide', veilMs: 2000 },
  curse_king: { ...NONE, id: 'seal', name: 'Ấn chú', hint: 'Gợi ý phiên âm bị phong ấn.', noHint: true },
  six_eyed_swordsman: { ...NONE, id: 'moon', name: 'Trăng máu', hint: 'Giọng nhanh hơn một chút, nghĩa nhòe trong giây đầu.', rate: 1.1, veil: 'blur', veilMs: 1000 },
  ant_emperor: { ...NONE, id: 'swarm', name: 'Bầy kiến', hint: 'Nghĩa bị che khi từ đang được đọc.', veil: 'while-listening' },
  storm_dragon: { ...NONE, id: 'storm', name: 'Bão', hint: 'Giọng đọc rất nhanh.', rate: 1.25 },
};

export function senseFor(boss: BossArchetypeId | undefined): BossSense | null {
  return boss ? BOSS_SENSES[boss] ?? null : null;
}

/** The meaning's veil right now: `sinceMs` since the word appeared, `listening` while its audio plays. */
export function veilNow(sense: BossSense | null, sinceMs: number, listening: boolean): 'none' | 'hide' | 'blur' {
  if (!sense) return 'none';
  if (sense.veil === 'while-listening') return listening ? 'hide' : 'none';
  if (sense.veil === 'none' || sinceMs >= sense.veilMs) return 'none';
  return sense.veil;
}
