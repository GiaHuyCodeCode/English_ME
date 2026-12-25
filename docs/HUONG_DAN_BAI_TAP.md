# Hướng dẫn các dạng bài tập

## Cách giao bài (chung cho mọi dạng)

1. Vào **Tạo bài**, chọn dạng bài.
2. Copy mẫu JSON, sửa nội dung, dán vào ô JSON.
3. Xem lại bản xem trước, chọn ngày mở (và hạn nộp nếu cần), rồi lưu.

| Dạng bài (nút trong Tạo bài) | Dùng để |
|---|---|
| Học từ vựng | Thẻ từ, trắc nghiệm, chính tả |
| Điền ngữ cảnh | Điền từ vào đoạn văn |
| Trắc nghiệm | Chọn đáp án, điền từ, đọc hiểu, nối, TOEIC Part 5–7 |
| Luyện viết | Viết câu, bài IELTS/TOEIC Writing |
| Nói tự do | IELTS/TOEIC Speaking |
| Nghe chép | Nghe rồi gõ lại, kèm câu hỏi nghe hiểu |
| Shadowing | Nghe mẫu và nói theo |
| Ngữ pháp | Quy tắc + bài tập |
| Tài liệu PDF | Đọc tài liệu PDF |

## 1. Học từ vựng

```json
{
  "title": "Tên bài từ vựng (tùy chọn)",
  "cards": [
    {
      "lesson": 49,
      "topic": "Hospitals",
      "word": "designate",
      "phonetic": "/ˈdezɪɡneɪt/",
      "pos": "v",
      "core_meaning": "Chỉ định ai làm việc gì",
      "secondary_meaning": "chỉ rõ, đánh dấu",
      "example": "The patient ___ her son as the contact person.",
      "answer": "designated",
      "collocation": ["designate sb as sth", "a designated area"],
      "word_family": [{ "word": "designation", "pos": "n", "meaning": "sự chỉ định" }],
      "synonyms": [{ "word": "appoint", "note": "trao chức vụ" }],
      "synonym_contrast": "giao vai trò",
      "trap": "Sau \"The patient\" cần một động từ."
    }
  ]
}
```

- Dán nhiều bài (`lesson`) một lúc được, rồi chọn bài muốn giao.
- Bài nghe cũng có nút **Copy JSON từ vựng** để tạo nhanh bài từ vựng.
- Lưu ý: từ có dấu phẩy (ví dụ "lie, lay") không vào lịch ôn lại.

## 2. Điền ngữ cảnh

Đặt từ cần điền trong `[ ]`, ghi nghĩa trong `words`. Một từ có nhiều nghĩa thì ghi thành danh sách.

```json
{
  "title": "C1 - A sunny day",
  "passage": "It was [sunny]. Mai [decided] to go out. She felt [happy].",
  "words": {
    "sunny": "nắng",
    "decided": "quyết định",
    "happy": ["hạnh phúc", "vui"]
  }
}
```

## 3. Trắc nghiệm

### Chọn đáp án và điền từ
```json
{
  "title": "G1 - Present simple",
  "questions": [
    {
      "question": "She ____ to school every day.",
      "options": ["go", "goes", "going"],
      "answer": "goes",
      "explanation": "Chủ ngữ số ít nên động từ thêm -es."
    },
    {
      "kind": "gap",
      "question": "They ____ (not / like) coffee.",
      "answer": "don't like",
      "accept": ["do not like"]
    }
  ]
}
```

- `answer`: chữ của lựa chọn đúng, hoặc A, B, C… Mỗi câu 2–10 lựa chọn.
- `"kind": "gap"`: điền từ. `accept`: các đáp án khác cũng đúng.
- Thêm được `explanation`, `hint`, `translation`, `knowledgeArea`.

