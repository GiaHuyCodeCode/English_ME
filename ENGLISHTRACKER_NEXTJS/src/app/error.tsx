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
    <main role="alert" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', background: '#101424', color: '#f6efe4', fontFamily: 'var(--font-sans), system-ui, sans-serif' }}>
      <div style={{ maxWidth: 420 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/me-pig-c-face.svg" alt="" width={88} height={88} style={{ display: 'block', margin: '0 auto 20px' }} />
        <h1 style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.3 }}>
          {chunkFailure && offline ? 'Phần này chưa được tải về để dùng offline' : 'Trang này bị lỗi'}
        </h1>
        <p style={{ color: '#b9bdd2', margin: '8px 0 24px', lineHeight: 1.5 }}>
          {chunkFailure && offline
            ? 'Hãy kết nối mạng một lần, mở bài học này, rồi thử lại khi offline.'
            : 'Hãy thử tải lại. Nếu vẫn lỗi, kiểm tra kết nối mạng.'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
          <button type="button" onClick={() => (chunkFailure && !offline ? window.location.reload() : reset())} style={{ minHeight: 44, padding: '0 20px', borderRadius: 7, border: '1px solid #e0b47c', background: '#f1c583', color: '#2c2027', fontWeight: 700, cursor: 'pointer' }}>
            Thử lại
          </button>
          <a href="/" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '0 20px', borderRadius: 7, border: '1px solid #4b526c', background: '#262a41', color: '#f6efe4', fontWeight: 700 }}>Về trang chủ</a>
        </div>
      </div>
    </main>
  );
}
