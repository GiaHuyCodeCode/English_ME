import { NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST() {
  await proxyJsonToBackend('/api/v1/auth/logout', { method: 'POST' }).catch(() => null);
  const res = NextResponse.json({ success: true });
  res.cookies.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return res;
}
