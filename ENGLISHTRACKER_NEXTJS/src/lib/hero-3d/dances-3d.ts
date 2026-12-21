/**
 * Dance moves for the Roblox 3D hero rig (Audition mode). Pure functions of time and tempo: every dance loops
 * every two beats and no two dances move the body the same way, so players on one stage never mirror each other.
 */
export type Vec3 = [number, number, number];

export interface DanceJoints {
  rootYaw: number;
  hipsY: number;
  spine: Vec3;
  head: Vec3;
  armL: Vec3;
  armR: Vec3;
  legL: Vec3;
  legR: Vec3;
}

/**
 * A table move: every joint angle is `base + amp * sin(h * p + ph)` where p is the phase of the two-beat loop and h a
 * whole number, so each of these loops exactly like the hand-written moves above.
 */
type Ch = { b?: Vec3; a?: Vec3; h?: number; ph?: number; a2?: Vec3; h2?: number; ph2?: number };
interface TableMove {
  name: string;
  hips?: { a: number; h: number; ph?: number };
  yaw?: { a: number; h: number; ph?: number };
  spine?: Ch; head?: Ch; armL?: Ch; armR?: Ch; legL?: Ch; legR?: Ch;
}
const PI = Math.PI;

const TABLE_MOVES: TableMove[] = [
  { name: 'Vỗ tay trên cao', hips: { a: 0.02, h: 2 }, head: { a: [-0.15, 0, 0], h: 2 },
    armL: { b: [-2.6, 0, -0.35], a: [0, 0, 0.35], h: 2 }, armR: { b: [-2.6, 0, 0.35], a: [0, 0, -0.35], h: 2 } },
  { name: 'Chèo thuyền', hips: { a: 0.02, h: 2 }, spine: { b: [0.15, 0, 0], a: [0.25, 0, 0], h: 1 },
    armL: { b: [-1.1, 0, -0.2], a: [0.7, 0, 0], h: 1 }, armR: { b: [-1.1, 0, 0.2], a: [0.7, 0, 0], h: 1, ph: PI } },
  { name: 'Đấm không khí', yaw: { a: 0.25, h: 2 }, spine: { a: [0, 0.3, 0], h: 2 },
    armL: { b: [-1.3, 0, -0.1], a: [0.8, 0, 0], h: 2 }, armR: { b: [-1.3, 0, 0.1], a: [0.8, 0, 0], h: 2, ph: PI } },
  { name: 'Sóng người', hips: { a: 0.03, h: 1 }, spine: { a: [0.35, 0, 0], h: 1 }, head: { a: [0.3, 0, 0], h: 1, ph: 1.2 },
    armL: { b: [0, 0, -0.9], a: [0, 0, 0.5], h: 1, ph: 0.8 }, armR: { b: [0, 0, 0.9], a: [0, 0, 0.5], h: 1, ph: 0.8 } },
  { name: 'Chỉ trời kiểu disco', hips: { a: 0.02, h: 2 }, spine: { a: [0, 0, 0.2], h: 1 },
    armL: { b: [-0.35, 0.7, -0.75], a: [0, 0, 0.05], h: 2 }, armR: { b: [-0.2, 0, 2.35], a: [0.2, 0, 0.35], h: 2 },
    legL: { a: [0, 0, -0.12], h: 1 }, legR: { a: [0, 0, -0.12], h: 1 } },
  { name: 'Cưỡi ngựa', hips: { a: 0.07, h: 2 }, spine: { b: [0.1, 0, 0], a: [0.1, 0, 0], h: 2, ph: PI },
    armL: { b: [-1.0, 0, -0.25], a: [0.15, 0, 0], h: 2 }, armR: { b: [-1.0, 0, 0.25], a: [0.15, 0, 0], h: 2 },
    legL: { b: [0, 0, -0.35], a: [0.15, 0, 0], h: 2 }, legR: { b: [0, 0, 0.35], a: [0.15, 0, 0], h: 2 } },
  { name: 'Lắc lư nghiêng', hips: { a: 0.03, h: 1 }, yaw: { a: 0.15, h: 1 }, head: { a: [0, 0.5, 0.25], h: 1 },
    spine: { a: [0, 0, 0.3], h: 1, ph: PI }, armL: { b: [-0.9, 0, -0.9], a: [0.3, 0, 0.4], h: 1 }, armR: { b: [-0.2, 0, 0.3], a: [0, 0, 0.2], h: 1 },
    legL: { a: [0, 0, 0.15], h: 1 }, legR: { a: [0, 0, 0.15], h: 1 } },
  { name: 'Chân sáo', hips: { a: 0.05, h: 2 },
    armL: { b: [0, 0, -0.25], a: [0.9, 0, 0], h: 1 }, armR: { b: [0, 0, 0.25], a: [0.9, 0, 0], h: 1, ph: PI },
    legL: { a: [0.7, 0, 0], h: 1, ph: PI }, legR: { a: [0.7, 0, 0], h: 1 } },
  { name: 'Chim cánh cụt', hips: { a: 0.05, h: 2 }, spine: { a: [0, 0, 0.15], h: 1 },
    armL: { b: [0, 0, -0.55], a: [0, 0, 0.35], h: 2 }, armR: { b: [0, 0, 0.55], a: [0, 0, -0.35], h: 2 },
    legL: { b: [0, 0, 0.12], a: [0.15, 0, 0], h: 2 }, legR: { b: [0, 0, -0.12], a: [-0.15, 0, 0], h: 2 } },
  { name: 'Ôm lắc lư', yaw: { a: 0.25, h: 1 }, spine: { a: [0, 0, 0.25], h: 1 }, head: { a: [0, 0, -0.2], h: 1 },
    armL: { b: [-1.3, 0, 0.5], a: [0, 0.2, 0], h: 1 }, armR: { b: [-1.3, 0, -0.5], a: [0, -0.2, 0], h: 1 } },
  { name: 'Lắc tay phía trước', hips: { a: 0.03, h: 4 }, spine: { b: [0.12, 0, 0] },
    armL: { b: [-1.25, 0, 0.1], a: [0.15, 0, 0.45], h: 4 }, armR: { b: [-1.25, 0, -0.1], a: [0.15, 0, -0.45], h: 4 } },
  { name: 'Trượt chân', hips: { a: 0.03, h: 2 }, yaw: { a: 0.2, h: 1 },
    legL: { a: [0.5, 0, 0], h: 1 }, legR: { a: [0.5, 0, 0], h: 1, ph: PI },
    armL: { b: [-0.3, 0, -0.5], a: [0.5, 0, 0], h: 1, ph: PI }, armR: { b: [-0.3, 0, 0.5], a: [0.5, 0, 0], h: 1 } },
  { name: 'Đập tay đôi', hips: { a: 0.04, h: 2 }, head: { b: [-0.2, 0, 0], a: [0.1, 0, 0], h: 2 },
    armL: { b: [-1.9, 0, -0.15], a: [0.6, 0, 0], h: 2 }, armR: { b: [-1.9, 0, 0.15], a: [0.6, 0, 0], h: 2 } },
  { name: 'Ai Cập', yaw: { a: 0.3, h: 2 }, head: { a: [0, 0.4, 0], h: 2 },
    armL: { b: [-0.3, 0, -1.4], a: [0, 0, 0.1], h: 2 }, armR: { b: [-1.4, 0, 1.4], a: [0, 0, -0.1], h: 2, ph: PI } },
  { name: 'Xoắn hông', yaw: { a: 0.7, h: 2 }, spine: { a: [0, -0.5, 0], h: 2 }, hips: { a: 0.02, h: 4 },
    armL: { b: [0, 0, -0.8], a: [0, 0, 0.1], h: 2 }, armR: { b: [0, 0, 0.8], a: [0, 0, -0.1], h: 2 } },
  { name: 'Cúi chào', hips: { a: 0.03, h: 1 }, spine: { b: [0.45, 0, 0], a: [0.45, 0, 0], h: 1 },
    head: { b: [0.1, 0, 0], a: [0.2, 0, 0], h: 1 }, armL: { b: [0.5, 0, -0.2], a: [0.2, 0, 0], h: 1 }, armR: { b: [0.5, 0, 0.2], a: [0.2, 0, 0], h: 1 } },
  { name: 'Nhảy ngôi sao', hips: { a: 0.08, h: 2, ph: PI / 2 }, head: { a: [-0.12, 0, 0], h: 2 },
    armL: { b: [0, 0, -1.55], a: [0, 0, 0.8], h: 2, ph: PI / 2 }, armR: { b: [0, 0, 1.55], a: [0, 0, -0.8], h: 2, ph: PI / 2 },
    legL: { b: [0, 0, -0.35], a: [0, 0, 0.3], h: 2, ph: PI / 2 }, legR: { b: [0, 0, 0.35], a: [0, 0, -0.3], h: 2, ph: PI / 2 } },
  { name: 'Quạt tay', hips: { a: 0.02, h: 2 }, spine: { a: [0, 0.2, 0], h: 1 },
    armL: { b: [-0.3, 0, -0.35], a: [2.2, 0, 0], h: 1 }, armR: { b: [-0.3, 0, 0.35], a: [2.2, 0, 0], h: 1, ph: PI } },
  { name: 'Headbang', hips: { a: 0.03, h: 2 }, head: { b: [0.15, 0, 0], a: [0.55, 0, 0], h: 2 }, spine: { a: [0.3, 0, 0], h: 2 },
    armL: { b: [-0.7, 0, -0.35], a: [0.5, 0, 0], h: 2 }, armR: { b: [-0.7, 0, 0.35], a: [0.5, 0, 0], h: 2 } },
  { name: 'Xoay một chân', hips: { a: 0.03, h: 2 }, yaw: { a: 0.9, h: 1 },
    legL: { b: [-0.9, 0, -0.1], a: [0.1, 0, 0], h: 2 }, armL: { b: [0, 0, -1.2], a: [0.2, 0, 0], h: 2 }, armR: { b: [0, 0, 1.2], a: [0.2, 0, 0], h: 2 } },
  { name: 'Tay rắn', hips: { a: 0.02, h: 2 }, spine: { a: [0, 0.3, 0], h: 1 },
    armL: { b: [-0.2, 0, -1.2], a: [0.5, 0, 0.5], h: 1 }, armR: { b: [-0.2, 0, 1.2], a: [0.5, 0, 0.5], h: 1, ph: 1.9 } },
  { name: 'Hip-hop nhún', hips: { a: 0.07, h: 2, ph: PI / 2 }, spine: { b: [0.22, 0, 0], a: [0.08, 0, 0], h: 2 },
    head: { a: [0.15, 0, 0], h: 2 }, armL: { b: [-0.7, 0, -0.4], a: [0.3, 0, 0], h: 2, ph: PI }, armR: { b: [-0.7, 0, 0.4], a: [0.3, 0, 0], h: 2 },
    legL: { b: [0, 0, -0.18], a: [0.2, 0, 0], h: 2 }, legR: { b: [0, 0, 0.18], a: [0.2, 0, 0], h: 2 } },
  // KPop-style moves: bigger swings of arms and legs, kicks, step-touches and body rolls.
  { name: 'Bước chạm KPop', hips: { a: 0.05, h: 2 }, spine: { a: [0, 0, 0.15], h: 1 },
    legL: { b: [0, 0, -0.25], a: [0.1, 0, 0.3], h: 1 }, legR: { b: [0, 0, 0.25], a: [0.1, 0, -0.3], h: 1, ph: PI },
    armL: { b: [-0.7, 0, -0.8], a: [0.6, 0, 0.3], h: 1 }, armR: { b: [-0.7, 0, 0.8], a: [0.6, 0, -0.3], h: 1, ph: PI } },
  { name: 'Đá chân cao', hips: { a: 0.04, h: 2 }, spine: { b: [-0.1, 0, 0], a: [-0.1, 0, 0], h: 2 },
    legL: { a: [1.0, 0, 0], h: 1 }, legR: { a: [1.0, 0, 0], h: 1, ph: PI },
    armL: { b: [-0.5, 0, -0.9], a: [0.8, 0, 0], h: 1, ph: PI }, armR: { b: [-0.5, 0, 0.9], a: [0.8, 0, 0], h: 1 } },
  { name: 'Chỉ tay chéo', yaw: { a: 0.3, h: 1 }, hips: { a: 0.04, h: 2 }, head: { a: [0, 0.3, 0], h: 1 },
    armR: { b: [-2.3, 0, 0.9], a: [0.3, 0, 0.5], h: 2 }, armL: { b: [-0.5, 0, -0.3], a: [0.2, 0, 0], h: 2 },
    legL: { a: [0.2, 0, 0], h: 1 }, legR: { a: [0.2, 0, 0], h: 1, ph: PI } },
  { name: 'Uốn sóng người', hips: { a: 0.06, h: 2 }, spine: { a: [0.5, 0, 0], h: 2 }, head: { a: [-0.4, 0, 0], h: 2, ph: 0.8 },
    armL: { b: [-0.3, 0, -0.9], a: [0.6, 0, 0.2], h: 2, ph: 0.6 }, armR: { b: [-0.3, 0, 0.9], a: [0.6, 0, -0.2], h: 2, ph: 0.6 },
    legL: { b: [0, 0, -0.15], a: [0.3, 0, 0], h: 2 }, legR: { b: [0, 0, 0.15], a: [0.3, 0, 0], h: 2 } },
  { name: 'Lướt sàn', yaw: { a: 0.5, h: 1 }, hips: { a: 0.03, h: 2 },
    legL: { a: [0.45, 0, -0.15], h: 1 }, legR: { a: [0.45, 0, 0.15], h: 1, ph: PI },
    armL: { b: [-1.0, 0, -0.5], a: [0.4, 0, 0.2], h: 1 }, armR: { b: [-1.0, 0, 0.5], a: [0.4, 0, -0.2], h: 1, ph: PI } },
  { name: 'Hất tóc', head: { a: [0.5, 0.7, 0], h: 2 }, spine: { a: [0.2, 0, 0.25], h: 2 }, hips: { a: 0.04, h: 2 },
    armL: { b: [-2.2, 0, -0.5], a: [0.25, 0, 0.1], h: 2 }, armR: { b: [-2.2, 0, 0.5], a: [0.25, 0, -0.1], h: 2, ph: PI },
    legL: { b: [0, 0, -0.2], a: [0.1, 0, 0], h: 2 }, legR: { b: [0, 0, 0.2], a: [0.1, 0, 0], h: 2 } },
  { name: 'Tay chéo chữ X', hips: { a: 0.05, h: 2 },
    armL: { b: [-1.4, 0, 0.6], a: [0.3, 0, 0.3], h: 2 }, armR: { b: [-1.4, 0, -0.6], a: [0.3, 0, -0.3], h: 2, ph: PI },
    legL: { b: [0, 0, -0.3], a: [0.15, 0, 0.1], h: 2 }, legR: { b: [0, 0, 0.3], a: [0.15, 0, -0.1], h: 2 } },
  { name: 'Bật tách chân', hips: { a: 0.11, h: 2, ph: PI / 2 }, spine: { a: [0.1, 0, 0], h: 2 }, head: { a: [-0.15, 0, 0], h: 2 },
    armL: { b: [-0.2, 0, -2.0], a: [0, 0, 0.45], h: 2, ph: PI / 2 }, armR: { b: [-0.2, 0, 2.0], a: [0, 0, -0.45], h: 2, ph: PI / 2 },
    legL: { b: [0, 0, -0.5], a: [0, 0, 0.25], h: 2, ph: PI / 2 }, legR: { b: [0, 0, 0.5], a: [0, 0, -0.25], h: 2, ph: PI / 2 } },
  { name: 'Xoay nửa vòng', yaw: { a: 1.2, h: 1 }, hips: { a: 0.04, h: 2 },
    armL: { b: [-0.3, 0, -1.2], a: [0.3, 0, 0.2], h: 2 }, armR: { b: [-0.3, 0, 1.2], a: [0.3, 0, -0.2], h: 2 },
    legL: { a: [0.25, 0, 0], h: 2 }, legR: { a: [-0.25, 0, 0], h: 2 } },
  { name: 'Vẫy tay nối sóng', hips: { a: 0.03, h: 2 }, head: { a: [0, 0, 0.2], h: 1 }, spine: { a: [0, 0.2, 0], h: 1 },
    armL: { b: [-0.3, 0, -1.2], a: [1.2, 0, 0.3], h: 1 }, armR: { b: [-0.3, 0, 1.2], a: [1.2, 0, -0.3], h: 1, ph: 1.3 },
    legL: { b: [0, 0, -0.15], h: 1 }, legR: { b: [0, 0, 0.15], h: 1 } },
  // More KPop: point choreography, hearts, shoulder pops, full-body rolls, crossing steps.
  { name: 'Bắn tim', hips: { a: 0.05, h: 2 }, head: { a: [0.1, 0, 0.45], h: 1 }, spine: { b: [-0.15, 0, 0], a: [0, 0, 0.28], h: 1 },
    armL: { b: [-1.9, 0.9, -0.3], a: [0.15, 0, 0.1], h: 2 }, armR: { b: [-1.9, -0.9, 0.3], a: [0.15, 0, -0.1], h: 2 },
    legL: { b: [0, 0, -0.12], a: [0.55, 0, 0], h: 1 }, legR: { b: [0, 0, 0.12], a: [0, 0, 0.1], h: 1 } },
  { name: 'Giật vai', hips: { a: 0.05, h: 4 }, spine: { a: [0, 0.35, 0.2], h: 4 }, head: { a: [0, 0.25, 0], h: 4, ph: 0.5 },
    armL: { b: [-0.5, 0, -0.5], a: [0.2, 0, 0.2], h: 4 }, armR: { b: [-0.5, 0, 0.5], a: [0.2, 0, -0.2], h: 4, ph: PI } },
  { name: 'Chân bắt chéo', hips: { a: 0.05, h: 2 }, yaw: { a: 0.2, h: 1 },
    legL: { b: [0, 0, 0.05], a: [0.3, 0, 0.35], h: 1 }, legR: { b: [0, 0, -0.05], a: [0.3, 0, -0.35], h: 1, ph: PI },
    armL: { b: [-0.9, 0, -0.6], a: [0.5, 0, 0.2], h: 1, ph: PI }, armR: { b: [-0.9, 0, 0.6], a: [0.5, 0, -0.2], h: 1 } },
  { name: 'Chạy tại chỗ', hips: { a: 0.05, h: 4 }, spine: { b: [0.12, 0, 0] },
    legL: { a: [0.9, 0, 0], h: 2 }, legR: { a: [0.9, 0, 0], h: 2, ph: PI },
    armL: { b: [-0.9, 0, -0.2], a: [0.8, 0, 0], h: 2, ph: PI }, armR: { b: [-0.9, 0, 0.2], a: [0.8, 0, 0], h: 2 } },
  { name: 'Cổ động', hips: { a: 0.1, h: 2, ph: PI / 2 }, spine: { a: [0, 0, 0.3], h: 1 }, head: { a: [-0.3, 0.4, 0], h: 1 },
    armL: { b: [-1.6, 0, -1.0], a: [1.0, 0, 0.3], h: 1 }, armR: { b: [-1.6, 0, 1.0], a: [1.0, 0, -0.3], h: 1, ph: PI },
    legL: { b: [0, 0, -0.5], a: [0.35, 0, 0], h: 2 }, legR: { b: [0, 0, 0.5], a: [0.35, 0, 0], h: 2, ph: PI } },
  { name: 'Gió thổi', yaw: { a: 0.35, h: 1 }, hips: { a: 0.03, h: 2 }, spine: { a: [0, 0.3, 0.3], h: 1 },
    armL: { b: [-0.4, 0, -1.3], a: [0.9, 0, 0.7], h: 1 }, armR: { b: [-0.4, 0, 1.3], a: [0.9, 0, -0.7], h: 1, ph: PI },
    legL: { b: [0, 0, -0.2], h: 1 }, legR: { b: [0, 0, 0.2], h: 1 } },
  { name: 'Khuỵu gối nhấn nhá', hips: { a: 0.09, h: 4, ph: PI / 2 }, spine: { b: [0.2, 0, 0], a: [0.12, 0, 0], h: 4 }, head: { a: [0.15, 0, 0], h: 4 },
    legL: { b: [0.3, 0, -0.3], a: [0.15, 0, 0], h: 4 }, legR: { b: [0.3, 0, 0.3], a: [0.15, 0, 0], h: 4 },
    armL: { b: [-1.2, 0, -0.5], a: [0.4, 0, 0], h: 4 }, armR: { b: [-1.2, 0, 0.5], a: [0.4, 0, 0], h: 4, ph: PI } },
  { name: 'Quét tay xoay người', yaw: { a: 0.8, h: 1 }, hips: { a: 0.05, h: 2 },
    armL: { b: [-1.5, 0, -1.0], a: [0.2, 0, 0.5], h: 1 }, armR: { b: [-1.5, 0, 1.0], a: [0.2, 0, -0.5], h: 1, ph: PI },
    legL: { a: [0.3, 0, 0], h: 1 }, legR: { a: [-0.3, 0, 0], h: 1 } },
  { name: 'Đập tay lên xuống', hips: { a: 0.06, h: 2 }, spine: { a: [0.25, 0, 0], h: 2 },
    armL: { b: [-1.4, 0, -0.9], a: [1.0, 0, 0], h: 2 }, armR: { b: [-1.4, 0, 0.9], a: [1.0, 0, 0], h: 2, ph: PI },
    legL: { b: [0, 0, -0.25], h: 1 }, legR: { b: [0, 0, 0.25], h: 1 } },
  { name: 'Nghiêng người chỉ chéo', yaw: { a: 0.25, h: 1 }, spine: { a: [0, 0, 0.35], h: 1 }, head: { a: [0, 0.3, -0.3], h: 1 }, hips: { a: 0.04, h: 2 },
    armL: { b: [-2.4, 0, -0.6], a: [0.25, 0, 0.3], h: 2 }, armR: { b: [0, 0, 0.5], a: [0.3, 0, 0.3], h: 2, ph: PI },
    legL: { a: [0.2, 0, -0.15], h: 1 }, legR: { a: [0.2, 0, 0.15], h: 1, ph: PI } },
  { name: 'Lắc hông sang hai bên', hips: { a: 0.04, h: 2 }, yaw: { a: 0.45, h: 2 }, spine: { a: [0, -0.35, 0.18], h: 2 },
    armL: { b: [-0.4, 0.5, -0.7], a: [0.3, 0, 0], h: 2 }, armR: { b: [-0.4, -0.5, 0.7], a: [0.3, 0, 0], h: 2, ph: PI },
    legL: { b: [0, 0, -0.2], a: [0.2, 0, 0.1], h: 2 }, legR: { b: [0, 0, 0.2], a: [0.2, 0, -0.1], h: 2, ph: PI } },
  { name: 'Nhảy sóng đội hình', hips: { a: 0.09, h: 2, ph: PI / 2 }, spine: { a: [0.3, 0, 0], h: 2, ph: 0.5 }, head: { a: [-0.3, 0, 0], h: 2, ph: 1 },
    armL: { b: [-0.2, 0, -1.7], a: [0.5, 0, 0.5], h: 2, ph: 0.4 }, armR: { b: [-0.2, 0, 1.7], a: [0.5, 0, -0.5], h: 2, ph: 1.0 },
    legL: { b: [0, 0, -0.3], a: [0, 0, 0.2], h: 2, ph: PI / 2 }, legR: { b: [0, 0, 0.3], a: [0, 0, -0.2], h: 2, ph: PI / 2 } },
  { name: 'Hạ thấp xoay hông', hips: { a: 0.03, h: 2 }, yaw: { a: 0.6, h: 1 }, spine: { b: [0.3, 0, 0], a: [0, 0.3, 0], h: 1 },
    legL: { b: [0.45, 0, -0.35], a: [0.1, 0, 0], h: 2 }, legR: { b: [0.45, 0, 0.35], a: [0.1, 0, 0], h: 2 },
    armL: { b: [-0.6, 0, -0.5], a: [0.5, 0, 0.3], h: 1 }, armR: { b: [-0.6, 0, 0.5], a: [0.5, 0, -0.3], h: 1, ph: PI } },
  // Looser, layered moves: each joint swings on its own beat plus a smaller second swing, so limbs overlap like a real body.
  { name: 'Groove nhún vai', hips: { a: 0.045, h: 2 }, spine: { b: [0.12, 0, 0], a: [0.05, 0.25, 0.14], h: 1, a2: [0.06, 0, 0], h2: 2 }, head: { a: [0.1, 0.2, 0.1], h: 1, ph: 0.7 },
    armL: { b: [-0.5, 0, -0.35], a: [0.5, 0, 0.12], h: 1, a2: [0.25, 0, 0], h2: 2, ph2: 0.6 }, armR: { b: [-0.5, 0, 0.35], a: [0.5, 0, -0.12], h: 1, ph: PI, a2: [0.25, 0, 0], h2: 2, ph2: 0.6 },
    legL: { b: [0, 0, -0.1], a: [0.15, 0, 0], h: 2 }, legR: { b: [0, 0, 0.1], a: [0.15, 0, 0], h: 2, ph: PI } },
  { name: 'Lasso xoay tay', yaw: { a: 0.25, h: 1 }, hips: { a: 0.04, h: 2 }, spine: { a: [0.08, 0.2, 0], h: 1 },
    armR: { b: [-2.5, 0, 0.5], a: [0.25, 0, 0.5], h: 1, ph: PI / 2, a2: [0.12, 0, 0], h2: 2 }, armL: { b: [-0.3, 0, -0.4], a: [0.25, 0, 0.1], h: 2 },
    legL: { b: [0, 0, -0.2], a: [0.2, 0, 0], h: 2 }, legR: { b: [0, 0, 0.2], a: [0.2, 0, 0], h: 2, ph: PI } },
  { name: 'Bước sang ngang', yaw: { a: 0.18, h: 1 }, hips: { a: 0.05, h: 2 }, spine: { a: [0, 0, 0.2], h: 1 }, head: { a: [0, 0.2, 0.12], h: 1, ph: 0.5 },
    legL: { b: [0, 0, -0.18], a: [0.35, 0, -0.2], h: 1 }, legR: { b: [0, 0, 0.18], a: [0.35, 0, 0.2], h: 1, ph: PI },
    armL: { b: [-0.8, 0, -0.5], a: [0.4, 0, 0.25], h: 1, ph: PI / 2 }, armR: { b: [-0.8, 0, 0.5], a: [0.4, 0, -0.25], h: 1, ph: PI / 2 + PI } },
  { name: 'Búng ngón tay', hips: { a: 0.04, h: 4 }, spine: { b: [0.08, 0, 0], a: [0, 0.15, 0.1], h: 2 }, head: { a: [0.12, 0.25, 0], h: 2 },
    armL: { b: [-1.2, 0, -0.3], a: [0.3, 0, 0.1], h: 2, a2: [0.15, 0, 0], h2: 4 }, armR: { b: [-1.2, 0, 0.3], a: [0.3, 0, -0.1], h: 2, ph: PI, a2: [0.15, 0, 0], h2: 4 },
    legL: { b: [0.1, 0, -0.1], a: [0.1, 0, 0], h: 2 }, legR: { b: [0.1, 0, 0.1], a: [0.1, 0, 0], h: 2, ph: PI } },
  { name: 'Lướt trượt chân', yaw: { a: 0.35, h: 1, ph: 0.4 }, hips: { a: 0.03, h: 2 }, spine: { b: [0.1, 0, 0], a: [0, 0.2, 0.1], h: 1 },
    legL: { a: [0.5, 0, 0.1], h: 1, a2: [0.1, 0, 0], h2: 2 }, legR: { a: [0.5, 0, -0.1], h: 1, ph: PI, a2: [0.1, 0, 0], h2: 2 },
    armL: { b: [-0.4, 0, -0.9], a: [0.2, 0, 0.3], h: 1, ph: 0.8 }, armR: { b: [-0.4, 0, 0.9], a: [0.2, 0, -0.3], h: 1, ph: 0.8 + PI } },
  { name: 'Vẫy chào khán giả', hips: { a: 0.04, h: 2 }, spine: { a: [0, 0.12, 0.1], h: 1 }, head: { a: [0, 0.3, 0.15], h: 1 },
    armR: { b: [-2.0, 0, 0.6], a: [0.1, 0, 0.45], h: 4 }, armL: { b: [-0.3, 0, -0.3], a: [0.2, 0, 0.1], h: 2 },
    legL: { b: [0, 0, -0.12], a: [0.1, 0, 0], h: 2 }, legR: { b: [0, 0, 0.12], a: [0.1, 0, 0], h: 2, ph: PI } },
  { name: 'Đẩy ngực cuộn người', hips: { a: 0.06, h: 2, ph: 0.5 }, spine: { a: [0.35, 0, 0], h: 2, ph: 0.3, a2: [0, 0.15, 0], h2: 1 }, head: { a: [-0.25, 0, 0], h: 2, ph: 0.9 },
    armL: { b: [-0.4, 0, -0.5], a: [0.35, 0, 0.2], h: 2, ph: 0.9 }, armR: { b: [-0.4, 0, 0.5], a: [0.35, 0, -0.2], h: 2, ph: 0.9 },
    legL: { b: [0.2, 0, -0.15], a: [0.2, 0, 0], h: 2, ph: 0.3 }, legR: { b: [0.2, 0, 0.15], a: [0.2, 0, 0], h: 2, ph: 0.3 } },
  { name: 'Chỉ tay lên xuống', hips: { a: 0.07, h: 2, ph: 1 }, spine: { b: [0.05, 0, 0], a: [0.2, 0, 0.3], h: 1 }, head: { a: [0.2, 0, -0.2], h: 1, ph: 0.6 },
    armL: { b: [-0.6, 0, -0.2], a: [1.4, 0, 0], h: 1, ph: 0.2, a2: [0.2, 0, 0], h2: 2 }, armR: { b: [-0.6, 0, 0.2], a: [1.4, 0, 0], h: 1, ph: 0.2 + PI, a2: [0.2, 0, 0], h2: 2 },
    legL: { b: [0.25, 0, -0.3], a: [0.3, 0, 0], h: 2, ph: PI }, legR: { b: [0.25, 0, 0.3], a: [0.3, 0, 0], h: 2 } },
  { name: 'Nhún nhảy tung tăng', hips: { a: 0.09, h: 4, ph: PI / 2 }, spine: { b: [0.1, 0, 0], a: [0.06, 0, 0.1], h: 2 }, head: { a: [0.1, 0, 0.12], h: 2, ph: 0.4 },
    armL: { b: [-0.9, 0, -0.5], a: [0.6, 0, 0.1], h: 2, ph: PI, a2: [0.15, 0, 0], h2: 4 }, armR: { b: [-0.9, 0, 0.5], a: [0.6, 0, -0.1], h: 2, a2: [0.15, 0, 0], h2: 4 },
    legL: { b: [0.1, 0, -0.12], a: [0.45, 0, 0], h: 2, ph: PI }, legR: { b: [0.1, 0, 0.12], a: [0.45, 0, 0], h: 2 } },
  { name: 'Tay uốn lượn', hips: { a: 0.04, h: 2 }, spine: { a: [0.12, 0.18, 0], h: 1 }, head: { a: [0.08, 0.2, 0.1], h: 1, ph: 0.9 },
    armL: { b: [-0.9, 0, -1.0], a: [0.7, 0, 0.35], h: 1, ph: 0, a2: [0.2, 0, 0.12], h2: 2, ph2: 1.1 }, armR: { b: [-0.9, 0, 1.0], a: [0.7, 0, -0.35], h: 1, ph: 1.4, a2: [0.2, 0, -0.12], h2: 2, ph2: 2.5 },
    legL: { b: [0, 0, -0.12], a: [0.12, 0, 0], h: 1 }, legR: { b: [0, 0, 0.12], a: [0.12, 0, 0], h: 1, ph: PI } },
];

