import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  return proxyJsonToBackend('/api/v1/pvp/rooms/current', { method: 'GET' }, { requireAuth: true });
}

export async function PUT(request: Request) {
  const body = await request.text();
  return proxyJsonToBackend('/api/v1/pvp/rooms/current', { method: 'PUT', body }, { requireAuth: true });
}

export async function DELETE() {
  return proxyJsonToBackend('/api/v1/pvp/rooms/current', { method: 'DELETE' }, { requireAuth: true });
}
