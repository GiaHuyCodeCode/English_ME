import { NextResponse } from 'next/server';
import { getAuthTokenFromCookie, getBackendBaseUrl } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: { fileId: string } }) {
  const token = getAuthTokenFromCookie();
  if (!token) {
    return NextResponse.json(
      { success: false, status: 401, code: 'UNAUTHORIZED', message: 'Vui lòng đăng nhập để xem tệp.' },
      { status: 401 }
    );
  }

  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  const range = request.headers.get('range');
  if (range) headers.Range = range;

  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/media/${encodeURIComponent(params.fileId)}`, {
      method: 'GET',
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(60000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      return new NextResponse(errBody || 'File not found', { status: res.status });
    }

    const resHeaders = new Headers();
    const copyKeys = ['content-type', 'content-length', 'content-disposition', 'accept-ranges', 'content-range', 'cache-control'];
    for (const k of copyKeys) {
      const val = res.headers.get(k);
      if (val) resHeaders.set(k, val);
    }

    return new NextResponse(res.body, { status: res.status, headers: resHeaders });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, status: 502, code: 'BACKEND_UNAVAILABLE', message: err?.message || 'Không thể tải tệp từ máy chủ.' },
      { status: 502 }
    );
  }
}
