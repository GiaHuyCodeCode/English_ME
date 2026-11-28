import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  return proxyJsonToBackend(`/api/v1/vocab-progress${qs ? `?${qs}` : ''}`, { method: 'GET' }, { requireAuth: true });
}
