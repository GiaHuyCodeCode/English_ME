import { NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, getBackendBaseUrl } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    const token: string | undefined = data.token;
    const response = NextResponse.json({
      success: true,
      user: data.user,
      expiresAt: data.expiresAt,
    });

    if (token) {
      response.cookies.set(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE === 'true',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, status: 502, code: 'BACKEND_UNAVAILABLE', message: err?.message || 'Lỗi kết nối máy chủ.' },
      { status: 502 }
    );
  }
}
