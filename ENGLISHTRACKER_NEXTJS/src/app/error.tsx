'use client';

import { useEffect } from 'react';

/** Last-resort boundary: a failed lazy chunk (offline, or a stale deploy) must not show Next's raw "Application error". */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const chunkFailure = error?.name === 'ChunkLoadError' || /Loading chunk|Failed to fetch dynamically imported|Importing a module script failed/i.test(error?.message ?? '');
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  return (
    <main role="alert" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', background: '#0B0E14', color: '#fff', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: 420 }}>
        <p style={{ fontSize: 18, fontWeight: 700 }}>
          {chunkFailure && offline ? 'Phần này chưa được tải về để dùng offline' : 'Đã có lỗi xảy ra'}
        </p>
        <p style={{ opacity: 0.75, margin: '8px 0 20px' }}>
          {chunkFailure && offline
            ? 'Hãy kết nối mạng một lần, mở bài học này, rồi thử lại khi offline.'
            : 'Hãy thử tải lại. Nếu vẫn lỗi, kiểm tra kết nối mạng.'}
        </p>
        <button type="button" onClick={() => (chunkFailure && !offline ? window.location.reload() : reset())} style={{ padding: '10px 20px', borderRadius: 8, border: 0, background: '#F5B301', color: '#000', fontWeight: 700 }}>
          Thử lại
        </button>
        <p style={{ marginTop: 16 }}><a href="/" style={{ color: '#9ecbff' }}>Về trang chủ</a></p>
      </div>
    </main>
  );
}