### Đọc hiểu
```json
{
  "title": "R1 - Tom's shop",
  "passage": "Tom has a small shop. It opens at nine.\n\nHe sells bread and milk. He goes home at six.",
  "questions": [
    {
      "question": "When does the shop open?",
      "options": ["At six", "At nine", "At ten"],
      "answer": "At nine",
      "evidence": "It opens at nine."
    },
    {
      "kind": "tfng",
      "question": "Tom sells milk.",
      "answer": "True",
      "evidence": "He sells bread and milk."
    },
    {
      "kind": "gap",
      "question": "Tom goes home at ____.",
      "answer": "six",
      "accept": ["6"],
      "evidence": "He goes home at six."
    }
  ]
}
```

- `"kind": "tfng"`: True/False/Not Given. `"ynng"`: Yes/No/Not Given.
- `evidence`: câu chép nguyên văn từ bài đọc, được gạch chân sau khi trả lời.

### Nối (IELTS matching)
```json
{
  "title": "R2 - Matching headings",
  "passage": "Tom opened his shop in 1990. It was very small.\n\nToday the shop has ten workers and a website.",
  "options": ["The first shop", "The shop today", "Plans for next year"],
  "questions": [
    { "question": "Đoạn 1", "answer": "The first shop" },
    { "question": "Đoạn 2", "answer": "B" }
  ]
}
```

### TOEIC Part 6
```json
{
  "title": "W3 - TOEIC Writing",
  "exam": "TOEIC",
  "tasks": [
    {
      "part": "picture",
      "prompt": "Write one sentence based on the picture. Use both words.",
      "image": "DÁN_LINK_ẢNH_VÀO_ĐÂY",
      "words": ["woman", "carry"]
    },
    {
      "part": "email",
      "prompt": "Reply to the email: We are happy to offer you a tour of our office. When can you come? Give ONE time and ask TWO questions."
    },
    { "part": "essay", "prompt": "Do you agree that people should work from home? Give reasons and examples." }
  ]
}
```

Part 5: bỏ `passage`, ghi cả câu có `____` vào `question`.

## 4. Luyện viết

### Dịch câu (máy chấm ngay, tính lần làm đầu)
```json
{
  "title": "W1 - Daily routine",
  "sentences": [
    {
      "vi": "Tôi thức dậy lúc 6 giờ.",
      "answer": "I wake up at six.",
      "accept": ["I get up at six."],
      "hint": "wake up"
    },
    { "vi": "Tôi đi học bằng xe đạp.", "answer": "I go to school by bike." }
  ]
}
```

### IELTS Writing
```json
{
  "title": "W2 - IELTS Task 2: Online learning",
  "exam": "IELTS",
  "tasks": [
    {
      "part": "task2",
      "prompt": "Some people think online learning is better than classroom learning. To what extent do you agree or disagree?",
      "outline": ["Mở bài: nêu lại đề và quan điểm", "Thân bài 1: lợi ích", "Thân bài 2: hạn chế", "Kết bài"],
      "model": "Dán bài mẫu vào đây, hoặc xóa dòng này."
    }
  ]
}
```

### TOEIC Writing
```json
{
  "title": "W3 - TOEIC Writing",
  "exam": "TOEIC",
  "tasks": [
    {
      "part": "picture",
      "prompt": "Write one sentence based on the picture. Use both words.",
      "image": "DÁN_LINK_ẢNH_VÀO_ĐÂY",
      "words": ["woman", "carry"]
    },
    {
      "part": "email",
      "prompt": "Reply to the email: We are happy to offer you a tour of our office. When can you come? Give ONE time and ask TWO questions."
    },
    { "part": "essay", "prompt": "Do you agree that people should work from home? Give reasons and examples." }
  ]
}
```

- `part`: `task1`, `task2` (IELTS); `picture`, `email`, `essay` (TOEIC).
- Thêm được `image`, `words`, `minWords`, `minutes`, `outline`, `model`. Bài mẫu chỉ hiện sau khi nộp.
- Ảnh đề: tải lên trong form.

## 5. Nói tự do

