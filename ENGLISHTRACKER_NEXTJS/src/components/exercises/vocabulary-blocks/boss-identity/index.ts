// Each boss's five moves and two ultimates (first and second phase), as data for the pixel-effect worker. Moves
// take their ideas and names from the characters the bosses are inspired by (Overlord, One Piece, Attack on
// Titan, Solo Leveling, Jujutsu Kaisen, Demon Slayer); every effect is drawn by us.
import { c, u, type FxCue, type UltiPhase } from '../hero-identity/types';
import type { BossSkillId, BossUltimateId } from '../combat-engine';
import type { PixelFxId } from '../pixel-fx-catalog';
import type { BossArchetypeId } from '../boss-stages';

export type Colors = readonly [string, string, string];

/** The arena around a boss move: drawn on the main thread under the pixel effects (boss-stage.ts). */
export type BossStageKind =
  | 'clock' | 'pillar' | 'melt' | 'rain' | 'quake' | 'charge' | 'army' | 'drain'
  | 'shrine' | 'worldcut' | 'moons' | 'eclipse' | 'bite' | 'swarm' | 'haki' | 'breath';

export interface BossMove {
  name: string;
  /** Main, accent, white-hot core. */
  colors: Colors;
  /** What each blow leaves on the hero. */
  hit: PixelFxId;
  /** start: 0..1 of the exchange. */
  cast: readonly UltiPhase[];
}

export interface BossUltimate extends BossMove {
  stage: BossStageKind;
}

/** Cue on the hero (the target), from the boss's hand (thrown or breathed), under the hero, or across the arena. */
const hero = (start: number, fx: PixelFxId, o: Omit<FxCue, 'fx' | 'at'> = {}) => u(start, fx, o);
const boss = (start: number, fx: PixelFxId, o: Omit<FxCue, 'fx' | 'at'> = {}) => u(start, fx, { ...o, at: 'hero' });
const floor = (start: number, fx: PixelFxId, o: Omit<FxCue, 'fx' | 'at'> = {}) => u(start, fx, { ...o, at: 'floor' });
const screen = (start: number, fx: PixelFxId, o: Omit<FxCue, 'fx' | 'at'> = {}) => u(start, fx, { ...o, at: 'screen' });
/** Flies from the boss to the hero. */
const shot = (start: number, fx: PixelFxId, o: Omit<FxCue, 'fx' | 'at' | 'travel'> = {}) => u(start, fx, { fit: 0.28, ...o, travel: true });
const own = { palette: 'own' } as const;

const move = (name: string, colors: Colors, hit: PixelFxId, ...cast: UltiPhase[]): BossMove => ({ name, colors, hit, cast });
const ulti = (name: string, colors: Colors, stage: BossStageKind, hit: PixelFxId, ...cast: UltiPhase[]): BossUltimate => ({ name, colors, stage, hit, cast });

// Overlord — Ainz Ooal Gown
const ICE_DEATH: Colors = ['#0e7490', '#22d3ee', '#ecfeff'];
const BONE_GOLD: Colors = ['#854d0e', '#facc15', '#fefce8'];
const VOID_VIOLET: Colors = ['#4c1d95', '#a78bfa', '#f5f3ff'];
// One Piece — Akainu
const MAGMA: Colors = ['#b91c1c', '#f97316', '#fde047'];
const MAGMA_DEEP: Colors = ['#450a0a', '#dc2626', '#fb923c'];
// Attack on Titan — Reiner
const ARMOR: Colors = ['#7f1d1d', '#ef4444', '#fecaca'];
const TITAN_GOLD: Colors = ['#92400e', '#fbbf24', '#ffffff'];
// Solo Leveling — Ashborn, Beru
const SHADOW: Colors = ['#3b0764', '#a855f7', '#f5f3ff'];
const SHADOW_DEEP: Colors = ['#1e1b4b', '#6366f1', '#e0e7ff'];
const ANT: Colors = ['#365314', '#84cc16', '#ecfccb'];
const VENOM: Colors = ['#3f6212', '#bef264', '#ffffff'];
// Jujutsu Kaisen — Sukuna
const CURSE: Colors = ['#9f1239', '#f43f5e', '#ffffff'];
const FUGA: Colors = ['#c2410c', '#f97316', '#fef9c3'];
// Demon Slayer — Kokushibo
const MOON: Colors = ['#6b21a8', '#c084fc', '#fdf4ff'];
const BLOOD_MOON: Colors = ['#4a044e', '#f43f5e', '#ffffff'];
// One Piece — Kaido
const STORM: Colors = ['#0369a1', '#38bdf8', '#fef08a'];
const HAKI: Colors = ['#450a0a', '#ef4444', '#fecaca'];

