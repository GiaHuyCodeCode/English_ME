import { type BossArchetypeId, DEFAULT_BOSS_ORDER } from './boss-stages';
import { BOSS_SPRITE_SHEETS, drawSpriteSheetFrame } from '@/lib/sprite-sheet-loader';

const BACKDROP_PALETTES: Record<BossArchetypeId, readonly [string, string, string, string, string, string]> = {
  spectral_lich: ['#111629', '#1b2442', '#26345a', '#354b75', '#38bdf8', '#a5f3fc'],
  magma_demon: ['#1a0e12', '#2c1518', '#4a1d19', '#7c2d12', '#f97316', '#fde047'],
  crimson_juggernaut: ['#120e1a', '#211626', '#3b1824', '#6b1d2f', '#ef4444', '#fca5a5'],
  shadow_monarch: ['#100d22', '#1e1638', '#34215c', '#493477', '#a855f7', '#e9d5ff'],
  curse_king: ['#1b0e17', '#341522', '#56202d', '#733342', '#f43f5e', '#fda4af'],
  six_eyed_swordsman: ['#160e23', '#2d193d', '#452457', '#583874', '#c084fc', '#f0abfc'],
  ant_emperor: ['#0d1713', '#172c23', '#294234', '#385940', '#84cc16', '#d9f99d'],
  storm_dragon: ['#0b1728', '#17304b', '#245474', '#33718b', '#38bdf8', '#fde047'],
};

function resolveBossId(boss: number | BossArchetypeId): BossArchetypeId {
  if (typeof boss === 'string' && boss in BACKDROP_PALETTES) return boss;
  const idx = typeof boss === 'number' && Number.isFinite(boss)
    ? ((Math.trunc(boss) % DEFAULT_BOSS_ORDER.length) + DEFAULT_BOSS_ORDER.length) % DEFAULT_BOSS_ORDER.length
    : 0;
  return DEFAULT_BOSS_ORDER[idx];
}

export function drawBattleBackdrop(
  canvas: HTMLCanvasElement | null,
  boss: number | BossArchetypeId,
  layer: 0 | 1 | 2
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  canvas.width = 480;
  canvas.height = 78;
  ctx.imageSmoothingEnabled = false;
  const bossId = resolveBossId(boss);
  const [sky, far, middle, stone, light, glow] = BACKDROP_PALETTES[bossId];
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  ctx.clearRect(0, 0, 480, 78);

  if (layer === 0) {
    rect(sky, 0, 0, 480, 78);
    for (let x = 0; x < 480; x += 1) {
      const ridge = Math.floor(36 + 11 * Math.cos((x + 0.5) * Math.PI / 120) + 6 * Math.cos((x + 0.5) * Math.PI / 40));
      rect(far, x, ridge, 1, 78 - ridge);
    }
    for (const x of [110, 350]) {
      rect(middle, x, 18, 13, 43);
      rect(middle, x - 2, 16, 17, 4);
      rect(middle, x + 4, 9, 5, 9);
      rect(light, x + 5, 25, 2, 4);
      rect(far, x + 3, 40, 7, 21);
      if (bossId === 'crimson_juggernaut') {
        rect(middle, x - 2, 11, 4, 6);
        rect(middle, x + 11, 13, 4, 5);
        rect(glow, x + 5, 34, 2, 4);
      }
    }
    for (const x of [42, 282]) {
      rect(middle, x, 11, 14, 1);
      rect(middle, x + 4, 9, 18, 2);
      if (bossId === 'magma_demon') {
        rect(light, x + 8, 13, 2, 5);
        rect(light, x + 5, 18, 5, 2);
      }
    }
  } else if (layer === 1) {
    for (const x of [22, 67, 185, 262, 307, 425]) {
      if (bossId === 'spectral_lich') {
        rect(middle, x + 3, 37, 16, 30);
        rect(stone, x + 6, 25, 10, 42);
        rect(light, x + 9, 18, 4, 47);
        rect(glow, x + 9, 18, 2, 21);
        rect(stone, x - 1, 46, 6, 21);
      } else if (bossId === 'crimson_juggernaut') {
        rect(far, x + 2, 26, 18, 41);
        rect(middle, x + 5, 20, 12, 47);
        rect(stone, x + 5, 20, 3, 47);
        rect(light, x + 5, 33, 12, 2);
        rect(far, x + 12, 42, 5, 5);
      } else {
        rect(far, x + 7, 29, 5, 39);
        rect(middle, x - 2, 26, 23, 11);
        rect(middle, x + 2, 19, 16, 12);
        rect(stone, x + 5, 17, 8, 4);
        rect(light, x + 1, 28, 4, 2);
      }
    }
    for (const x of [94, 334]) {
      rect(far, x, 46, 40, 21);
      rect(stone, x, 43, 10, 22);
      rect(stone, x + 28, 43, 10, 22);
      rect(stone, x + 6, 37, 26, 8);
      rect(light, x + 7, 37, 9, 2);
      rect(middle, x + 12, 44, 14, 23);
      rect(glow, x + 18, 51, 2, 5);
    }
  } else {
    rect(middle, 0, 66, 480, 12);
    rect(stone, 0, 66, 480, 3);
    rect(far, 0, 75, 480, 3);
    for (let i = 0; i < 48; i += 1) {
      const x = 5 + (i * 37) % 468;
      const y = 68 + (i * 3) % 7;
      rect(i % 3 === 0 ? light : far, x, y, 2 + i % 4, 1);
    }
    for (const x of [36, 153, 276, 393]) {
      rect(light, x, 62, 1, 4);
      rect(glow, x + 9, 48, 1, 1);
      rect(glow, x + 18, 57, 1, 2);
    }
  }
}

