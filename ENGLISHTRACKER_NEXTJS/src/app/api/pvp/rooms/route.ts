import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  return proxyJsonToBackend('/api/v1/pvp/rooms', { method: 'GET' }, { requireAuth: true });
}

export async function POST(request: Request) {
  const body = await request.text();
  return proxyJsonToBackend('/api/v1/pvp/rooms', { method: 'POST', body }, { requireAuth: true });
}
