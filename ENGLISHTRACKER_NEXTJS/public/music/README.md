# Nhạc cho chế độ Audition và Đua xe

Thả file nhạc vào thư mục này rồi khai báo trong `manifest.json`.

```json
{
  "tracks": [
    {
      "id": "bai-1",
      "title": "Tên bài hát",
      "file": "bai-1.mp3",
      "bpm": 100,
      "durationSec": 95,
      "credit": "Tác giả / giấy phép (bắt buộc ghi rõ nguồn)"
    }
  ]
}
```

- `file`: tên file nằm ngay trong thư mục này (mp3, ogg, m4a hoặc wav). Không dùng đường dẫn con.
- `bpm`: nhịp mỗi phút. Hero nhảy và cửa sổ nhịp tính theo số này, nên cần đúng.
- `durationSec`: độ dài bài, tính bằng giây. Bài 1–2 phút là hợp lý.
- Chỉ dùng nhạc mình có quyền sử dụng (tự sáng tác, bản quyền cho phép hoặc giấy phép mở như CC0/CC-BY).
- Dòng nào thiếu trường hoặc sai định dạng sẽ bị bỏ qua, không làm hỏng trò chơi.
