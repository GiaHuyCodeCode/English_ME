import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get('listOnly') === 'true') {
    const qs = searchParams.toString();
    return proxyJsonToBackend(`/api/v1/assignments?${qs}`, { method: 'GET' }, { requireAuth: true });
  }
  return proxyJsonToBackend('/api/v1/bootstrap', { method: 'GET' }, { requireAuth: true });
}

export async function POST(request: Request) {
  const body = await request.text();
  return proxyJsonToBackend('/api/v1/assignments', { method: 'POST', body }, { requireAuth: true });
}
