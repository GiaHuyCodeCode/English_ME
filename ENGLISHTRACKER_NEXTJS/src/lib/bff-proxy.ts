import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const AUTH_COOKIE_NAME = 'et_access_token';

export function getBackendBaseUrl(): string {
  return (process.env.BACKEND_INTERNAL_URL || 'http://localhost:8080').replace(/\/+$/, '');
}

export function getAuthTokenFromCookie(): string | undefined {
  try {
    return cookies().get(AUTH_COOKIE_NAME)?.value;
  } catch {
    return undefined;
  }
}

export async function proxyJsonToBackend(
  backendPath: string,
  init: RequestInit = {},
  options: { requireAuth?: boolean; extraHeaders?: Record<string, string> } = {}
): Promise<NextResponse> {
  const token = getAuthTokenFromCookie();
  if (options.requireAuth && !token) {
    return NextResponse.json(
      { success: false, status: 401, code: 'UNAUTHORIZED', message: 'Vui lòng đăng nhập để tiếp tục.' },
      { status: 401 }
    );
  }

  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.extraHeaders) {
    for (const [k, v] of Object.entries(options.extraHeaders)) {
      if (v) headers.set(k, v);
    }
  }

  const url = `${getBackendBaseUrl()}${backendPath}`;
  try {
    const res = await fetch(url, {
      ...init,
      headers,
      cache: 'no-store',
      signal: init.signal || AbortSignal.timeout(30000),
    });

    if (res.status === 204) return new NextResponse(null, { status: 204 });
    const text = await res.text();
    let body: unknown = {};
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = { raw: text };
      }
    }
    return NextResponse.json(body, { status: res.status });
  } catch (err: any) {
    console.error(`[BFF Proxy] Error calling ${backendPath}:`, err?.message || err);
    return NextResponse.json(
      {
        success: false,
        status: 502,
        code: 'BACKEND_UNAVAILABLE',
        message: 'Không thể kết nối tới máy chủ Backend Java.',
      },
      { status: 502 }
    );
  }
}
