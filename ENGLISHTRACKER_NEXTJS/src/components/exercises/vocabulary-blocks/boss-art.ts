const palettes = [
  ['#14282a', '#263c3b', '#38544a', '#5d7151', '#87b874', '#c8e89d'],
  ['#211b35', '#39304e', '#756034', '#dfc45d', '#f5e795', '#c1a0ff'],
  ['#152b3a', '#29495d', '#438da9', '#82c9db', '#b7edfa', '#e4fbff'],
  ['#251a26', '#3e2734', '#743b45', '#b35b64', '#df777a', '#ffc5a8'],
] as const;

const stageIndex = (index: number) => Number.isFinite(index) ? ((Math.trunc(index) % 4) + 4) % 4 : 0;

export function drawBattleBackdrop(canvas: HTMLCanvasElement | null, bossIndex: number, layer: 0 | 1 | 2) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  canvas.width = 480;
  canvas.height = 78;
  ctx.imageSmoothingEnabled = false;
  const stage = stageIndex(bossIndex);
  const [sky, far, middle, stone, light, glow] = palettes[stage];
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  ctx.clearRect(0, 0, 480, 78);

  if (layer === 0) {
    rect(sky, 0, 0, 480, 78);
    // Periodic columns meet at the tile edges without a mountain seam.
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
      if (stage === 3) {
        rect(middle, x - 2, 11, 4, 6);
        rect(middle, x + 11, 13, 4, 5);
        rect(glow, x + 5, 34, 2, 4);
      }
    }
    for (const x of [42, 282]) {
      rect(middle, x, 11, 14, 1);
      rect(middle, x + 4, 9, 18, 2);
      if (stage === 1) {
        rect(light, x + 8, 13, 2, 5);
        rect(light, x + 5, 18, 5, 2);
        rect(light, x + 5, 20, 2, 5);
        rect(light, x + 2, 25, 5, 2);
      }
    }
  } else if (layer === 1) {
    for (const x of [22, 67, 185, 262, 307, 425]) {
      if (stage === 2) {
        rect(middle, x + 3, 37, 16, 30);
        rect(stone, x + 6, 25, 10, 42);
        rect(light, x + 9, 18, 4, 47);
        rect(glow, x + 9, 18, 2, 21);
        rect(stone, x - 1, 46, 6, 21);
        continue;
      }
      if (stage === 3) {
        rect(far, x + 2, 26, 18, 41);
        rect(middle, x + 5, 20, 12, 47);
        rect(stone, x + 5, 20, 3, 47);
        rect(light, x + 5, 33, 12, 2);
        rect(far, x + 12, 42, 5, 5);
        continue;
      }
      rect(far, x + 7, 29, 5, 39);
      rect(middle, x - 2, 26, 23, 11);
      rect(middle, x + 2, 19, 16, 12);
      rect(stone, x + 5, 17, 8, 4);
      rect(far, x + 15, 32, 8, 4);
      rect(light, x + 1, 28, 4, 2);
    }
    for (const x of [94, 334]) {
      rect(far, x, 46, 40, 21);
      rect(stone, x, 43, 10, 22);
      rect(stone, x + 28, 43, 10, 22);
      rect(stone, x + 6, 37, 26, 8);
      rect(light, x + 7, 37, 9, 2);
      rect(light, x + 29, 46, 7, 2);
      rect(middle, x + 12, 44, 14, 23);
      rect(glow, x + 18, 51, 2, 5);
      rect(glow, x + 16, 53, 6, 1);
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
      rect(light, x + 3, 64, 2, 2);
      rect(glow, x + 9, 48, 1, 1);
      rect(glow, x + 18, 57, 1, 2);
    }
  }
}

export type BossCombatPose = 'idle' | 'dash' | 'windup' | 'attack' | 'hit' | 'stunned' | 'defeated';

