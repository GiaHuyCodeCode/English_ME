'use client';

import { useEffect, useState } from 'react';

/**
 * Màn chờ khi máy chủ đang khởi động: heo Chibi gõ máy tính + thanh tiến trình.
 * Máy chủ không báo được % thật, nên thanh chạy liên tục và số giây đã chờ cho biết app không bị treo.
 */
export function ServerWakeLoader({ title = 'Đang kết nối máy chủ…' }: { title?: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div role="status" aria-live="polite" className="wake-screen cosmos-sky">
      <div className="wake-card">
        <svg viewBox="0 0 200 150" className="wake-art" aria-hidden="true">
          {/* Nhìn từ phía sau máy tính: thấy nắp máy, heo ngó lên trên và vỗ chân lên bàn phím phía sau nắp. */}
          <g className="wake-pig">
            <image href="/brand/me-pig-c-face.svg" x="40" y="0" width="120" height="91" />
          </g>
          <circle className="wake-paw wake-paw-a" cx="74" cy="76" r="8" fill="#ffc2d1" stroke="#1b1b1b" strokeWidth="2.5" />
          <circle className="wake-paw wake-paw-b" cx="126" cy="76" r="8" fill="#ffc2d1" stroke="#1b1b1b" strokeWidth="2.5" />
          <rect x="38" y="72" width="124" height="60" rx="7" fill="#1e3309" stroke="#fca9aa" strokeWidth="3" />
          <polygon points="100.0,87.0 102.9,95.0 111.4,95.3 104.8,100.5 107.1,108.7 100.0,104.0 92.9,108.7 95.2,100.5 88.6,95.3 97.1,95.0" fill="#f2678e" stroke="#fca9aa" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="28" y="130" width="144" height="9" rx="4.5" fill="#fca9aa" />
          <circle className="wake-key wake-key-1" cx="56" cy="62" r="2.2" fill="#f2678e" />
          <circle className="wake-key wake-key-2" cx="146" cy="58" r="2.2" fill="#fca9aa" />
          <circle className="wake-key wake-key-3" cx="152" cy="68" r="1.6" fill="#849a28" />
        </svg>
        <p className="wake-title">{title}</p>
        <div className="wake-bar" role="progressbar" aria-label="Đang chờ máy chủ" aria-busy="true">
          <span className="wake-bar-fill" />
        </div>
        <p className="wake-meta tabular-nums">Đã chờ {seconds} giây</p>
        {seconds >= 8 && (
          <p className="wake-note">
            Máy chủ đang khởi động (thường gặp sau khi cập nhật phiên bản mới hoặc một thời gian không ai dùng). Thường mất
            30–90 giây, trang sẽ tự vào khi sẵn sàng.
          </p>
        )}
      </div>
    </div>
  );
}
