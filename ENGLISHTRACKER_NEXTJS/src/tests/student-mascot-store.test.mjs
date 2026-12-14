import assert from 'node:assert/strict';
import test from 'node:test';
import { createStudent, getStudents, getStudentColors, getStudentIdentity } from '../lib/local-store.ts';
import { parseMascotAvatar, skinFromHex, MASCOT_SKINS } from '../lib/mascot-identity.ts';

test('createStudent gửi avatar pig: và màu da trong bảng; hai lần tạo cho hai tổ hợp khác nhau', async (t) => {
  const bodies = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const body = JSON.parse(init.body);
    bodies.push(body);
    return Response.json({ id: `s${bodies.length}`, name: body.name, color: body.color, avatar: body.avatar });
  });
  await createStudent('An');
  await createStudent('Bình');
  for (const b of bodies) {
    assert.ok(parseMascotAvatar(b.avatar), b.avatar);
    assert.ok(skinFromHex(b.color), b.color);
  }
  assert.notEqual(`${bodies[0].color}/${bodies[0].avatar}`, `${bodies[1].color}/${bodies[1].avatar}`);
  assert.equal(getStudents().length >= 2, true);
});

test('getStudentColors lấy hex từ da của bản sắc; tên lạ vẫn trả về lớp màu hợp lệ', () => {
  const id = getStudentIdentity('An');
  const colors = getStudentColors('An');
  assert.equal(colors.hex, MASCOT_SKINS.find((s) => s.id === id.skin).base);
  assert.match(colors.bg, /^bg-/);
  assert.ok(getStudentColors('Không ai').hex.startsWith('#'));
});
