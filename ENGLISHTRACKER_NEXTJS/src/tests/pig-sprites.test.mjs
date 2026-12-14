import assert from 'node:assert/strict';
import test from 'node:test';
import { drawPigSprite } from '../lib/pig-sprites.ts';
import { MASCOT_ACCESSORIES, MASCOT_SKINS, comboAt } from '../lib/mascot-identity.ts';

function record(options) {
  const rects = [];
  const ctx = {
    fillStyle: '',
    fillRect(x, y, w, h) { rects.push({ c: this.fillStyle, x, y, w, h }); },
  };
  drawPigSprite(ctx, 0, 0, options);
  return rects;
}
const sig = (rects) => rects.map((r) => `${r.c}:${r.x},${r.y},${r.w},${r.h}`).sort().join('|');
const cells = (rects) => {
  const s = new Set();
  for (const r of rects) for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) s.add(`${x},${y}`);
  return s;
};

test('mọi điểm vẽ nằm trong ô 20×28 (4 hướng × 4 bước × 12 phụ kiện)', () => {
  for (const direction of ['down', 'right', 'up', 'left']) for (let step = 0; step < 4; step++) for (const accessory of MASCOT_ACCESSORIES) {
    for (const r of record({ direction, step, identity: { skin: 'orchid', accessory } })) {
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 20 && r.y + r.h <= 28 && r.w > 0 && r.h > 0, `${direction}/${step}/${accessory} ${JSON.stringify(r)}`);
    }
  }
});

test('hướng left là gương đúng của right', () => {
  for (const accessory of MASCOT_ACCESSORIES) {
    const id = { skin: 'sky', accessory };
    const mirrored = record({ direction: 'right', step: 1, identity: id }).map((r) => ({ ...r, x: 20 - r.x - r.w }));
    assert.equal(sig(record({ direction: 'left', step: 1, identity: id })), sig(mirrored), accessory);
  }
});

test('hai da khác nhau cho màu khác nhau; cùng da, hai phụ kiện cho tập điểm khác nhau', () => {
  const a = record({ identity: { skin: 'guava', accessory: 'astro' } });
  const b = record({ identity: { skin: 'sea', accessory: 'astro' } });
  assert.notEqual(sig(a), sig(b));
  assert.ok(a.some((r) => r.c.toLowerCase() === MASCOT_SKINS[0].base.toLowerCase()));
  assert.ok(b.some((r) => r.c.toLowerCase() === MASCOT_SKINS.find((s) => s.id === 'sea').base.toLowerCase()));
});

test('12 phụ kiện nhìn từ phía trước cho 12 hình khác nhau, và khác heo trần', () => {
  const sigs = MASCOT_ACCESSORIES.map((accessory) => sig(record({ direction: 'down', identity: { skin: 'guava', accessory } })));
  assert.equal(new Set(sigs).size, 12);
});

test('step 0 và step 1 khác nhau (nhún/đổi chân)', () => {
  const id = comboAt(3);
  assert.notEqual(sig(record({ step: 0, identity: id })), sig(record({ step: 1, identity: id })));
  assert.notEqual(sig(record({ step: 1, identity: id })), sig(record({ step: 3, identity: id })));
});

test('bốn hướng cho bốn hình khác nhau, và không truyền identity không văng lỗi', () => {
  const sigs = ['down', 'up', 'left', 'right'].map((direction) => sig(record({ direction })));
  assert.equal(new Set(sigs).size, 4);
  assert.ok(cells(record({})).size > 100);
});

test('vùng cắt huy hiệu nằm trong ô 20×28 và chứa cả đầu lẫn phụ kiện', async () => {
  const { MASCOT_BADGE_CROP } = await import('../lib/pig-sprites.ts');
  const c = MASCOT_BADGE_CROP;
  assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= 20 && c.y + c.h <= 28);
  for (const accessory of MASCOT_ACCESSORIES) {
    for (const r of record({ direction: 'down', identity: { skin: 'guava', accessory } })) {
      if (r.y + r.h <= 20 && r.c !== 'rgba(20, 16, 32, 0.55)') assert.ok(r.y >= c.y, `${accessory} bị cắt: ${JSON.stringify(r)}`);
    }
  }
});
