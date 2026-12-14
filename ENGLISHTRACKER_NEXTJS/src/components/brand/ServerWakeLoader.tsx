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
          <image href="/brand/me-pig-c-face.svg" x="40" y="0" width="120" height="91" />
          <rect x="38" y="70" width="124" height="58" rx="6" fill="#0b1406" stroke="#fca9aa" strokeWidth="3" />
          <rect className="wake-line wake-line-1" x="48" y="82" width="70" height="5" rx="2.5" fill="#f2678e" />
          <rect className="wake-line wake-line-2" x="48" y="93" width="96" height="5" rx="2.5" fill="#fca9aa" />
          <rect className="wake-line wake-line-3" x="48" y="104" width="52" height="5" rx="2.5" fill="#849a28" />
          <rect className="wake-cursor" x="48" y="115" width="6" height="7" fill="#f6efe4" />
          <path d="M24 128 h152 l-8 12 h-136 z" fill="#1e3309" stroke="#fca9aa" strokeWidth="3" strokeLinejoin="round" />
          <circle className="wake-paw wake-paw-a" cx="78" cy="133" r="7.5" fill="#ffc2d1" stroke="#1b1b1b" strokeWidth="2.5" />
          <circle className="wake-paw wake-paw-b" cx="122" cy="133" r="7.5" fill="#ffc2d1" stroke="#1b1b1b" strokeWidth="2.5" />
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