export const BOSS_MOVE_DATA: Record<BossSkillId, BossMove> = {
  soulReap: move('HIỆN THỰC TRẢM', ICE_DEATH, 'swordSlash', boss(0, 'spellCharge'), hero(0.3, 'scytheReap', { fit: 0.4 }), hero(0.62, 'heavyCleave', { fit: 0.3 })),
  azurePhantomBolt: move('LONG LÔI LIÊN HOÀN', STORM, 'zapHit', boss(0, 'spellCharge'), shot(0.24, 'chainLightning'), hero(0.4, 'zapHit', { fit: 0.45 })),
  necroticNova: move('HẮC ĐỘNG', VOID_VIOLET, 'soulDrain', shot(0.1, 'voidOrb', { dy: 46 }), hero(0.34, 'blackHole', { dy: 46, fit: 0.55 })),
  graspHeart: move('TÓM TIM', HAKI, 'bluntHit', boss(0, 'hexSigil'), hero(0.28, 'graspingHands', { fit: 0.55 }), hero(0.66, 'soulDrain', { fit: 0.3 })),
  summonUndead: move('TRIỆU HỒI VONG BINH', ICE_DEATH, 'hitSpark', boss(0, 'spellCharge'), floor(0.14, 'summonRise', { dx: 16, fit: 0.45 }), hero(0.34, 'necroSkulls', { fit: 0.5 })),

  magmaClaw: move('ĐẠI PHÚN HỎA', MAGMA, 'bluntHit', boss(0, 'spellCharge'), shot(0.16, 'fireball', own), hero(0.38, 'flamePillar', { ...own, fit: 0.5 })),
  infernoManeRoar: move('KHUYỂN CẮN HỒNG LIÊN', MAGMA, 'bluntHit', boss(0.1, 'fireBreath', { fit: 0.45 }), hero(0.4, 'spiritFlame', { fit: 0.45 })),
  volcanicEruption: move('HỎA SƠN PHÚN XUẤT', MAGMA_DEEP, 'bluntHit', floor(0.24, 'geyser', { fit: 0.5 }), floor(0.46, 'flamePillar', { ...own, fit: 0.45 })),
  meigoHound: move('MINH CẨU', MAGMA_DEEP, 'bluntHit', boss(0, 'fireRing', { fit: 0.35 }), hero(0.32, 'flamethrower', { fit: 0.35 }), hero(0.62, 'smallExplosion', { ...own, fit: 0.32 })),
  magmaKick: move('CƯỚC DUNG NHAM', MAGMA, 'bluntHit', floor(0.2, 'quake', { fit: 0.4 }), hero(0.42, 'spinSlash', { fit: 0.35 }), floor(0.66, 'flamePillar', { ...own, fit: 0.32 })),

  shieldRam: move('VAI THIẾT GIÁP', ARMOR, 'bluntHit', boss(0, 'poof', { fit: 0.3 }), hero(0.42, 'heavyLanding', { ...own, fit: 0.45 })),
  runeGauntletSmash: move('THIẾT QUYỀN ĐỊA CHẤN', ARMOR, 'critHit', hero(0.4, 'hammerSmash', { fit: 0.4 }), floor(0.58, 'earthSpike', { ...own, fit: 0.4 })),
  crimsonOverdrive: move('NÉM ĐÁ TẢNG', ARMOR, 'bluntHit', shot(0.14, 'boulder', own), floor(0.5, 'dirtExplosion', { ...own, fit: 0.45 })),
  quakeStomp: move('CHẤN ĐỊA CƯỚC', TITAN_GOLD, 'bluntHit', floor(0.12, 'quake', { dx: 40, fit: 0.4 }), floor(0.42, 'earthSpike', { ...own, fit: 0.45 })),
  hardenCounter: move('CỨNG HÓA PHẢN ĐÒN', TITAN_GOLD, 'critHit', boss(0, 'iceCrystal', { fit: 0.35 }), hero(0.34, 'meleeUppercut', { fit: 0.35 }), hero(0.62, 'parry', { fit: 0.32 })),

  shadowLegion: move('ĐẠO QUÂN BÓNG TỐI', SHADOW, 'hitSpark', floor(0.1, 'summonRise', { dx: 18, fit: 0.45 }), hero(0.34, 'shadowTendrils', { fit: 0.5 })),
  shadowExchange: move('HOÁN ĐỔI BÓNG', SHADOW, 'swordSlash', boss(0, 'poof', { fit: 0.3 }), hero(0.28, 'poof', { fit: 0.3 }), hero(0.36, 'daggerFlurry', { fit: 0.4 })),
  rulerAuthority: move('QUYỀN NĂNG THỐNG TRỊ', VOID_VIOLET, 'bluntHit', floor(0.08, 'hexSigil', { dy: 24, fit: 0.45 }), hero(0.44, 'groundSlam', { fit: 0.45 })),
  twinFangs: move('SONG ĐOẢN KIẾM', SHADOW_DEEP, 'swordSlash', hero(0.3, 'daggerFlurry', { fit: 0.35 }), hero(0.52, 'doubleSlash', { fit: 0.35 })),
  shadowClaws: move('ẢNH TRẢO', SHADOW_DEEP, 'hitSpark', floor(0.14, 'shadowFlames', { fit: 0.45 }), floor(0.36, 'graspingHands', { fit: 0.5 })),

  curseCleave: move('BÁT · TRẢM', CURSE, 'swordSlash', hero(0.3, 'doubleSlash', { fit: 0.35 }), hero(0.6, 'heavyCleave', { fit: 0.35 })),
  dismantleGrid: move('GIẢI · PHÂN TÁCH', CURSE, 'swordSlash', shot(0.16, 'energyDisc'), hero(0.38, 'doubleSlash', { dy: -10, fit: 0.35 }), hero(0.52, 'doubleSlash', { dy: 6, fit: 0.35 })),
  flameArrow: move('KHAI · HỎA TIỄN', FUGA, 'bluntHit', boss(0, 'spiritFlame', { fit: 0.35 }), shot(0.22, 'fireball', own), hero(0.62, 'flamePillar', { ...own, fit: 0.35 })),
  spiderWeb: move('TRI CHU TỌA', CURSE, 'hitSpark', floor(0.08, 'hexSigil', { dy: 24, fit: 0.5 }), floor(0.38, 'rootSnare', { fit: 0.45 })),
  fourArmRush: move('TỨ TÝ LOẠN VŨ', CURSE, 'bluntHit', hero(0.32, 'clawSwipe', { fit: 0.3 }), hero(0.5, 'daggerFlurry', { fit: 0.35 })),

  moonCrescent: move('NHẤT HÌNH · ÁM NGUYỆT', MOON, 'swordSlash', shot(0.14, 'energyDisc'), hero(0.38, 'swordSlash', { fit: 0.35 })),
  moonDragonTail: move('LỤC HÌNH · CÔ NGUYỆT', MOON, 'swordSlash', shot(0.12, 'energyDisc', { dy: -8 }), hero(0.4, 'spinSlash', { fit: 0.45 })),
  crescentFlurry: move('NGŨ HÌNH · NGUYỆT PHÁCH', MOON, 'swordSlash', hero(0.3, 'doubleSlash', { fit: 0.3 }), hero(0.46, 'spinSlash', { fit: 0.35 })),
  catastropheMoon: move('THẬP TỨ HÌNH · THIÊN MÃN', MOON, 'swordSlash', shot(0.08, 'energyDisc', { dy: -14 }), shot(0.18, 'energyDisc', { dy: 6 }), hero(0.4, 'spinSlash', { fit: 0.45 })),
  drawSlash: move('BẠT ĐAO TRẢM', BLOOD_MOON, 'critHit', boss(0, 'spellCharge', { fit: 0.3 }), hero(0.34, 'heavyCleave', { fit: 0.4 })),

  antRush: move('BỔ NHÀO HẮC KIẾN', ANT, 'bluntHit', boss(0, 'poof', { fit: 0.3 }), hero(0.38, 'heavyLanding', { ...own, fit: 0.4 })),
  clawFrenzy: move('LOẠN TRẢO', ANT, 'hitSpark', hero(0.34, 'clawSwipe', { fit: 0.3 }), hero(0.46, 'daggerFlurry', { fit: 0.35 })),
  royalRoar: move('VƯƠNG HỐNG', VENOM, 'bluntHit', boss(0.06, 'empBlast', { fit: 0.5 }), hero(0.42, 'quake', { fit: 0.4 })),
  shockWave: move('SÓNG XUNG KÍCH', VENOM, 'bluntHit', shot(0.14, 'energyDisc'), hero(0.36, 'empBlast', { fit: 0.45 })),
  venomClaw: move('ĐỘC TRẢO TÊ LIỆT', VENOM, 'hitSpark', hero(0.32, 'clawSwipe', { fit: 0.35 }), hero(0.46, 'acidSplash', { ...own, fit: 0.45 })),

  dragonThunder: move('BÁ KHÍ BÁ VƯƠNG', HAKI, 'zapHit', boss(0, 'empBlast', { fit: 0.4 }), hero(0.34, 'lightningStrike', { fit: 0.45 })),
  thunderBagua: move('LÔI MINH BÁT QUÁI', STORM, 'zapHit', boss(0, 'spellCharge', { fit: 0.35 }), hero(0.36, 'hammerSmash', { fit: 0.4 })),
  dragonTwister: move('LONG QUYỂN PHONG', STORM, 'hitSpark', shot(0.14, 'tornado', { fit: 0.4 }), hero(0.52, 'zapHit', { fit: 0.35 })),
  boroBlast: move('HƠI THỞ HỦY DIỆT', FUGA, 'bluntHit', boss(0, 'spellCharge'), boss(0.22, 'fireBreath', { fit: 0.4 }), hero(0.62, 'smallExplosion', { ...own, fit: 0.32 })),
  clubSweep: move('QUÉT CHÙY', STORM, 'bluntHit', hero(0.4, 'spearSweep', { fit: 0.4 }), floor(0.66, 'quake', { fit: 0.3 })),
};

