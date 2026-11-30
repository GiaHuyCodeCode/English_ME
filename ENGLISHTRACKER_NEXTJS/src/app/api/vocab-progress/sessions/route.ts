import { proxyJsonToBackend } from '@/lib/bff-proxy';

export async function POST(request: Request) {
  return proxyJsonToBackend('/api/v1/vocab-progress/sessions', {
    method: 'POST',
    body: await request.text(),
  }, { requireAuth: true });
}