const BASE_NAMES = ['Sóng tay', 'Nhún nhảy', 'Robot', 'Xoay vòng', 'Lắc hông', 'Chữ V'] as const;
/** Names of the KPop-style moves; the routine builds its choruses from these first. */
export const KPOP_NAMES: readonly string[] = TABLE_MOVES.slice(-24).map((m) => m.name);
export const DANCE_NAMES: readonly string[] = [...BASE_NAMES, ...TABLE_MOVES.map((m) => m.name)];
export const DANCE_COUNT = DANCE_NAMES.length;

const REST_Y = 0.68;
const TAU = Math.PI * 2;

/** The dance a seat performs; seats beyond the last dance wrap around. */
export function danceStyleForSeat(seat: number): number {
  return ((Math.trunc(seat) % DANCE_COUNT) + DANCE_COUNT) % DANCE_COUNT;
}

// Robot: eight held poses per two beats, so the limbs snap instead of sweeping.
const ROBOT_ARMS: Array<[Vec3, Vec3]> = [
  [[-1.57, 0, -0.1], [0.1, 0, 0.18]],
  [[-1.57, 0, -0.1], [-1.57, 0, 0.1]],
  [[0.1, 0, -0.18], [-1.57, 0, 0.1]],
  [[-0.3, 0, -1.57], [-0.3, 0, 1.57]],
  [[-2.6, 0, -0.1], [-1.57, 0, 0.1]],
  [[-1.57, 0, -0.1], [-2.6, 0, 0.1]],
  [[-0.3, 0, -1.57], [-2.6, 0, 0.1]],
  [[0.1, 0, -0.18], [0.1, 0, 0.18]],
];

