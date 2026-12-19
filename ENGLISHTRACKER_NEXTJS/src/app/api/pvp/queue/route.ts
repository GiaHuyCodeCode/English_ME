import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST() {
  return proxyJsonToBackend('/api/v1/pvp/queue', { method: 'POST', body: '{}' }, { requireAuth: true });
}

export async function GET() {
  return proxyJsonToBackend('/api/v1/pvp/queue', { method: 'GET' }, { requireAuth: true });
}

export async function DELETE() {
  return proxyJsonToBackend('/api/v1/pvp/queue', { method: 'DELETE' }, { requireAuth: true });
}
