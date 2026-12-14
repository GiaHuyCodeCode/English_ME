import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MASCOT_SKINS,
  MASCOT_ACCESSORIES,
  comboAt,
  formatMascotAvatar,
  parseMascotAvatar,
  skinFromHex,
  resolveMascotIdentities,
  nextFreeIdentity,
  identityForName,
} from '../lib/mascot-identity.ts';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const key = (c) => `${c.skin}/${c.accessory}`;
const student = (n, color = '#EF4444', avatar = 'AB') => ({ id: `id${n}`, name: `Bạn ${n}`, color, avatar });

test('bảng có đúng 10 da và 12 phụ kiện, id không trùng, hex đủ xa nhau', () => {
  assert.equal(MASCOT_SKINS.length, 10);
  assert.equal(MASCOT_ACCESSORIES.length, 12);
  assert.equal(new Set(MASCOT_SKINS.map((s) => s.id)).size, 10);
  assert.equal(new Set(MASCOT_ACCESSORIES).size, 12);
  assert.equal(MASCOT_SKINS[0].base, '#FDB9BF');
  for (const a of MASCOT_ACCESSORIES) assert.ok(a.length <= 10);
  for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) {
    const [a, b] = [rgb(MASCOT_SKINS[i].base), rgb(MASCOT_SKINS[j].base)];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(d >= 60, `${MASCOT_SKINS[i].id}/${MASCOT_SKINS[j].id} d=${d.toFixed(1)}`);
  }
});

test('120 tổ hợp đầu đều khác nhau; 10 bạn đầu khác da và khác phụ kiện', () => {
  assert.equal(new Set(Array.from({ length: 120 }, (_, i) => key(comboAt(i)))).size, 120);
  const first = Array.from({ length: 10 }, (_, i) => comboAt(i));
  assert.equal(new Set(first.map((c) => c.skin)).size, 10);
  assert.equal(new Set(first.map((c) => c.accessory)).size, 10);
});

test('comboAt không văng với số âm, NaN và ≥ 120', () => {
  assert.deepEqual(comboAt(-5), comboAt(0));
  assert.deepEqual(comboAt(NaN), comboAt(0));
  assert.deepEqual(comboAt(120), comboAt(0));
  assert.deepEqual(comboAt(125), comboAt(5));
});

test('parseMascotAvatar không phân biệt hoa thường; format đúng', () => {
  assert.equal(formatMascotAvatar('astro'), 'pig:astro');
  assert.equal(parseMascotAvatar('PIG:ASTRO'), 'astro');
  assert.equal(parseMascotAvatar('pig:astro'), 'astro');
  for (const bad of ['MU', 'pig:xyz', '', null, undefined]) assert.equal(parseMascotAvatar(bad), null);
});

test('skinFromHex', () => {
  assert.equal(skinFromHex('#fdb9bf'), 'guava');
  assert.equal(skinFromHex('#EF4444'), null);
  assert.equal(skinFromHex(null), null);
});

test('học viên cũ không trùng ai; thêm học viên mới không đổi hình các bạn trước', () => {
  const old = Array.from({ length: 10 }, (_, i) => student(i));
  const before = resolveMascotIdentities(old);
  assert.equal(new Set([...before.values()].map(key)).size, 10);
  const { color, avatar } = nextFreeIdentity(old);
  assert.ok(parseMascotAvatar(avatar));
  assert.ok(skinFromHex(color));
  const after = resolveMascotIdentities([...old, { id: 'new', name: 'Mới', color, avatar }]);
  for (const s of old) assert.deepEqual(after.get(s.id), before.get(s.id));
  assert.equal(new Set([...after.values()].map(key)).size, 11);
});

test('học viên tường minh được giữ, học viên cũ nhường tổ hợp đó', () => {
  const c0 = comboAt(0);
  const skin = MASCOT_SKINS.find((s) => s.id === c0.skin).base;
  const explicit = { id: 'x', name: 'X', color: skin, avatar: formatMascotAvatar(c0.accessory) };
  const map = resolveMascotIdentities([student(1), explicit]);
  assert.deepEqual(map.get('x'), c0);
  assert.notEqual(key(map.get('id1')), key(c0));
});

test('identityForName không phân biệt hoa thường; tên lạ/rỗng/null trả comboAt(0)', () => {
  const list = [student(1), student(2)];
  const m = resolveMascotIdentities(list);
  assert.deepEqual(identityForName(list, 'BẠN 2'), m.get('id2'));
  for (const n of ['Học viên', '', null, undefined]) assert.deepEqual(identityForName(list, n), comboAt(0));
});

test('150 học viên: không văng lỗi, đủ 150 mục', () => {
  const many = Array.from({ length: 150 }, (_, i) => student(i));
  assert.equal(resolveMascotIdentities(many).size, 150);
});

test('displayInitials: avatar pig: không bao giờ lộ ra chữ; chữ cái cũ được giữ', async () => {
  const { displayInitials } = await import('../lib/mascot-identity.ts');
  assert.equal(displayInitials('pig:astro', 'Minh Uyên'), 'MU');
  assert.equal(displayInitials('PIG:CROWN', 'An'), 'A');
  assert.equal(displayInitials('KN', 'Khả Nhi'), 'KN');
  assert.equal(displayInitials('', 'ngọc huy phúc'), 'NH');
  assert.equal(displayInitials(null, ''), 'ST');
});

test('mọi màu da đủ tương phản (≥ 4.5:1) trên nền thẻ của khu giáo viên #171B26', () => {
  const lum = (hex) => {
    const [r, g, b] = rgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const bg = lum('#171B26');
  for (const s of MASCOT_SKINS) {
    const ratio = (lum(s.base) + 0.05) / (bg + 0.05);
    assert.ok(ratio >= 4.5, `${s.id} ${s.base} chỉ ${ratio.toFixed(2)}:1`);
  }
});
