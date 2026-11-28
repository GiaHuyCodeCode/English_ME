import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  return proxyJsonToBackend('/api/v1/gamification/ghost-pace', { method: 'GET' }, { requireAuth: true });
}

export async function PUT(request: Request) {
  const body = await request.text();
  return proxyJsonToBackend('/api/v1/gamification/ghost-pace', { method: 'PUT', body }, { requireAuth: true });
}
