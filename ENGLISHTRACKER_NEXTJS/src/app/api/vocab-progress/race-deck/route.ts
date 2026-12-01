import { proxyJsonToBackend } from '@/lib/bff-proxy';

const endpoint = '/api/v1/vocab-progress/race-deck';

export async function GET() {
  return proxyJsonToBackend(endpoint, { method: 'GET' }, { requireAuth: true });
}

export async function PUT(request: Request) {
  return proxyJsonToBackend(endpoint, {
    method: 'PUT',
    body: await request.text(),
  }, { requireAuth: true });
}

export async function PATCH(request: Request) {
  return proxyJsonToBackend(endpoint, {
    method: 'PATCH',
    body: await request.text(),
  }, { requireAuth: true });
}
