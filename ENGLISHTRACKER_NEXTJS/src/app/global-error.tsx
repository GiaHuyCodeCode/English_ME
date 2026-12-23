'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="vi">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#101424', color: '#f6efe4', fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: 24 }}>
        <div>
          <p style={{ fontSize: 18, fontWeight: 700 }}>Đã có lỗi xảy ra</p>
          <button type="button" onClick={() => reset()} style={{ marginTop: 16, minHeight: 44, padding: '0 20px', borderRadius: 7, border: '1px solid #e0b47c', background: '#f1c583', color: '#2c2027', fontWeight: 700 }}>Thử lại</button>
        </div>
      </body>
    </html>
  );
}
