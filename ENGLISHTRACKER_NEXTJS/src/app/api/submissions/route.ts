import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  return proxyJsonToBackend(`/api/v1/submissions${qs ? `?${qs}` : ''}`, { method: 'GET' }, { requireAuth: true });
}

export async function POST(request: Request) {
  const body = await request.text();
  const idempotencyKey = request.headers.get('Idempotency-Key') || '';
  return proxyJsonToBackend(
    '/api/v1/submissions',
    { method: 'POST', body },
    { requireAuth: true, extraHeaders: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined }
  );
}
