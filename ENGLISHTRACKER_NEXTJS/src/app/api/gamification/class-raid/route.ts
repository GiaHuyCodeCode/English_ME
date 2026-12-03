import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  return proxyJsonToBackend('/api/v1/gamification/class-raid', { method: 'GET' }, { requireAuth: true });
}