### IELTS
```json
{
  "title": "S1 - IELTS Speaking: Teachers",
  "exam": "IELTS",
  "tasks": [
    { "part": "part1", "prompt": "What subject do you like most at school?" },
    {
      "part": "part2",
      "prompt": "Describe a teacher you like.",
      "outline": ["Who this person is", "What he or she teaches", "Why you like this teacher"],
      "model": "Dán bài mẫu vào đây, hoặc xóa dòng này."
    },
    { "part": "part3", "prompt": "What makes a good teacher?" }
  ]
}
```

### TOEIC
```json
{
  "title": "S2 - TOEIC Speaking",
  "exam": "TOEIC",
  "tasks": [
    { "part": "read", "prompt": "Welcome to the City Museum. Our tour starts at ten o'clock. Please leave your bags, coats, and umbrellas at the front desk." },
    { "part": "describe", "prompt": "Describe the picture in as much detail as you can.", "image": "DÁN_LINK_ẢNH_VÀO_ĐÂY" },
    { "part": "respond", "prompt": "How often do you eat out?" },
    { "part": "opinion", "prompt": "Is it better to work in a team or alone? Give reasons and examples." }
  ]
}
```

| `part` | Chuẩn bị | Nói |
|---|---|---|
| part1 | 0 giây | 30 giây |
| part2 | 60 giây | 120 giây |
| part3 | 0 giây | 60 giây |
| read | 45 giây | 45 giây |
| describe | 45 giây | 30 giây |
| respond | 3 giây | 15 giây |
| opinion | 45 giây | 60 giây |

- Đổi giờ bằng `prepare` và `speak` (giây). Câu cuối của TOEIC `respond` nên đặt `"speak": 30`.
- Không lưu bản ghi âm, chỉ lưu chữ máy nghe được và thời gian nói. Nên dùng Chrome hoặc Edge.
- Không trộn bài viết và bài nói trong cùng một bài tập.

## 6. Nghe chép và Shadowing

Hai dạng dùng chung một mẫu JSON.

### Dùng video YouTube
```json
{
  "schemaVersion": 2,
  "id": "d1-coffee-shop",
  "title": "D1 - At the coffee shop",
  "level": "A1",
  "topic": "Ordering drinks",
  "objective": "Gọi đồ uống và hiểu giá tiền",
  "video": "DÁN_LINK_YOUTUBE_VÀO_ĐÂY",
  "plays": 2,
  "shadowing": { "rates": [0.75, 1], "repeat": 3, "pauseRatio": 1.3 },
  "sentences": [
    {
      "id": "s1",
      "start": "0:05",
      "end": "0:07.5",
      "speaker": "Staff",
      "text": "Hi, can I help you?",
      "vi": "Chào bạn, tôi giúp gì được ạ?",
      "ipa": "/haɪ | kən aɪ ˈhɛlp ju/",
      "chunks": ["Hi,", "can I help you?"],
      "stress": ["Hi", "help"],
      "tip": "Nối 'can I' thành /kənaɪ/."
    },
    {
      "id": "s2",
      "start": "0:08",
      "end": "0:11",
      "speaker": "Mai",
      "text": "Can I have a coffee, please?",
      "vi": "Cho tôi một ly cà phê nhé.",
      "ipa": "/kən aɪ ˈhæv ə ˈkɔfi | pliz/",
      "chunks": ["Can I have a coffee,", "please?"],
      "stress": ["have", "coffee", "please"],
      "tip": "Nối 'have a' thành /hævə/."
    }
  ],
  "vocabulary": [
    { "word": "coffee", "ipa": "/ˈkɔfi/", "vi": "cà phê", "sentenceId": "s2" }
  ],
  "patterns": [
    { "pattern": "Can I have ___, please?", "vi": "Cho tôi ___ nhé.", "examples": ["a tea", "some water"] }
  ],
  "questions": [
    {
      "id": "q1",
      "sentenceId": "s2",
      "question": "What does Mai want?",
      "options": ["A coffee", "A tea", "Some water"],
      "answer": "A coffee",
      "explanation": "Mai nói: Can I have a coffee, please?"
    },
    {
      "id": "q2",
      "sentenceId": "s2",
      "kind": "gap",
      "question": "Mai orders a ____.",
      "answer": "coffee",
      "accept": ["cup of coffee"],
      "explanation": "Mai gọi một ly cà phê."
    }
  ]
}
```