/** Per boss: the first-phase ultimate, then the one it fires once half its armour is gone. */
export const BOSS_ULTI_DATA: Record<BossUltimateId, readonly [BossUltimate, BossUltimate]> = {
  deathKnell: [
    ulti('ĐÍCH ĐẾN LÀ CÁI CHẾT', BONE_GOLD, 'clock', 'soulDrain',
      boss(0.03, 'magicCircle', { fit: 0.8 }), boss(0.2, 'spiritFlame'), hero(0.48, 'graspingHands', { fit: 0.8 }),
      hero(0.68, 'voidOrb', { dy: 46, fit: 0.6 }), hero(0.82, 'darkExplosion', { ...own, fit: 0.38 })),
    ulti('THIÊN THẦN SA NGÃ', HAKI, 'pillar', 'hitSpark',
      boss(0.03, 'spellCharge', { fit: 0.7 }), floor(0.22, 'runeCircle', { fit: 0.7 }), floor(0.48, 'holyPillar', { ...own, fit: 0.7 }),
      hero(0.66, 'sunburst', { ...own, fit: 0.5 }), hero(0.82, 'smite', { ...own, fit: 0.38 })),
  ],
  meteorVolcano: [
    ulti('LƯU TINH HỎA SƠN', MAGMA, 'rain', 'bluntHit',
      boss(0.03, 'fireRing', { fit: 0.7 }), boss(0.2, 'flamethrower', { fit: 0.5 }), hero(0.42, 'meteor', { ...own, dx: -18, fit: 0.55 }),
      hero(0.56, 'meteor', { ...own, dx: 14, fit: 0.55 }), hero(0.7, 'meteor', { ...own, fit: 0.55 }), floor(0.84, 'flamePillar', { ...own, fit: 0.35 })),
    ulti('ĐẠI ĐỊA MINH CẨU', MAGMA_DEEP, 'melt', 'bluntHit',
      boss(0.03, 'spiritFlame', { fit: 0.8 }), floor(0.25, 'geyser', { dx: 24, fit: 0.6 }), floor(0.48, 'flamePillar', { ...own, fit: 0.55 }),
      hero(0.64, 'fireTornado', { ...own, fit: 0.55 }), floor(0.82, 'dirtExplosion', { ...own, fit: 0.38 })),
  ],
  titanFall: [
    ulti('TITAN THIẾT GIÁP', TITAN_GOLD, 'quake', 'bluntHit',
      boss(0.03, 'lightningStrike', { ...own, fit: 0.55 }), boss(0.16, 'spellCharge', { fit: 0.5 }), floor(0.34, 'quake', { dx: 40, fit: 0.5 }),
      hero(0.48, 'groundSlam', { ...own, fit: 0.6 }), floor(0.68, 'earthSpike', { ...own, fit: 0.5 }), hero(0.82, 'heavyLanding', { ...own, fit: 0.38 })),
    ulti('GIÁP QUÁ TẢI', ARMOR, 'charge', 'critHit',
      boss(0.04, 'smokeBomb', { ...own, fit: 0.55 }), shot(0.34, 'boulder', { ...own, fit: 0.5 }), hero(0.5, 'heavyLanding', { ...own, fit: 0.5 }),
      hero(0.62, 'hammerSmash', { fit: 0.4 }), floor(0.72, 'quake', { fit: 0.4 }), floor(0.82, 'dirtExplosion', { ...own, fit: 0.38 })),
  ],
  ariseLegion: [
    ulti('TRỖI DẬY!', SHADOW, 'army', 'swordSlash',
      floor(0.04, 'shadowFlames', { fit: 0.8 }), floor(0.18, 'summonRise', { dx: 34, fit: 0.7 }), floor(0.28, 'summonRise', { dx: 64, fit: 0.7 }),
      floor(0.46, 'shadowTendrils', { fit: 0.6 }), hero(0.62, 'daggerFlurry', { fit: 0.4 }), hero(0.82, 'darkExplosion', { ...own, fit: 0.38 })),
    ulti('LÃNH ĐỊA BÓNG', SHADOW_DEEP, 'drain', 'hitSpark',
      boss(0.04, 'eclipse', { fit: 0.9 }), floor(0.3, 'runeCircle', { fit: 0.7 }), hero(0.48, 'graspingHands', { fit: 0.6 }),
      hero(0.66, 'voidOrb', { dy: 46, fit: 0.5 }), hero(0.82, 'darkExplosion', { ...own, fit: 0.38 })),
  ],
  malevolentShrine: [
    ulti('PHỤC MA NGỰ TRÙ TỬ', CURSE, 'shrine', 'swordSlash',
      floor(0.05, 'runeCircle', { fit: 0.8 }), hero(0.34, 'doubleSlash', { fit: 0.4 }), hero(0.48, 'spinSlash', { fit: 0.4 }),
      hero(0.6, 'heavyCleave', { fit: 0.4 }), hero(0.7, 'doubleSlash', { dy: -8, fit: 0.4 }), hero(0.82, 'critHit', { fit: 0.38 })),
    ulti('THẾ GIỚI TRẢM', BLOOD_MOON, 'worldcut', 'swordSlash',
      boss(0.04, 'spiritFlame', { fit: 0.8 }), boss(0.26, 'spellCharge', { fit: 0.6 }), hero(0.5, 'heavyCleave', { fit: 0.45 }),
      hero(0.6, 'darkExplosion', { ...own, fit: 0.55 }), hero(0.82, 'smallExplosion', { ...own, fit: 0.38 })),
  ],
  moonbowCascade: [
    ulti('NGUYỆT HỒNG', MOON, 'moons', 'swordSlash',
      boss(0.04, 'spellCharge', { fit: 0.6 }), shot(0.3, 'energyDisc', { dy: -10, fit: 0.4 }), hero(0.48, 'doubleSlash', { fit: 0.4 }),
      hero(0.6, 'spinSlash', { fit: 0.4 }), hero(0.7, 'doubleSlash', { dx: -14, fit: 0.4 }), hero(0.82, 'iceShatter', { fit: 0.38 })),
    ulti('HUYẾT NGUYỆT VŨ', BLOOD_MOON, 'eclipse', 'swordSlash',
      boss(0.04, 'eclipse', { fit: 0.9 }), hero(0.42, 'spinSlash', { fit: 0.4 }), hero(0.52, 'doubleSlash', { dx: 12, fit: 0.4 }),
      hero(0.62, 'spinSlash', { dy: -12, fit: 0.4 }), hero(0.72, 'heavyCleave', { fit: 0.4 }), hero(0.82, 'darkExplosion', { ...own, fit: 0.38 })),
  ],
  swarmApocalypse: [
    ulti('BẠO THỰC', VENOM, 'bite', 'bluntHit',
      boss(0.04, 'soulDrain', { fit: 0.9 }), boss(0.24, 'spellCharge', { fit: 0.6 }), hero(0.46, 'clawSwipe', { fit: 0.45 }),
      hero(0.55, 'acidSplash', { ...own, fit: 0.5 }), hero(0.68, 'darkExplosion', { fit: 0.45 }), hero(0.82, 'sporeBurst', { fit: 0.38 })),
    ulti('VẠN KIẾN TRIỀU', ANT, 'swarm', 'hitSpark',
      boss(0.04, 'empBlast', { fit: 0.7 }), floor(0.28, 'quake', { dx: 30, fit: 0.6 }), floor(0.46, 'earthSpike', { ...own, fit: 0.55 }),
      hero(0.62, 'clawSwipe', { fit: 0.4 }), hero(0.72, 'daggerFlurry', { fit: 0.4 }), hero(0.82, 'acidSplash', { ...own, fit: 0.38 })),
  ],
  boroBreath: [
    ulti('RAGNARAKU', HAKI, 'haki', 'zapHit',
      boss(0.04, 'spellCharge', { fit: 0.6 }), boss(0.2, 'stormCloud', { fit: 0.7 }), hero(0.46, 'hammerSmash', { fit: 0.45 }),
      hero(0.52, 'lightningStrike', { ...own, fit: 0.45 }), floor(0.66, 'quake', { fit: 0.4 }), floor(0.82, 'dirtExplosion', { ...own, fit: 0.38 })),
    ulti('LONG TỨC DIỆT', FUGA, 'breath', 'bluntHit',
      boss(0.04, 'spellCharge', { fit: 0.9 }), boss(0.42, 'fireBreath', { fit: 0.8 }), shot(0.48, 'plasmaShot', { fit: 0.3 }),
      floor(0.6, 'flamePillar', { ...own, fit: 0.5 }), hero(0.82, 'plasmaExplosion', { ...own, fit: 0.38 })),
  ],
};

/** Every effect a boss can ask for, so the worker draws each once before the fight needs it. */
export function bossFxNames(boss: BossArchetypeId, skills: readonly BossSkillId[], ultimate: BossUltimateId): PixelFxId[] {
  const moves: BossMove[] = [...skills.map((s) => BOSS_MOVE_DATA[s]), ...(BOSS_ULTI_DATA[ultimate] ?? [])];
  return Array.from(new Set(moves.flatMap((m) => [m.hit, ...m.cast.map((p) => p.fx)])));
}
