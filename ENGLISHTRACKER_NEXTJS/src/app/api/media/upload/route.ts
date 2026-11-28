import { NextResponse } from 'next/server';
import { getAuthTokenFromCookie, getBackendBaseUrl } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const token = getAuthTokenFromCookie();
  if (!token) {
    return NextResponse.json(
      { success: false, status: 401, code: 'UNAUTHORIZED', message: 'Vui lòng đăng nhập để tải tệp lên.' },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/media/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
      cache: 'no-store',
      signal: AbortSignal.timeout(60000),
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, status: 502, code: 'BACKEND_UNAVAILABLE', message: err?.message || 'Lỗi upload tệp tới máy chủ.' },
      { status: 502 }
    );
  }
}
