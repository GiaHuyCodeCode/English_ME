import { HERO_FORM_MILESTONES } from '../../components/exercises/vocabulary-blocks/combat-engine';
import { REVIEW_INTERVALS } from '../domain-utils';
import { ENABLE_RACE } from '../hero-gate';
import { IS_ENGLISH } from '../language';
import type { HelpTopic, HelpTopicId } from './types';

export const HELP_TOPICS: readonly HelpTopic[] = [
  {
    id: 'coins',
    title: 'Xu & Mục tiêu mỗi ngày',
    badge: 'Kinh tế Túi Mê',
    summary: 'Cách kiếm xu từ làm bài lần đầu, luyện lại, chuỗi đúng liên tiếp và mục tiêu 50 từ/ngày.',
    sections: [
      {
        heading: 'Thưởng trận từ vựng (Quest & Practice)',
        items: [
          'Làm bài từ vựng được giao lần đầu (Quest): mặc định nhận 60 xu cơ bản (đúng dưới một nửa thì ít hơn, sai hết không có) + 5 xu mỗi câu trả lời đúng (thầy cô có thể chỉnh), cộng thưởng chuỗi đúng liên tiếp: 5 từ (+5 xu), 10 từ (+10 xu), 15 từ (+15 xu), 20 từ (+25 xu).',
          'Luyện lại cùng bài trong ngày (Practice): mặc định lượt 1 nhận 80%, lượt 2 nhận 50%, lượt 3 nhận 25% mức xu chuẩn; từ lượt 4 trở đi trong ngày không nhận thêm xu.',
        ],
      },
      {
        heading: 'Mục tiêu ngày & Thưởng hoàn thành bảng',
        items: [
          'Mục tiêu hằng ngày: trả lời đúng 50 từ để nhận thưởng +100 xu.',
          'Chuỗi 7 ngày liên tiếp đạt mục tiêu 50 từ: tặng ngay 1 Túi Khám Phá miễn phí.',
          'Hoàn thành toàn bộ bài tập hiện đang mở trên bảng nhiệm vụ: tặng 1 Rương Lữ Hành miễn phí.',
        ],
      },
    ],
  },
  {
    id: 'heroes',
    title: 'Hero, Túi Mê & Tinh thông (MP)',
    badge: '150 Chiến binh',
    summary: '4 rương khởi đầu, 3 loại túi gacha, bảo hiểm 10 lần quay ra huyền thoại, nâng sao và tặng thẻ.',
    sections: [
      {
        heading: 'Rương khởi đầu & Giới hạn mở túi',
        items: [
          'Học viên mới cần mở đủ 4 rương khởi đầu miễn phí tại Túi Mê trước khi bắt đầu làm bài tập.',
          'Không giới hạn số túi mở mỗi ngày; mỗi lần mở được chọn tối đa 5 rương.',
        ],
      },
      {
        heading: '3 loại túi & Giá theo kích thước nhóm',
        items: [
          'Rương Lữ Hành (400 / 440 / 500 xu): mở ngẫu nhiên trong nhóm, hero chưa có ra dễ gấp đôi hero đã có. Mỗi ngày đăng nhập lần đầu được tặng 1 rương Lữ Hành. Bảo hiểm: cứ 10 lần quay (Lữ Hành, Khám Phá hoặc Waifu) chắc chắn có 1 hero Huyền Thoại; ra Huyền Thoại sớm thì bộ đếm về 0.',
          'Túi Khám Phá (560 / 620 / 700 xu): luôn mở ra hero bạn chưa sở hữu trong phạm vi đã chọn, và cũng tính vào bảo hiểm.',
          'Rương Waifu (440 / 480 / 550 xu): mở ngẫu nhiên đều 67 hero nữ (22 Huyền Thoại nữ và 45 hero nữ khác), trùng cộng +60 MP và tính chung bảo hiểm 10 lần.',
          'Nhóm Trường tuần (weekly school) được giảm 10% giá túi (làm tròn xuống hàng chục).',
        ],
      },
      {
        heading: 'Điểm tinh thông (MP), Nâng sao & Tặng thẻ',
        items: [
          'Mở trúng thẻ trùng cộng trực tiếp +60 MP cho hero đó.',
          'Khi luyện từ vựng, mỗi từ trả lời đúng cộng cho hero đang ra trận: 1 MP ở lần 1 trong ngày, 0,5 MP ở lần 2 và 0,25 MP ở lần 3 (tối đa 3 lần/từ/hero/ngày).',
          'Mốc lên sao theo tổng MP: Sao 2 (100 MP), Sao 3 (400 MP), Sao 4 (1.000 MP).',
          'Bạn có thể gửi tặng thẻ hero cho bạn cùng lớp ngay trong Túi Mê.',
        ],
      },
    ],
  },
  {
    id: 'lobby',
    title: IS_ENGLISH ? 'Sảnh học viên & Tra từ nhanh' : 'Sảnh học viên',
    badge: 'Lộ trình hằng ngày',
    summary: IS_ENGLISH ? 'Cách theo dõi bài chưa làm, bài hẹn lịch tương lai và tra từ vựng mọi lúc.' : 'Cách theo dõi bài chưa làm và bài hẹn lịch tương lai.',
    sections: [
      {
        heading: 'Bảng nhiệm vụ & Trạng thái bài tập',
        items: [
          'Bài tập được sắp xếp theo ngày giao và hiển thị rõ trạng thái: Chưa làm, Đã hoàn thành hoặc Sắp mở (bài giáo viên hẹn ngày tương lai).',
          'Bạn có thể lọc nhanh bài chưa làm hoặc mở lại các bài đã làm để cải thiện điểm và tốc độ.',
        ],
      },
      // The double-click dictionary exists for English only.
      ...(IS_ENGLISH ? [
        {
          heading: 'Tra từ nhanh',
          items: [
            'Bôi đen bất kỳ từ tiếng Anh nào trên màn hình bài tập hoặc tài liệu để bật thẻ tra từ nhanh gồm phiên âm, nghĩa tiếng Việt và nút nghe phát âm.',
            'Nhấn nút Hướng dẫn trên thanh điều hướng bất cứ lúc nào để mở lại bảng trợ giúp hoặc chạy lại tour Sảnh / trận thử.',
          ],
        },
      ] : []),
    ],
  },
  {
    id: 'submit',
    title: 'Nộp bài, Kỷ lục & Lưu ý tải lại trang',
    badge: 'Quy tắc chấm điểm',
    summary: 'Vì sao điểm cao nhất luôn được giữ, và điều gì xảy ra khi tải lại trang.',
    sections: [
      {
        heading: 'Luôn giữ điểm cao nhất',
        items: [
          'Khi làm lại một bài tập, hệ thống chỉ cập nhật kỷ lục nếu điểm mới cao hơn, hoặc bằng điểm nhưng thời gian hoàn thành nhanh hơn.',
          'Nếu lần làm lại có điểm thấp hơn hoặc chậm hơn, số lượt làm vẫn tăng nhưng điểm cao nhất được giữ nguyên.',
        ],
      },
      {
        heading: 'Bài giáo viên đánh dấu & Tải lại trang',
        items: [
          'Giáo viên có thể đánh dấu xong giúp bạn các bài cũ. Khi bạn tự làm và nộp, điểm thật của bạn sẽ thay cho dấu đó.',
          'Nếu tải lại trang khi chưa nộp bài, bạn phải làm lại từ đầu.',
        ],
      },
    ],
  },
  {
    id: 'arena',
    title: 'Đấu trường Từ vựng & Biến hình Hero',
    badge: 'Combo & Boss tuần',
    summary: 'Các mốc biến hình chuỗi đúng liên tiếp, đánh Boss lớp và chế độ hiển thị.',
    sections: [
      {
        heading: 'Combo & Các mốc biến hình Hero',
        items: [
          `Trả lời đúng liên tiếp để hero tiến hóa qua các dạng tại các mốc: ${HERO_FORM_MILESTONES.join(' / ')} từ đúng liên tiếp.`,
          'Trả lời sai một từ sẽ reset chuỗi đúng hiện tại về 0; mỗi dạng hero có bộ chiêu thức và đòn kết thúc chặng riêng.',
        ],
      },
      {
        heading: 'Boss lớp & Chế độ Đua (Race)',
        items: [
          'Mỗi từ hoàn thành trong bài từ vựng đều đóng góp sát thương vào Boss chung của cả lớp trong tuần.',
          'Bạn có thể chọn chế độ khung chiến đấu (Chuẩn / Tối giản / Điện ảnh) ở phần thiết lập trận đấu.',
          ENABLE_RACE
            ? 'Chế độ Đua xếp hạng đang hoạt động cho bộ từ được giáo viên phát hành.'
            : 'Lưu ý: Chế độ Đua xếp hạng (Race) hiện đang tạm tắt; hãy tập trung làm bài nhiệm vụ và ôn tập từ đến hạn.',
        ],
      },
    ],
  },
  {
    id: 'srs',
    title: 'Lịch ôn từ 5 chặng',
    badge: `${REVIEW_INTERVALS.join('-')} ngày`,
    summary: 'Lịch trình nhắc lại 5 giai đoạn giúp nhớ từ vựng dài hạn.',
    sections: [
      {
        heading: 'Chu kỳ 5 giai đoạn chuẩn',
        items: [
          `Mỗi từ vựng đi qua 5 chặng ghi nhớ với khoảng nghỉ lần lượt là ${REVIEW_INTERVALS.join(', ')} ngày (chặng 5 là đã thuộc).`,
          'Các bài ôn từ đến hạn sẽ tự gom đúng những từ đến hạn trong ngày để bạn củng cố trước khi quên.',
        ],
      },
    ],
  },
  {
    id: 'shortcuts',
    title: 'Phím tắt thao tác nhanh',
    badge: 'Máy tính',
    summary: 'Tổng hợp phím tắt trên toàn bộ các dạng bài Nghe chép, Flashcard, Trắc nghiệm, Shadowing và PDF.',
    sections: [
      {
        heading: 'Mẹo sử dụng phím tắt',
        items: [
          'Phím tắt chữ cái đơn (như R) tự động tạm khóa khi con trỏ đang nằm trong ô nhập văn bản.',
          'Trên điện thoại, bạn chạm trực tiếp các nút phát âm, lật thẻ hoặc ghi âm ngay dưới thẻ từ.',
        ],
      },
    ],
    shortcuts: [
      { keys: 'Ctrl', action: 'Nghe phát âm / Nghe lại từ hoặc câu hiện tại', context: 'Nghe chép, Flashcard, Từ đồng nghĩa, Shadowing' },
      { keys: '↑', action: 'Bật / tắt gợi ý của từ hiện tại', context: 'Gõ từ vựng' },
      { keys: 'Enter', action: 'Nộp đáp án, bỏ qua màn giải thích, qua từ tiếp theo hoặc nộp bài', context: 'Nghe chép, Flashcard, Từ đồng nghĩa, Trắc nghiệm, PDF trang cuối' },
      { keys: '1–4 / A–D', action: 'Chọn nhanh đáp án A, B, C, D', context: 'Bài Trắc nghiệm' },
      { keys: 'Space', action: 'Lật thẻ / Sang trang / Bắt đầu hoặc Dừng ghi âm', context: 'Flashcard, Đọc PDF, Shadowing' },
      { keys: '← / →', action: 'Chuyển từ, chuyển câu hoặc lùi / tiến trang', context: 'Flashcard, Shadowing, Đọc PDF' },
      { keys: 'R', action: 'Chơi lại nhanh sau khi hoàn thành trận từ vựng', context: 'Màn hình kết quả Từ vựng' },
      { keys: 'Esc / H', action: 'Đóng bảng hướng dẫn (Esc) hoặc mở nhanh Trợ giúp (H)', context: 'Toàn ứng dụng' },
    ],
  },
] as const;

export function getHelpTopic(id: HelpTopicId): HelpTopic {
  return HELP_TOPICS.find((topic) => topic.id === id) ?? HELP_TOPICS[0];
}
