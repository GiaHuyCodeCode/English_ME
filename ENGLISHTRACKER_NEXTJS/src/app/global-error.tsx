'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="vi">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0B0E14', color: '#fff', fontFamily: 'sans-serif', textAlign: 'center', padding: 24 }}>
        <div>
          <p style={{ fontSize: 18, fontWeight: 700 }}>Đã có lỗi xảy ra</p>
          <button type="button" onClick={() => reset()} style={{ marginTop: 16, padding: '10px 20px', borderRadius: 8, border: 0, background: '#F5B301', color: '#000', fontWeight: 700 }}>Thử lại</button>
        </div>
      </body>
    </html>
  );
}
