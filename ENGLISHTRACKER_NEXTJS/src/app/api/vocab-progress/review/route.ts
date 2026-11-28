import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = await request.text();
  return proxyJsonToBackend('/api/v1/vocab-progress/review', { method: 'POST', body }, { requireAuth: true });
}
