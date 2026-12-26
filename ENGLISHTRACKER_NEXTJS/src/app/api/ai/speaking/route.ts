import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  return proxyJsonToBackend('/api/v1/ai/speaking', { method: 'POST', body: await request.text() }, { requireAuth: true });
}