export function danceJoints(style: number, timeSec: number, bpm: number): DanceJoints {
  const beat = (timeSec * bpm) / 60;
  const p = ((beat / 2) % 1) * TAU; // one loop = two beats
  const s = Math.sin(p);
  const c = Math.cos(p);
  const s2 = Math.sin(2 * p);
  const c2 = Math.cos(2 * p);
  const s4 = Math.sin(4 * p);
  const base: DanceJoints = {
    rootYaw: 0,
    hipsY: REST_Y,
    spine: [0, 0, 0],
    head: [0, 0, 0],
    armL: [0.1, 0, -0.18],
    armR: [0.1, 0, 0.18],
    legL: [0, 0, 0],
    legR: [0, 0, 0],
  };

  switch (danceStyleForSeat(style)) {
    case 0: // Sóng tay: both arms sweep overhead in opposite phase
      return {
        ...base,
        hipsY: REST_Y + 0.025 * s2,
        spine: [0, 0.25 * s, 0],
        head: [0, 0, 0.18 * s],
        armL: [0, 0, -1.5 + 0.7 * s],
        armR: [0, 0, 1.5 + 0.7 * s],
      };
    case 1: // Nhún nhảy: bouncing knees, arms pumping
      return {
        ...base,
        hipsY: REST_Y - 0.05 + 0.07 * c2,
        spine: [0.12 + 0.08 * c2, 0, 0],
        head: [0.1 * c2, 0, 0],
        armL: [-1.0 + 0.55 * c2, 0, -0.3],
        armR: [-1.0 - 0.55 * c2, 0, 0.3],
        legL: [0.3 * c2, 0, -0.08],
        legR: [-0.3 * c2, 0, 0.08],
      };
    case 2: { // Robot: snapping poses
      const step = Math.floor(((beat / 2) % 1) * 8);
      const [aL, aR] = ROBOT_ARMS[step];
      return {
        ...base,
        spine: [0, step % 2 ? 0.35 : -0.35, 0],
        head: [0, step % 2 ? -0.4 : 0.4, 0],
        armL: aL,
        armR: aR,
        legL: [step % 4 < 2 ? 0.25 : 0, 0, 0],
        legR: [step % 4 < 2 ? 0 : 0.25, 0, 0],
      };
    }
    case 3: // Xoay vòng: one full turn every two beats, arms out
      return {
        ...base,
        rootYaw: Math.atan2(s, c),
        hipsY: REST_Y + 0.03 * s4,
        armL: [0.1, 0, -1.25 + 0.15 * s4],
        armR: [0.1, 0, 1.25 - 0.15 * s4],
        legL: [0.2 * s2, 0, 0],
        legR: [-0.2 * s2, 0, 0],
      };
    case 4: // Lắc hông: hands on hips, hips and shoulders swing against each other
      return {
        ...base,
        rootYaw: 0.35 * s,
        hipsY: REST_Y + 0.02 * c2,
        spine: [0, -0.3 * s, 0.22 * s],
        head: [0, 0.35 * s, -0.12 * s],
        armL: [-0.35, 0.7, -0.75 + 0.15 * s],
        armR: [-0.35, -0.7, 0.75 + 0.15 * s],
        legL: [0, 0, -0.1 - 0.12 * s],
        legR: [0, 0, 0.1 - 0.12 * s],
      };
    case 5: // Chữ V: jump with arms thrown into a V
      return {
        ...base,
        hipsY: REST_Y + 0.11 * Math.max(0, s2),
        spine: [-0.08, 0, 0],
        head: [-0.22, 0.15 * s, 0],
        armL: [-0.2, 0, -2.45 + 0.45 * c2],
        armR: [-0.2, 0, 2.45 - 0.45 * c2],
        legL: [0.1 * c2, 0, -0.2],
        legR: [-0.1 * c2, 0, 0.2],
      };
    default:
      return tableMove(TABLE_MOVES[danceStyleForSeat(style) - BASE_NAMES.length], p, base);
  }
}

