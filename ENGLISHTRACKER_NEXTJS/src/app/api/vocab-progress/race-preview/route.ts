import { proxyJsonToBackend } from '@/lib/bff-proxy';

export async function GET(request: Request) {
  const { search } = new URL(request.url);
  return proxyJsonToBackend(`/api/v1/vocab-progress/race-preview${search}`, {}, { requireAuth: true });
}
