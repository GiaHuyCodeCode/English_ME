import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST() {
  return proxyJsonToBackend('/api/v1/admin/integrity-check', { method: 'POST' }, { requireAuth: true });
}
