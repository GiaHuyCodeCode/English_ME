import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST() {
  return proxyJsonToBackend('/api/v1/pvp/rooms/current/return', { method: 'POST', body: '{}' }, { requireAuth: true });
}
