import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  return proxyJsonToBackend('/api/v1/auth/me', { method: 'GET' }, { requireAuth: true });
}