const add = (b: Vec3, a: Vec3, w: number): Vec3 => [b[0] + a[0] * w, b[1] + a[1] * w, b[2] + a[2] * w];

function tableMove(m: TableMove, p: number, base: DanceJoints): DanceJoints {
  const ch = (c: Ch | undefined, rest: Vec3): Vec3 =>
    c ? (c.a2 ? add(add(c.b ?? rest, c.a ?? [0, 0, 0], Math.sin((c.h ?? 1) * p + (c.ph ?? 0))), c.a2, Math.sin((c.h2 ?? 2) * p + (c.ph2 ?? 0)))
      : add(c.b ?? rest, c.a ?? [0, 0, 0], Math.sin((c.h ?? 1) * p + (c.ph ?? 0)))) : rest;
  return {
    rootYaw: m.yaw ? m.yaw.a * Math.sin(m.yaw.h * p + (m.yaw.ph ?? 0)) : 0,
    hipsY: m.hips ? REST_Y + m.hips.a * Math.sin(m.hips.h * p + (m.hips.ph ?? 0)) : REST_Y,
    spine: ch(m.spine, base.spine),
    head: ch(m.head, base.head),
    armL: ch(m.armL, base.armL),
    armR: ch(m.armR, base.armR),
    legL: ch(m.legL, base.legL),
    legR: ch(m.legR, base.legR),
  };
}

