// Marks big moves leave on the floor of the static stage (480x78 art pixels, floor from y 64). Painted only when
// the stage is repainted, so they cost nothing while the student types.
export interface FloorScar {
  /** One of the six school groups. */
  group: string;
  seed: number;
}

type Ctx = Pick<CanvasRenderingContext2D, 'fillRect'> & { fillStyle: CanvasRenderingContext2D['fillStyle'] };

export function drawFloorScars(ctx: Ctx, scars: readonly FloorScar[]): void {
  for (const { group, seed } of scars) {
    let n = seed * 7919 + 17;
    const rnd = (range: number) => {
      n = (n * 9301 + 49297) % 233280;
      return Math.floor((n / 233280) * range);
    };
    // The boss stands about three quarters across.
    const x = 340 + rnd(50);
    const dot = (color: string, dx: number, y: number, w = 1, h = 1) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + dx, y, w, h);
    };
    switch (group) {
      case 'Kiếm Đạo': // long sword cuts
        for (let i = 0; i < 18; i++) {
          dot('#05060a', i * 2 - 18, 74 - Math.floor(i / 3), 3, 1);
          if (i % 2) dot('#e2e8f0', i * 2 - 18, 73 - Math.floor(i / 3), 2, 1);
        }
        break;
      case 'Quyền Cước': // a cracked crater
        dot('#05060a', -9, 70, 18, 3);
        for (let i = 0; i < 10; i++) dot('#a8a29e', rnd(40) - 20, 67 + rnd(8), 2, 2);
        break;
      case 'Ẩn Sát': // three raking cuts
        for (const o of [-8, 0, 8]) for (let i = 0; i < 6; i++) dot('#4c1d95', o + i, 66 + i, 2, 2);
        break;
      case 'Chú Thuật': // a burnt seal
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          dot(i % 2 ? '#a855f7' : '#6d28d9', Math.round(Math.cos(a) * 16), 70 + Math.round(Math.sin(a) * 4), 3, 1);
        }
        dot('#a855f7', -2, 70, 5, 1);
        break;
      case 'Thợ Săn': // scorch and embers
        dot('#1c1917', -14, 71, 28, 2);
        for (let i = 0; i < 12; i++) dot(i % 3 ? '#f97316' : '#fde047', rnd(34) - 17, 68 + rnd(6));
        break;
      default: // Giả Kim: a drawn circle with straight lines
        dot('#fbbf24', -16, 70, 33, 1);
        dot('#fbbf24', -9, 66, 1, 9);
        dot('#fbbf24', 9, 66, 1, 9);
        dot('#fde68a', -9, 66, 19, 1);
        dot('#fde68a', -9, 74, 19, 1);
    }
  }
}