export function drawBattleBoss(
  canvas: HTMLCanvasElement | null,
  bossIndex: number,
  pose: BossCombatPose = 'idle',
  frame = 0
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  canvas.width = 64;
  canvas.height = 48;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 48);

  const stage = stageIndex(bossIndex);
  const f = Number.isFinite(frame) ? Math.abs(Math.trunc(frame)) : 0;
  const [outline, shadow, base, highlight, light, glow] = palettes[stage];

  let dx = 0;
  let dy = 0;
  if (pose === 'idle') {
    dy = f % 2 === 1 ? -1 : 0;
  } else if (pose === 'dash') {
    dx = -3;
    dy = -1;
  } else if (pose === 'windup') {
    dx = 2;
    dy = -1;
  } else if (pose === 'attack') {
    dx = -4;
  } else if (pose === 'hit') {
    dx = 3;
    dy = -1;
  } else if (pose === 'stunned') {
    dy = 1;
  }

  const paint = (color: string, blocks: number[][], ox = dx, oy = dy) => {
    ctx.fillStyle = color;
    for (const [x, y, w, h] of blocks) {
      ctx.fillRect(Math.round(x + ox), Math.round(y + oy), w, h);
    }
  };

  // Ground shadow
  paint('rgba(16, 12, 26, 0.52)', [[pose === 'defeated' ? 20 : 28, 44, pose === 'defeated' ? 28 : 24, 2]], 0, 0);

  // Dash speed streaks on right
  if (pose === 'dash') {
    paint(light, [[54, 18, 8, 1], [56, 25, 7, 1], [53, 32, 9, 1]], 0, 0);
  }

  // Defeated ("Morte") collapsed pose shared per-boss palette
  if (pose === 'defeated') {
    paint(outline, [[22, 34, 26, 10], [26, 31, 14, 5], [18, 38, 6, 6], [46, 37, 6, 7]], 0, 0);
    paint(shadow, [[23, 35, 24, 8], [27, 32, 12, 4]], 0, 0);
    paint(base, [[24, 36, 18, 5], [28, 33, 9, 3], [19, 39, 4, 4], [47, 38, 4, 4]], 0, 0);
    paint(highlight, [[25, 36, 8, 2], [29, 33, 4, 1]], 0, 0);
    // Extinguished eyes + fallen rubble shards
    paint(outline, [[25, 35, 2, 1], [29, 35, 2, 1]], 0, 0);
    paint(light, [[15, 42, 2, 2], [53, 41, 2, 2], [38, 40, 2, 1]], 0, 0);
    return;
  }

  if (stage === 0) {
    // Boss 0: Vệ Binh Rêu (Minotauro-inspired wide-shouldered Moss Stone Golem)
    // Heavy horns/moss crown, broad pauldrons, stone shield, vine mace
    paint(outline, [
      [32, 11, 14, 10], // head
      [27, 19, 25, 16], // broad stone torso
      [29, 35, 8, 9],   // left leg
      [42, 35, 8, 9],   // right leg
      [21, 21, 7, 15],  // front stone shield arm
      [50, 20, 7, 13],  // back moss arm
      [30, 5, 4, 8],    // left horn/branch
      [44, 6, 4, 7],    // right horn/branch
    ]);
    paint(base, [
      [33, 12, 12, 8],
      [28, 20, 23, 14],
      [30, 36, 6, 7],
      [43, 36, 6, 7],
      [22, 22, 5, 13],
      [51, 21, 5, 11],
      [31, 6, 2, 6],
      [45, 7, 2, 5],
    ]);
    paint(highlight, [
      [33, 12, 9, 3],
      [28, 20, 10, 4],
      [41, 21, 9, 4],
      [22, 22, 3, 10],
      [31, 6, 2, 2],
      [45, 7, 2, 2],
    ]);
    paint(light, [
      [29, 19, 7, 2],
      [44, 19, 7, 2],
      [30, 5, 3, 2],
      [45, 6, 3, 2],
      [23, 24, 2, 6],
    ]);
    paint(shadow, [
      [33, 27, 13, 6],
      [36, 17, 7, 3],
      [25, 29, 2, 5],
    ]);
    paint(glow, [
      [35, 15, 2, 2], // left eye
      [41, 15, 2, 2], // right eye
      [38, 24, 3, 3], // chest moss core
    ]);

    // Vine-wrapped stone mace / club by pose
    if (pose === 'windup') {
      paint(outline, [[48, 4, 8, 12], [50, 14, 3, 7]]);
      paint(base, [[49, 5, 6, 10]]);
      paint(light, [[49, 5, 3, 4], [52, 9, 2, 3]]);
      paint(glow, [[50, 7, 2, 2]]);
    } else if (pose === 'attack') {
      // Sweeping vine-mace & shockwave reaching left (x=4..26)
      paint(outline, [[4, 18, 13, 12], [16, 22, 12, 4]]);
      paint(base, [[5, 19, 11, 10], [16, 23, 11, 2]]);
      paint(highlight, [[6, 19, 6, 4]]);
      paint(light, [[3, 20, 3, 8], [8, 21, 5, 2], [18, 20, 6, 2]]);
      paint(glow, [[2, 22, 3, 4], [6, 24, 3, 2]]);
    } else {
      // Held mace down-left
      paint(outline, [[15, 28, 8, 9], [20, 26, 4, 4]]);
      paint(base, [[16, 29, 6, 7]]);
      paint(light, [[16, 29, 3, 3]]);
    }
  } else if (stage === 1) {
    // Boss 1: Lính Gác Lôi (Volt-inspired Winged Lightning Sentinel)
    // Wing armor, spiked thunder crest, violet energy core, electric ring
    paint(outline, [
      [34, 10, 11, 10], // helm
      [31, 19, 17, 15], // armored chest
      [33, 34, 5, 10],  // left leg
      [41, 34, 5, 10],  // right leg
      [21, 11, 8, 16],  // front golden wing
      [27, 16, 5, 11],
      [48, 11, 8, 16],  // back golden wing
      [46, 16, 4, 11],
      [38, 4, 3, 7],    // lightning horn crest
    ]);
    paint(base, [
      [35, 11, 9, 8],
      [32, 20, 15, 13],
      [34, 35, 3, 8],
      [42, 35, 3, 8],
      [22, 12, 6, 13],
      [28, 17, 4, 8],
      [49, 12, 6, 13],
      [46, 17, 3, 8],
    ]);
    paint(highlight, [
      [32, 20, 6, 10],
      [35, 11, 7, 2],
      [22, 12, 2, 11],
      [49, 12, 2, 11],
      [39, 5, 1, 6],
    ]);
    paint(light, [
      [34, 8, 11, 2],
      [22, 10, 3, 3],
      [51, 10, 3, 3],
      [34, 41, 3, 2],
      [42, 41, 3, 2],
    ]);
    paint(glow, [
      [36, 14, 7, 2], // visor glow
      [37, 23, 5, 5], // violet core
      [38, 24, 3, 3],
    ]);

    if (pose === 'windup') {
      // Crackling volt halo around hands
      paint(light, [[22, 20, 6, 2], [20, 23, 8, 2], [23, 26, 5, 2]]);
      paint(glow, [[24, 21, 3, 4]]);
    } else if (pose === 'attack') {
      // Lightning lance + jagged volt arcs shooting left (x=2..28)
      paint(light, [[4, 21, 25, 3], [8, 18, 6, 2], [16, 25, 7, 2], [2, 22, 4, 2]]);
      paint(glow, [[6, 22, 23, 1], [12, 19, 3, 2], [20, 24, 3, 2]]);
      paint('#ffffff', [[4, 22, 14, 1]]);
    } else {
      // Floating thunder ring/spear tip
      paint(light, [[18, 22, 6, 2], [16, 24, 4, 2]]);
      paint(glow, [[19, 23, 3, 1]]);
    }
  } else if (stage === 2) {
    // Boss 2: Hộ Thuẫn Băng (Medusa/Gorgon-inspired Crystal Shield & Frost Gaze)
    paint(outline, [
      [33, 10, 13, 11], // gorgon helm
      [29, 20, 20, 15], // crystal armor body
      [31, 35, 6, 9],
      [41, 35, 6, 9],
      [20, 16, 11, 20], // towering left crystal shield
      [17, 20, 4, 12],
      [47, 11, 6, 19],  // jagged back ice pauldron
      [52, 15, 4, 13],
      [31, 5, 3, 6],    // serpent crystal crown left
      [38, 4, 3, 7],    // center crystal
      [44, 6, 3, 5],    // right crystal
    ]);
    paint(base, [
      [34, 11, 11, 9],
      [31, 21, 16, 13],
      [32, 36, 4, 7],
      [42, 36, 4, 7],
      [21, 17, 9, 18],
      [18, 21, 3, 10],
      [48, 12, 4, 17],
      [53, 16, 2, 11],
    ]);
    paint(highlight, [
      [34, 11, 9, 3],
      [31, 21, 6, 11],
      [21, 17, 4, 16],
      [18, 21, 2, 9],
      [48, 13, 2, 13],
      [32, 6, 1, 4],
      [39, 5, 1, 5],
    ]);
    paint(light, [
      [23, 20, 3, 11],
      [22, 24, 6, 2],
      [48, 10, 2, 4],
      [52, 14, 2, 4],
    ]);
    paint(glow, [
      [35, 15, 2, 2], // glowing Gorgon eye L
      [40, 15, 2, 2], // glowing Gorgon eye R
      [24, 21, 1, 8],
      [36, 25, 4, 3],
    ]);

    if (pose === 'windup') {
      paint(glow, [[33, 14, 11, 4], [28, 15, 4, 2]]);
    } else if (pose === 'attack') {
      // Gorgon frost gaze beam + ice shard lance shooting left (x=2..33)
      paint(highlight, [[3, 14, 30, 4], [8, 22, 16, 3]]);
      paint(light, [[2, 15, 31, 2], [5, 23, 18, 1]]);
      paint(glow, [[2, 15, 22, 1], [34, 14, 8, 3]]);
      paint('#ffffff', [[4, 15, 12, 1]]);
    }
  } else {
    // Boss 3: Chúa Tể Phế Tích (Ruin Sovereign — Crown, Crimson Cloak, Detached Gauntlets)
    paint(outline, [
      [33, 11, 13, 11], // crowned head
      [29, 21, 21, 11], // chest armor
      [26, 30, 27, 8],  // flowing crimson robe
      [27, 38, 7, 6],
      [36, 38, 7, 6],
      [45, 38, 7, 6],
      [30, 3, 4, 9],    // left battlement spike
      [38, 2, 4, 10],   // center spire
      [45, 3, 4, 9],    // right battlement spike
      [32, 8, 15, 4],   // crown band
    ]);
    paint(base, [
      [34, 12, 11, 9],
      [30, 22, 19, 9],
      [27, 31, 25, 6],
      [28, 39, 5, 4],
      [37, 39, 5, 4],
      [46, 39, 5, 4],
      [31, 4, 2, 7],
      [39, 3, 2, 8],
      [46, 4, 2, 7],
    ]);
    paint(highlight, [
      [31, 22, 6, 8],
      [28, 31, 6, 5],
      [31, 5, 1, 5],
      [39, 4, 1, 6],
      [46, 5, 1, 5],
      [33, 9, 13, 2],
    ]);
    paint(shadow, [
      [35, 14, 9, 5],
      [40, 23, 7, 8],
    ]);
    paint(light, [
      [36, 12, 7, 1],
      [38, 23, 3, 3],
      [38, 32, 3, 3],
    ]);
    paint(glow, [
      [36, 16, 2, 2], // blazing eyes
      [41, 16, 2, 2],
      [39, 9, 2, 2],  // crown core
    ]);

    // Detached floating gauntlets (left front & right back)
    const hover = f % 2 === 0 ? 0 : -1;
    if (pose === 'attack') {
      // Both giant detached gauntlets rocket forward to cleave/smash left (x=2..26)
      paint(outline, [[2, 18, 12, 10], [11, 26, 12, 10]], 0, 0);
      paint(base, [[3, 19, 10, 8], [12, 27, 10, 8]], 0, 0);
      paint(highlight, [[4, 19, 6, 3], [13, 27, 6, 3]], 0, 0);
      paint(glow, [[2, 21, 3, 4], [11, 29, 3, 4], [14, 22, 12, 2], [22, 30, 8, 2]], 0, 0);
    } else if (pose === 'windup') {
      // Gauntlets pulled back blazing crimson
      paint(outline, [[20, 14, 8, 8], [52, 13, 8, 8]]);
      paint(base, [[21, 15, 6, 6], [53, 14, 6, 6]]);
      paint(glow, [[20, 13, 8, 2], [52, 12, 8, 2]]);
    } else {
      // Hovering detached gauntlets
      paint(outline, [[17, 21 + hover, 8, 8], [52, 19 - hover, 8, 8]]);
      paint(base, [[18, 22 + hover, 6, 6], [53, 20 - hover, 6, 6]]);
      paint(highlight, [[19, 22 + hover, 4, 2], [54, 20 - hover, 4, 2]]);
      paint(glow, [[18, 19 + hover, 4, 1], [54, 17 - hover, 4, 1]]);
    }
  }

  // Hit & Stun overlays
  if (pose === 'hit') {
    paint('rgba(255, 255, 255, 0.5)', [[27, 14, 24, 22]]);
    paint('#ffffff', [[26, 20, 7, 2], [28, 25, 9, 2], [25, 30, 6, 2]]);
    paint(glow, [[24, 18, 4, 2], [27, 27, 5, 2]]);
  } else if (pose === 'stunned') {
    const orbitA = (f % 4) * 4;
    const orbitB = ((f + 2) % 4) * 4;
    paint('#fde047', [[30 + orbitA, 4, 3, 2], [44 - orbitB, 6, 3, 2]]);
    paint('#ffffff', [[31 + orbitA, 4, 1, 1], [45 - orbitB, 6, 1, 1]]);
  }
}
