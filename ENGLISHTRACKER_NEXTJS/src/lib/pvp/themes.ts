export const PVP_THEMES: { id: 'dojo' | 'rooftop' | 'temple'; label: string; css: string }[] = [
  { id: 'dojo', label: 'Võ đường', css: 'linear-gradient(180deg,#2b1d3a 0%,#6b3f2a 100%)' },
  { id: 'rooftop', label: 'Sân thượng', css: 'linear-gradient(180deg,#0f2a4a 0%,#3b6ea5 100%)' },
  { id: 'temple', label: 'Đền cổ', css: 'linear-gradient(180deg,#1f3a2b 0%,#8a7a3a 100%)' },
];

/** The three stages of a race, in the order the create-room sheet shows them; the thumbnails are stills of the 3D scene in each of a stage's looks (race-look.ts). */
export const RACING_THEMES: { id: 'coast' | 'forest' | 'snow'; label: string; blurb: string; thumb: string }[] = [
  { id: 'coast', label: 'Phố biển', blurb: 'Hoàng hôn, đêm hội đèn lồng hoặc trưa biển xanh.', thumb: '/race/coast.webp' },
  { id: 'forest', label: 'Rừng', blurb: 'Sương sớm, mùa lá đỏ hoặc rừng nấm phát sáng.', thumb: '/race/forest.webp' },
  { id: 'snow', label: 'Núi tuyết', blurb: 'Đêm cực quang, bình minh hồng hoặc thung lũng pha lê.', thumb: '/race/snow.webp' },
];

export const PVP_ERROR_TEXT: Record<string, string> = {
  ROOM_FULL: 'Phòng đã đủ người.',
  ROOM_NOT_FOUND: 'Không tìm thấy phòng với mã này.',
  MATCH_STARTED: 'Trận đấu đã bắt đầu.',
  NOT_ENOUGH_WORDS: 'Các bài đã chọn cần có ít nhất 5 từ dùng được.',
  ALREADY_IN_ROOM: 'Em đang ở trong một phòng khác.',
  CANNOT_JOIN_OWN_ROOM: 'Đây là phòng của em.',
  HOST_ONLY: 'Chỉ chủ phòng mới đổi được cài đặt.',
  TOO_MANY_PLAYERS: 'Phòng đang có nhiều người hơn chế độ này cho phép.',
  STUDENT_ONLY: 'Chỉ học sinh mới vào được đấu trường.',
};
