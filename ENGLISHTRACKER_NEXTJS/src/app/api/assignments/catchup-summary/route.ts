import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  return proxyJsonToBackend('/api/v1/assignments/catchup-summary', { method: 'GET' }, { requireAuth: true });
}
