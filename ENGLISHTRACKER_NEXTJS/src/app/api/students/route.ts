import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get('public') === 'true') {
    return proxyJsonToBackend('/api/v1/students/public', { method: 'GET', signal: AbortSignal.timeout(20_000) }, { requireAuth: false });
  }
  return proxyJsonToBackend('/api/v1/students', { method: 'GET' }, { requireAuth: true });
}

export async function POST(request: Request) {
  const body = await request.text();
  return proxyJsonToBackend('/api/v1/students', { method: 'POST', body }, { requireAuth: true });
}