/**
 * Audition: the pose of a hero who just typed a wrong word. They drop out of the shared dance, put their hands on
 * their hips, look at the floor and shake their head. Independent of the song tempo.
 */
export function shameJoints(timeSec: number): DanceJoints {
  const shake = Math.sin(timeSec * Math.PI * 2 * 2.2);
  return {
    rootYaw: 0,
    hipsY: REST_Y - 0.03,
    spine: [0.16, 0, 0],
    head: [0.5, 0.55 * shake, 0],
    armL: [-0.35, 0.7, -0.75],
    armR: [-0.35, -0.7, 0.75],
    legL: [0, 0, -0.06],
    legR: [0, 0, 0.06],
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Natural dancing: held poses with quick, beat-landing moves between them.
//
// The moves above are smooth sine loops, and a body that never stops moving reads as a shiver. A dancer instead hits a
// pose ON the beat, holds it a moment, and snaps on to the next. So every move is reduced to its key poses (found
// automatically from the move itself, so the whole library gets this treatment) and the body travels between them with
// a fast, decisive ease: the legs and hips go first, the arms land on the beat, the head settles a touch later.
// Still a pure function of (style, time, tempo), so everyone on stage stays in step.
// ---------------------------------------------------------------------------------------------------------------

/** Poses per two-beat loop: one every half beat, or one every quarter beat for the quick shakes and pops. */
const POSES_SLOW = 4;
const POSES_FAST = 8;
/** Share of a pose's time spent travelling to the next one; the rest is the hold. */
const TRAVEL = 0.7;
const SNAPPY_STYLE = 2; // the robot is already a set of held poses

/** When each part of the body lands, in poses (negative = before the beat, positive = after it), and how far it overshoots. */
const LAYERS = {
  rootYaw: { lag: -0.1, back: 0.35 },
  hips: { lag: -0.14, back: 0 },
  legs: { lag: -0.12, back: 0 },
  spine: { lag: -0.02, back: 0.5 },
  arms: { lag: 0, back: 0.9 },
  head: { lag: 0.1, back: 0.6 },
} as const;

const clampA = (v: number) => Math.max(-3.1, Math.min(3.1, v));
const lerpN = (a: number, b: number, w: number) => a + (b - a) * w;
const lerpVec = (a: Vec3, b: Vec3, w: number): Vec3 => [clampA(lerpN(a[0], b[0], w)), clampA(lerpN(a[1], b[1], w)), clampA(lerpN(a[2], b[2], w))];
function lerpYaw(a: number, b: number, w: number): number {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return a + d * w;
}
/** 0 -> 1 with a hard start, a firm stop and, for `back` above 0, a slight overshoot that settles. */
function land(x: number, back: number): number {
  const k = Math.max(0, Math.min(1, x));
  const base = 1 - (1 - k) * (1 - k);
  return k > 0.5 ? base + back * 0.12 * Math.sin((k - 0.5) * TAU) : base;
}

const keyCache = new Map<number, DanceJoints[]>();

/**
 * The key poses of a move: samples of its loop on a half-beat grid, shifted to the spot where they differ most from each
 * other. A move whose swing is too quick for that grid (a shake, a shoulder pop) gets a quarter-beat grid instead.
 */
function keyPoses(style: number): DanceJoints[] {
  const id = danceStyleForSeat(style);
  const hit = keyCache.get(id);
  if (hit) return hit;
  const at = (phase: number) => danceJoints(id, (phase / TAU) * 2, 60); // 60 bpm: one beat is one second
  const flatten = (j: DanceJoints) => [j.rootYaw, j.hipsY * 4, ...j.spine, ...j.head, ...j.armL, ...j.armR, ...j.legL, ...j.legR];
  const spread = (rows: number[][]) => {
    let total = 0;
    for (let c = 0; c < rows[0].length; c++) {
      const mean = rows.reduce((sum, r) => sum + r[c], 0) / rows.length;
      total += rows.reduce((sum, r) => sum + (r[c] - mean) ** 2, 0) / rows.length;
    }
    return total;
  };
  const pick = (n: number) => {
    let best: DanceJoints[] = [];
    let bestScore = -1;
    for (let step = 0; step < 8; step++) {
      const offset = (step / 8) * (TAU / n);
      const poses = Array.from({ length: n }, (_, k) => at(offset + (k * TAU) / n));
      const score = spread(poses.map(flatten));
      if (score > bestScore + 1e-9) { bestScore = score; best = poses; }
    }
    return { poses: best, score: bestScore };
  };
  const full = spread(Array.from({ length: 32 }, (_, k) => flatten(at((k * TAU) / 32))));
  const slow = pick(POSES_SLOW);
  const poses = full > 0 && slow.score < full * 0.4 ? pick(POSES_FAST).poses : slow.poses;
  keyCache.set(id, poses);
  return poses;
}

/** `style` danced with held poses (the robot keeps its own). Same signature and loop as `danceJoints`. */
export function naturalJoints(style: number, timeSec: number, bpm: number): DanceJoints {
  const id = danceStyleForSeat(style);
  if (id === SNAPPY_STYLE) return danceJoints(style, timeSec, bpm);
  const poses = keyPoses(id);
  const beat = (timeSec * bpm) / 60;
  const count = poses.length;
  const cells = beat * (count / 2); // time in poses
  const at = (lag: number, back: number) => {
    const t = cells - lag;
    const c = Math.floor(t);
    const x = t - c;
    const i = ((c % count) + count) % count;
    return { a: poses[i], b: poses[(i + 1) % count], w: land((x - (1 - TRAVEL)) / TRAVEL, back) };
  };
  const yaw = at(LAYERS.rootYaw.lag, LAYERS.rootYaw.back);
  const hips = at(LAYERS.hips.lag, LAYERS.hips.back);
  const legs = at(LAYERS.legs.lag, LAYERS.legs.back);
  const spine = at(LAYERS.spine.lag, LAYERS.spine.back);
  const arms = at(LAYERS.arms.lag, LAYERS.arms.back);
  const head = at(LAYERS.head.lag, LAYERS.head.back);
  // A held pose still breathes: a slow sway across four beats and a soft knee dip on each beat, never a shake.
  const sway = Math.sin((Math.PI * beat) / 2);
  const dip = 0.5 + 0.5 * Math.cos(TAU * beat);
  return {
    rootYaw: lerpYaw(0, lerpYaw(yaw.a.rootYaw, yaw.b.rootYaw, yaw.w) + 0.03 * sway, 1), // kept within half a turn either way
    hipsY: lerpN(hips.a.hipsY, hips.b.hipsY, hips.w) - 0.014 * dip * dip,
    spine: add(lerpVec(spine.a.spine, spine.b.spine, spine.w), [0, 0, 0.03], sway),
    head: lerpVec(head.a.head, head.b.head, head.w),
    armL: lerpVec(arms.a.armL, arms.b.armL, arms.w),
    armR: lerpVec(arms.a.armR, arms.b.armR, arms.w),
    legL: lerpVec(legs.a.legL, legs.b.legL, legs.w),
    legR: lerpVec(legs.a.legR, legs.b.legR, legs.w),
  };
}

/** How long a hero celebrates a right word: a spin and two jumps for a PERFECT, a fist pump and a hop for a GOOD. */
export const CHEER_SEC = { perfect: 1.5, good: 0.95 } as const;

/**
 * A hero's own celebration of the word they just typed right, laid over whatever the group is dancing: they throw their
 * arms up, jump (a PERFECT also spins once round) and land back into the dance. `since` is seconds since the judgment.
 */
export function cheerJoints(base: DanceJoints, since: number, perfect: boolean): DanceJoints {
  const length = perfect ? CHEER_SEC.perfect : CHEER_SEC.good;
  if (since < 0 || since >= length) return base;
  const k = since / length;
  // Up fast, held, then eased back into the dance over the last fifth.
  const w = Math.min(1, k / 0.1) * (k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1);
  const hop = (n: number) => Math.abs(Math.sin(Math.PI * k * n));
  const pose: DanceJoints = perfect
    ? {
        rootYaw: TAU * (k < 0.7 ? 0.5 - 0.5 * Math.cos(Math.PI * (k / 0.7)) : 1),
        hipsY: REST_Y + 0.15 * hop(2),
        spine: [-0.12, 0, 0],
        head: [-0.25, 0, 0],
        armL: [-0.3, 0, -2.55 + 0.25 * Math.sin(k * TAU * 3)],
        armR: [-0.3, 0, 2.55 - 0.25 * Math.sin(k * TAU * 3)],
        legL: [0.15, 0, -0.25],
        legR: [-0.15, 0, 0.25],
      }
    : {
        rootYaw: 0,
        hipsY: REST_Y + 0.08 * hop(1),
        spine: [-0.05, 0, 0.08],
        head: [-0.12, 0, 0],
        armL: base.armL,
        armR: [-2.7 + 0.2 * Math.sin(k * TAU * 2), 0, 0.35],
        legL: base.legL,
        legR: base.legR,
      };
  return {
    rootYaw: lerpYaw(base.rootYaw, pose.rootYaw, w),
    hipsY: lerpN(base.hipsY, pose.hipsY, w),
    spine: lerpVec(base.spine, pose.spine, w),
    head: lerpVec(base.head, pose.head, w),
    armL: lerpVec(base.armL, pose.armL, w),
    armR: lerpVec(base.armR, pose.armR, w),
    legL: lerpVec(base.legL, pose.legL, w),
    legR: lerpVec(base.legR, pose.legR, w),
  };
}