### Dùng giọng AI đọc
```json
{
  "title": "D1 - At the coffee shop",
  "level": "A1",
  "topic": "Ordering drinks",
  "plays": 2,
  "sentences": [
    { "speaker": "Staff", "text": "Hi, can I help you?", "vi": "Chào bạn, tôi giúp gì được ạ?" },
    { "speaker": "Mai", "text": "Can I have a coffee, please?", "vi": "Cho tôi một ly cà phê nhé." },
    { "speaker": "Staff", "text": "Sure. That's two dollars.", "vi": "Vâng. Của bạn hết hai đô la." }
  ],
  "questions": [
    {
      "question": "What does Mai want?",
      "options": ["A coffee", "A tea", "Some water"],
      "answer": "A coffee",
      "explanation": "Mai nói: Can I have a coffee, please?"
    },
    {
      "kind": "tfng",
      "question": "The coffee is free.",
      "answer": "False",
      "explanation": "Nhân viên nói: That's two dollars."
    },
    {
      "kind": "gap",
      "question": "The coffee is ____ dollars.",
      "answer": "two",
      "accept": ["2"],
      "explanation": "Nhân viên nói: That's two dollars."
    }
  ]
}
```

- YouTube: `video` là link, mỗi câu có `start` và `end`.
- `plays`: số lần được nghe, 0 là không giới hạn.
- Câu hỏi nghe hiểu (`questions`) chỉ dùng cho Nghe chép.
- `shadowing`: `rates` (tốc độ), `repeat` (số lần lặp), `pauseRatio` (khoảng nghỉ để nói theo).

## 7. Ngữ pháp

```json
{
  "title": "G1 - Present perfect",
  "rules": [
    {
      "title": "Cách dùng",
      "text": "Nói về việc bắt đầu trong quá khứ và còn tiếp tục đến bây giờ.",
      "form": ["S + have/has + V3", "S + have/has + not + V3"],
      "examples": {
        "I have lived here for two years.": "Tôi đã sống ở đây được hai năm."
      },
      "mistake": { "wrong": "I have see it.", "right": "I have seen it." }
    }
  ],
  "questions": [
    {
      "question": "She ____ here since 2020.",
      "options": ["works", "has worked", "is working"],
      "answer": "has worked",
      "explanation": "Có \"since 2020\" nên dùng has + V3."
    },
    { "kind": "gap", "question": "They ____ (not / finish) yet.", "answer": "haven't finished", "accept": ["have not finished"] },
    { "kind": "fix", "question": "She have seen it.", "answer": "She has seen it." },
    { "kind": "order", "answer": "I have never been there." }
  ]
}
```

- Mỗi quy tắc cần `title` và ít nhất một trong `text`, `form`, `examples`, `mistake`.
- Dạng câu: không ghi `kind` (chọn đáp án), `gap` (điền từ), `fix` (viết lại câu sai), `order` (xếp từ thành câu).
- `fix` không tính chữ hoa và dấu câu.

## 8. Tài liệu PDF

Tải file PDF lên như trước. Học viên cần mạng tải được thư viện đọc PDF từ cdnjs.

## Sau khi học viên nộp

### Giáo viên
- **Bảng điểm → Chấm bài viết / Chấm bài nói:** nhập điểm theo tiêu chí và nhận xét. Điểm máy của bài viết, bài nói chỉ là điểm hoàn thành, không phải điểm chất lượng.
- **Phân tích điểm số → Câu cả lớp hay sai:** câu nhiều bạn sai trong 30 ngày, ai sai. Nút **Copy câu sai thành bài ôn** cho JSON để dán vào Trắc nghiệm.

### Học viên
- **Thư viện bài học → Sổ câu sai:** làm lại câu đã sai, không tính điểm.
- **Thư viện bài học → Sổ lỗi nghe:** luyện lại các câu nghe sai.
