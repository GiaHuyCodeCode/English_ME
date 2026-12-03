import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const AUTH_COOKIE_NAME = 'et_access_token';
const BACKEND_TIMEOUT_MS = 55_000;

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
      // A sleeping/cold-starting backend can take well over 30s to answer its first request.
      // Stay just under the Vercel function limit (maxDuration 60 in vercel.json) so we return a
      // clean 504 the client can retry instead of having the function killed mid-request.
      signal: init.signal || AbortSignal.timeout(BACKEND_TIMEOUT_MS),
    });

    if (res.status === 204) return new NextResponse(null, { status: 204 });
    // JSON passes straight through: no buffer + parse + re-serialize of large payloads like /bootstrap
    if (res.body && res.headers.get('content-type')?.includes('application/json')) {
      return new NextResponse(res.body, {
        status: res.status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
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
    const timedOut = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    return NextResponse.json(
      {
        success: false,
        status: timedOut ? 504 : 502,
        code: timedOut ? 'BACKEND_TIMEOUT' : 'BACKEND_UNAVAILABLE',
        message: timedOut
          ? 'Máy chủ đang khởi động, vui lòng thử lại sau giây lát.'
          : 'Không thể kết nối tới máy chủ Backend Java.',
      },
      { status: timedOut ? 504 : 502 }
    );
  }
}