export type BossCombatPose = 'idle' | 'dash' | 'windup' | 'attack' | 'hit' | 'stunned' | 'defeated';

const OUTLINE = '#090b12';

export function drawBattleBoss(
  canvas: HTMLCanvasElement | null,
  boss: number | BossArchetypeId,
  pose: BossCombatPose = 'idle',
  frame = 0
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  canvas.width = 64;
  canvas.height = 48;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 48);

  const bossId = resolveBossId(boss);
  if (drawSpriteSheetFrame(ctx, BOSS_SPRITE_SHEETS[bossId], pose, frame, 64, 48)) {
    return;
  }

  const f = Number.isFinite(frame) ? Math.abs(Math.trunc(frame)) : 0;
  const pulse = f % 2;

  let dx = 0;
  let dy = 0;
  if (pose === 'idle') dy = pulse === 1 ? -1 : 0;
  else if (pose === 'dash') { dx = -3; dy = -1; }
  else if (pose === 'windup') { dx = 2; dy = -1; }
  else if (pose === 'attack') { dx = -4; }
  else if (pose === 'hit') { dx = 3; dy = -1; }
  else if (pose === 'stunned') { dy = 1; }

  const paint = (color: string, blocks: number[][], ox = dx, oy = dy) => {
    ctx.fillStyle = color;
    for (const [x, y, w, h] of blocks) {
      ctx.fillRect(Math.round(x + ox), Math.round(y + oy), w, h);
    }
  };

  // Ground shadow
  paint('rgba(9, 11, 18, 0.65)', [[pose === 'defeated' ? 18 : 24, 44, pose === 'defeated' ? 30 : 28, 2]], 0, 0);

  if (pose === 'dash') {
    const streak = BACKDROP_PALETTES[bossId][4];
    paint(streak, [[54, 16, 8, 1], [56, 24, 7, 1], [53, 32, 9, 1]], 0, 0);
  }

  if (pose === 'defeated') {
    const ember = BACKDROP_PALETTES[bossId][4];
    paint(OUTLINE, [[20, 34, 28, 10], [25, 31, 16, 5], [16, 38, 6, 6], [46, 37, 6, 7]], 0, 0);
    paint('#1e1b29', [[21, 35, 26, 8], [26, 32, 14, 4]], 0, 0);
    paint('#334155', [[22, 36, 18, 5], [27, 33, 9, 3]], 0, 0);
    paint(ember, [[15, 42, 3, 2], [52, 41, 3, 2], [35, 39, 3, 1]], 0, 0);
    return;
  }

  if (bossId === 'spectral_lich') {
    // BOSS 1: Spectral Lich (Blue/Cyan Soul Flames, Dark Robes, Glowing Crescent Staff)
    // Flowing cyan soul-fire puddle at base
    paint('#0284c7', [[23, 41, 28, 4], [18, 42, 6, 2], [49, 42, 6, 2]], 0, 0);
    paint('#38bdf8', [[26, 40, 22, 4], [20 + pulse, 41, 4, 2]], 0, 0);
    paint('#e0f2fe', [[32, 41, 10, 2]], 0, 0);

    // Torn cloak tails and floating soul shards break up the square silhouette.
    paint(OUTLINE, [[26, 31, 4, 8], [23, 36, 4, 5], [47, 31, 5, 9], [51, 37, 3, 4]]);
    paint('#1e293b', [[25, 34, 3, 5], [48, 34, 3, 6]]);
    paint('#38bdf8', [[23, 16 + pulse, 3, 5], [51, 10 - pulse, 3, 6], [55, 23 + pulse, 2, 3]]);
    paint('#e0f2fe', [[24, 17 + pulse, 1, 2], [52, 11 - pulse, 1, 2]]);

    // Tall blue-flame hood & ragged dark cloak
    paint(OUTLINE, [
      [31, 9, 16, 13],  // hood/skull
      [28, 20, 21, 21], // draped shadow robe
      [44, 14, 9, 12],  // jagged back shoulder spikes
      [25, 22, 6, 10],  // left hand arm
    ]);
    // Cyan flame plume rising from hood
    paint('#0284c7', [[33, 3 + pulse, 12, 8], [37, 1, 6, 5], [43, 4 - pulse, 5, 4]]);
    paint('#38bdf8', [[34, 6 + pulse, 10, 7], [38, 3, 4, 5]]);
    paint('#a5f3fc', [[35, 9, 8, 4]]);

    // Robe folds & gaunt chest
    paint('#1e293b', [[29, 21, 19, 19], [45, 15, 7, 10]]);
    paint('#475569', [[30, 22, 6, 16], [38, 26, 4, 14]]);
    paint('#a88b76', [[34, 21, 9, 7]]); // spectral rib/chest
    paint('#090b12', [[33, 12, 11, 8]]); // hollow skull void
    paint('#e0f2fe', [[35, 15, 2, 2], [40, 15, 2, 2]]); // piercing white-cyan eyes
    paint('#cbd5e1', [[34, 12, 9, 3], [36, 18, 5, 3], [34, 22, 7, 2]]);
    paint('#090b12', [[35, 15, 2, 2], [40, 15, 2, 2], [38, 18, 1, 2], [36, 22, 1, 1], [39, 22, 1, 1]]);
    paint('#67e8f9', [[35, 16, 2, 1], [40, 16, 2, 1]]);

    // Crescent Moon Staff (hand-held left side -> prominent & super sharp!)
    if (pose === 'windup') {
      paint(OUTLINE, [[15, 4, 12, 12], [20, 14, 3, 24]]);
      paint('#7c2d12', [[21, 14, 2, 23]]);
      paint('#38bdf8', [[16, 5, 10, 10]]);
      paint('#e0f2fe', [[18, 7, 6, 6]]);
    } else if (pose === 'attack') {
      // Sweeping staff forward + giant cyan crescent wave
      paint('#7c2d12', [[12, 22, 18, 2]]);
      paint('#0284c7', [[4, 13, 12, 16]]);
      paint('#22d3ee', [[6, 15, 10, 12]]);
      paint('#ffffff', [[9, 18, 5, 6]]);
    } else {
      // Diagonal crescent staff clearly visible
      paint(OUTLINE, [[11, 8, 12, 12], [17, 18, 3, 22]]);
      paint('#9a3412', [[18, 18, 2, 21]]);
      paint('#94a3b8', [[12, 9, 10, 10]]);
      paint('#090b12', [[15, 11, 6, 6]]); // inner crescent cutout
      paint('#22d3ee', [[16, 12, 4, 4]]); // glowing cyan orb
      paint('#ffffff', [[17, 13, 2, 2]]);
      paint('#38bdf8', [[14, 7 + pulse, 4, 3], [22, 24, 3, 4]]);
    }
  } else if (bossId === 'magma_demon') {
    // BOSS 2: Molten Magma Shadow Demon (Shadowy obsidian body, fiery mane, glowing molten claws)
    paint(OUTLINE, [
      [30, 11, 15, 11], // demon head
      [27, 20, 21, 23], // towering magma torso & skirt
      [18, 13, 10, 14], // left shadow wing-arm
      [48, 12, 11, 14], // right shadow wing-arm
      [21, 24, 7, 12],  // front claw arm
    ]);
    // Bat wings and hooked horns give the demon a readable outline at game scale.
    paint(OUTLINE, [[12, 10, 7, 17], [9, 13, 4, 7], [14, 25, 5, 6], [55, 8, 5, 17], [59, 13, 4, 8], [54, 25, 5, 6], [29, 3, 4, 11], [45, 3, 4, 11]]);
    paint('#43121b', [[14, 13, 5, 11], [55, 11, 4, 13], [30, 4, 2, 8], [46, 4, 2, 8]]);
    paint('#f97316', [[14, 18, 2, 5], [57, 16, 2, 5], [30, 4, 1, 5], [47, 4, 1, 5]]);
    // Blazing Flame Mane rising above head
    paint('#dc2626', [[31, 4 + pulse, 13, 9], [28, 7, 5, 6]]);
    paint('#f97316', [[32, 5 + pulse, 11, 7], [36, 2 - pulse, 5, 5]]);
    paint('#fde047', [[34, 6 + pulse, 7, 5], [38, 4 - pulse, 2, 4]]);

    // Shadow Obsidian Body
    paint('#110b0e', [[31, 12, 13, 9], [28, 21, 19, 21], [19, 14, 8, 11], [49, 13, 9, 11]]);
    paint('#f8fafc', [[18, 20, 10, 8], [49, 20, 9, 8], [19, 27, 7, 13], [51, 27, 6, 13], [31, 8, 14, 4], [28, 11, 18, 2]]);
    paint('#facc15', [[19, 20, 8, 2], [50, 20, 7, 2], [36, 10, 4, 1]]);
    // Glowing lava cracks across body & base
    paint('#ea580c', [[32, 24, 4, 4], [39, 29, 5, 5], [31, 35, 13, 7], [22, 26, 4, 7]]);
    paint('#facc15', [[33, 25, 2, 2], [40, 30, 3, 3], [33, 37, 9, 4], [35, 16, 2, 2], [40, 16, 2, 2]]);
    paint('#fef08a', [[35, 38, 5, 2], [33, 19, 8, 2]]); // blazing molten grin & core
    paint('#fef08a', [[33, 16, 3, 2], [40, 16, 3, 2]]);
    paint('#110b0e', [[34, 16, 1, 2], [41, 16, 1, 2], [36, 21, 1, 2], [40, 21, 1, 2]]);
    paint('#fb923c', [[29, 27, 2, 6], [44, 24, 2, 7], [35, 32, 2, 5]]);

    // Molten Lava Claws
    if (pose === 'windup') {
      paint('#ea580c', [[16, 17, 7, 10], [50, 16, 7, 10]]);
      paint('#fde047', [[17, 18, 4, 6], [51, 17, 4, 6]]);
    } else if (pose === 'attack') {
      paint('#dc2626', [[3, 16, 19, 14]]);
      paint('#f97316', [[5, 18, 16, 10]]);
      paint('#fde047', [[4, 19, 12, 3], [4, 24, 14, 3]]);
      paint('#ffffff', [[4, 20, 6, 1], [4, 25, 7, 1]]);
    } else {
      paint('#ea580c', [[17, 30, 7, 8], [49, 27, 7, 8]]);
      paint('#fde047', [[18, 33, 2, 4], [21, 34, 2, 4], [50, 30, 2, 4]]);
    }
  } else if (bossId === 'crimson_juggernaut') {
    // BOSS 3: Obsidian Crimson Juggernaut (Horned Black Armor, Crimson Runes, Giant Shield + Flaming Fist)
    paint(OUTLINE, [
      [31, 6, 16, 12],  // horned dread helm
      [25, 16, 26, 16], // massive armored chest & pauldrons
      [27, 31, 22, 13], // lower tassets & greaves
      [46, 17, 12, 19], // right giant fire gauntlet
      [14, 14, 13, 26], // left giant crimson-rune tower shield
    ]);
    // Dark Obsidian Plates
    paint('#181822', [[32, 7, 14, 10], [26, 17, 24, 14], [28, 32, 9, 11], [39, 32, 9, 11]]);
    paint('#333344', [[27, 18, 9, 5], [40, 18, 9, 5], [33, 8, 12, 4]]);
    // Split horns and layered plates make the armored boss feel heavier.
    paint(OUTLINE, [[29, 3, 5, 8], [46, 2, 5, 9], [23, 17, 6, 9], [49, 16, 7, 9]]);
    paint('#64748b', [[30, 4, 2, 6], [47, 3, 2, 7], [26, 19, 5, 2], [47, 19, 5, 2], [29, 32, 7, 2], [40, 32, 7, 2], [30, 39, 5, 2], [41, 39, 5, 2]]);
    paint('#94a3b8', [[31, 4, 1, 3], [48, 3, 1, 3], [27, 19, 2, 1], [48, 19, 2, 1]]);
    paint('#6b2432', [[26, 26, 8, 2], [43, 26, 7, 2], [33, 34, 3, 5], [41, 34, 3, 5]]);

    // Glowing Crimson Runes across helmet, chest & legs
    paint('#dc2626', [
      [34, 9, 10, 2], [36, 12, 2, 2], [40, 12, 2, 2], // visor/eyes
      [28, 20, 6, 2], [42, 20, 6, 2], [35, 22, 6, 6], // chest runes
      [30, 34, 4, 6], [42, 34, 4, 6],
    ]);
    paint('#fca5a5', [[36, 12, 1, 1], [40, 12, 1, 1], [37, 24, 2, 2]]);

    // Giant Flaming Right Gauntlet
    const fistY = pose === 'windup' ? 12 : 18;
    if (pose === 'attack') {
      // Giant flaming fist rockets forward left
      paint(OUTLINE, [[2, 15, 18, 16]]);
      paint('#dc2626', [[3, 16, 16, 14]]);
      paint('#f97316', [[4, 18, 12, 10]]);
      paint('#fde047', [[5, 20, 7, 5]]);
      paint('#181822', [[11, 18, 7, 10]]);
    } else {
      paint('#dc2626', [[47, fistY - 3 + pulse, 10, 5]]); // gauntlet shoulder flames
      paint('#181822', [[47, fistY, 10, 16]]);
      paint('#ef4444', [[48, fistY + 3, 8, 2], [50, fistY + 8, 5, 5], [48, fistY + 14, 8, 2]]);
      paint('#facc15', [[51, fistY + 9, 3, 2]]);
    }

    // Crisp Giant Crimson-Rune Tower Shield (front left — zero blurry CSS overlay!)
    const shX = pose === 'attack' ? 18 : 15;
    paint('#181822', [[shX, 15, 11, 24]]);
    paint('#272736', [[shX + 2, 17, 7, 20]]);
    paint('#ef4444', [
      [shX, 15, 11, 2], [shX, 15, 2, 24], [shX + 9, 15, 2, 24], [shX + 2, 37, 7, 2], // crimson rim
      [shX + 5, 19, 1, 14], [shX + 3, 23, 5, 2], [shX + 4, 29, 3, 2], // rune sigil
    ]);
    paint('#fca5a5', [[shX + 5, 23, 1, 2]]);
    paint('#94a3b8', [[shX + 2, 19, 1, 15], [shX + 8, 19, 1, 15], [shX + 3, 35, 5, 1]]);
  } else if (bossId === 'shadow_monarch') {
    paint('#581c87', [[19, 41, 36, 3], [24, 37, 28, 5]], 0, 0);
    paint(OUTLINE, [[25, 9, 23, 32], [21, 20, 8, 17], [45, 19, 9, 19], [31, 5, 14, 13]]);
    paint('#2e1065', [[27, 19, 20, 22], [23, 24, 5, 12], [47, 23, 5, 12]]);
    paint('#6d28d9', [[29, 21, 3, 17], [43, 23, 2, 16], [30, 37, 15, 2]]);
    paint('#d6b39a', [[34, 12, 9, 8]]);
    paint('#111827', [[31, 6, 15, 9], [34, 9, 10, 4]]);
    paint('#e9d5ff', [[35, 15, 2, 1], [40, 15, 2, 1]]);
    paint('#a855f7', [[17, 9 + pulse, 3, 5], [53, 8 - pulse, 3, 5], [54, 28, 2, 3]]);
    paint('#c4b5fd', [[14, pose === 'attack' ? 20 : 28, 14, 2], [46, pose === 'windup' ? 12 : 29, 12, 2]]);
    paint('#f5f3ff', [[14, pose === 'attack' ? 20 : 28, 7, 1], [51, pose === 'windup' ? 12 : 29, 7, 1]]);
  } else if (bossId === 'curse_king') {
    paint(OUTLINE, [[28, 7, 20, 15], [25, 20, 25, 22], [19, 23, 8, 16], [49, 22, 9, 17]]);
    paint('#fda4af', [[31, 10, 14, 12], [20, 26, 5, 10], [51, 25, 5, 10]]);
    paint('#fb7185', [[32, 5, 12, 7], [29, 8, 5, 5], [42, 7, 5, 5]]);
    paint('#4c1729', [[28, 23, 19, 18], [31, 31, 3, 10], [43, 32, 3, 9]]);
    paint('#f43f5e', [[29, 25, 4, 12], [43, 25, 3, 12]]);
    paint('#1b0e17', [[33, 13, 4, 1], [40, 13, 4, 1], [33, 17, 3, 1], [41, 17, 3, 1], [37, 12, 2, 8], [32, 21, 4, 2], [42, 21, 4, 2]]);
    paint('#ffffff', [[34, 14, 2, 1], [41, 14, 2, 1], [34, 18, 1, 1], [42, 18, 1, 1]]);
    if (pose === 'attack') paint('#f43f5e', [[4, 14, 19, 2], [7, 22, 18, 2], [3, 30, 22, 2]]);
  } else if (bossId === 'six_eyed_swordsman') {
    paint(OUTLINE, [[27, 6, 23, 35], [22, 17, 8, 21], [49, 17, 8, 22]]);
    paint('#4c1d95', [[29, 20, 19, 21], [24, 23, 5, 14], [49, 23, 5, 14]]);
    paint('#a78bfa', [[29, 23, 3, 13], [43, 23, 3, 15], [34, 28, 9, 2]]);
    paint('#e9bcae', [[34, 11, 10, 12]]);
    paint('#1e1230', [[29, 5, 20, 10], [31, 10, 3, 18], [45, 10, 5, 23]]);
    paint('#f0abfc', [[34, 14, 2, 1], [38, 14, 2, 1], [42, 14, 2, 1], [34, 18, 2, 1], [38, 18, 2, 1], [42, 18, 2, 1]]);
    paint('#6b21a8', [[35, 14, 1, 1], [39, 14, 1, 1], [43, 14, 1, 1], [35, 18, 1, 1], [39, 18, 1, 1], [43, 18, 1, 1]]);
    paint('#e5e7eb', [[10, pose === 'attack' ? 17 : 29, 21, 2], [9, pose === 'attack' ? 16 : 28, 6, 1]]);
    paint('#c084fc', [[13, pose === 'attack' ? 19 : 31, 17, 1]]);
  } else if (bossId === 'ant_emperor') {
    paint(OUTLINE, [[14, 13, 18, 25], [45, 12, 17, 26], [28, 9, 20, 32], [25, 3, 4, 11], [47, 3, 4, 11]]);
    paint('#365314', [[17, 16, 14, 18], [46, 15, 12, 18], [30, 18, 17, 22]]);
    paint('#84cc16', [[19, 18, 2, 14], [52, 17, 2, 14], [33, 21, 3, 17], [43, 23, 2, 16]]);
    paint('#111827', [[31, 10, 15, 13], [27, 4, 2, 10], [48, 4, 2, 10]]);
    paint('#a3e635', [[33, 15, 4, 2], [41, 15, 4, 2], [25, 30, 3, 7], [49, 29, 3, 7]]);
    paint('#ecfccb', [[34, 15, 1, 1], [42, 15, 1, 1], [32, 22, 2, 6], [44, 22, 2, 6]]);
    if (pose === 'attack') paint('#bef264', [[5, 20, 15, 2], [6, 26, 14, 2], [8, 32, 12, 2]]);
  } else {
    paint('#0c4a6e', [[19, 33, 37, 9], [26, 22, 30, 14], [44, 15, 14, 15]]);
    paint(OUTLINE, [[29, 11, 25, 21], [23, 24, 28, 17], [12, 29, 17, 11], [31, 3, 5, 12], [50, 2, 5, 14]]);
    paint('#0284c7', [[31, 13, 21, 16], [24, 26, 25, 13], [13, 31, 15, 7]]);
    paint('#7dd3fc', [[33, 16, 15, 3], [28, 27, 15, 3], [19, 33, 8, 2], [32, 4, 2, 9], [51, 3, 2, 10]]);
    paint('#e0f2fe', [[34, 19, 3, 2], [42, 19, 3, 2], [49, 23, 8, 2], [54, 26, 4, 1]]);
    paint('#0f172a', [[35, 19, 1, 2], [43, 19, 1, 2]]);
    paint('#fde047', [[16, 10 + pulse, 3, 9], [19, 15 + pulse, 5, 2], [55, 6 - pulse, 3, 8], [52, 11 - pulse, 6, 2]]);
    if (pose === 'attack') paint('#fef08a', [[4, 19, 17, 2], [7, 23, 14, 2], [5, 27, 17, 2]]);
  }

  // Hit & Stun overlays
  if (pose === 'hit') {
    paint('rgba(255, 255, 255, 0.5)', [[24, 13, 26, 24]]);
    paint('#ffffff', [[22, 19, 8, 2], [25, 25, 10, 2], [23, 31, 7, 2]]);
  } else if (pose === 'stunned') {
    const orbitA = (f % 4) * 4;
    const orbitB = ((f + 2) % 4) * 4;
    paint('#fde047', [[28 + orbitA, 3, 3, 2], [44 - orbitB, 5, 3, 2]]);
    paint('#ffffff', [[29 + orbitA, 3, 1, 1], [45 - orbitB, 5, 1, 1]]);
  }
}
